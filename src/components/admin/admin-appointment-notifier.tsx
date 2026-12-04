"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { Bell, X } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";

interface LatestAppointmentPayload {
  total: number;
  pendingCount: number;
  latest: {
    id: string;
    customer_name: string;
    appointment_date: string;
    start_time: string;
    service_name: string;
    created_at: string;
  } | null;
}

const POLL_INTERVAL_MS = 10_000;
const DISMISS_KEY = "berber_notif_banner_dismissed";

function playNotificationChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };

    playTone(659.25, now, 0.16);
    playTone(880, now + 0.14, 0.24);
  } catch {
    // Ignore audio errors when autoplay is blocked
  }
}

async function sendSystemNotification(title: string, body: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, {
          body,
          icon: "/arda512x512.png",
          badge: "/arda512x512.png",
          tag: "new-appointment",
        });
        return;
      }
    }
  } catch {
    // Fall back to standard Notification API
  }

  try {
    new Notification(title, {
      body,
      icon: "/arda512x512.png",
      tag: "new-appointment",
    });
  } catch {
    // Ignore on browsers that disallow constructor
  }
}

const emptySubscribe = () => () => {};

export function AdminAppointmentNotifier() {
  const router = useRouter();
  const { toast } = useToast();

  const initializedRef = useRef(false);
  const lastLatestIdRef = useRef<string | null>(null);
  const lastTotalRef = useRef<number>(0);

  const [dismissed, setDismissed] = useState(false);

  const canPromptPermission = useSyncExternalStore(
    emptySubscribe,
    () =>
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default" &&
      window.localStorage.getItem(DISMISS_KEY) !== "1",
    () => false
  );

  const showPermissionPrompt = !dismissed && canPromptPermission;

  const checkForNewAppointments = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/appointments/latest", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as LatestAppointmentPayload;

      if (!initializedRef.current) {
        initializedRef.current = true;
        lastLatestIdRef.current = data.latest?.id ?? null;
        lastTotalRef.current = data.total;
        return;
      }

      const latest = data.latest;
      const hasNew =
        latest &&
        latest.id !== lastLatestIdRef.current &&
        data.total >= lastTotalRef.current;

      lastLatestIdRef.current = latest?.id ?? lastLatestIdRef.current;
      lastTotalRef.current = data.total;

      if (hasNew && latest) {
        const summary = `${latest.customer_name} • ${latest.service_name} (${latest.appointment_date} ${latest.start_time})`;

        toast({
          title: "Yeni Randevu Geldi!",
          description: summary,
          type: "success",
        });

        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate([200, 100, 200]);
        }
        playNotificationChime();
        void sendSystemNotification("Yeni Randevu Geldi!", summary);
        router.refresh();
      }
    } catch {
      // Ignore transient network errors while polling
    }
  }, [router, toast]);

  useEffect(() => {
    void checkForNewAppointments();

    const timer = window.setInterval(() => {
      void checkForNewAppointments();
    }, POLL_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkForNewAppointments();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [checkForNewAppointments]);

  const handleRequestPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    try {
      const result = await Notification.requestPermission();
      setDismissed(true);
      if (result === "granted") {
        toast({
          title: "Bildirimler Açıldı",
          description: "Yeni randevu geldiğinde bu cihazda bildirim alacaksınız.",
          type: "success",
        });
      }
    } catch {
      setDismissed(true);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(DISMISS_KEY, "1");
    }
  };

  if (!showPermissionPrompt) return null;

  return (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-accent/30 bg-accent-soft/50 px-3.5 py-2.5 text-xs sm:text-sm">
      <div className="flex items-center gap-2.5 text-ink">
        <Bell className="h-4 w-4 shrink-0 text-accent" />
        <span>
          Yeni randevularda bu cihazda anlık bildirim almak için bildirim izni
          verin.
        </span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <Button
          type="button"
          size="sm"
          onClick={handleRequestPermission}
          className="h-8 px-3 text-xs"
        >
          Bildirimleri Aç
        </Button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Kapat"
          className="p-1 text-ink-muted hover:text-ink cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
