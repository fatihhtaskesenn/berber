import fs from "fs";
import os from "os";
import path from "path";
import { FALLBACK_SERVICES } from "@/lib/data/defaults";
import { minutesToTime, timeToMinutes } from "@/lib/utils/format";
import type { Appointment, AppointmentStatus, BookedSlot } from "@/types/database";

const STORE_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "berber-dev-data")
  : path.join(process.cwd(), ".dev-data");
const STORE_FILE = path.join(STORE_DIR, "appointments.json");

function ensureStore(): Appointment[] {
  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_FILE)) {
      fs.writeFileSync(STORE_FILE, "[]", "utf8");
      return [];
    }
    const raw = fs.readFileSync(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Appointment[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStore(items: Appointment[]): void {
  if (!fs.existsSync(STORE_DIR)) {
    fs.mkdirSync(STORE_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_FILE, JSON.stringify(items, null, 2), "utf8");
}

function attachService(item: Appointment): Appointment {
  const svc = FALLBACK_SERVICES.find((s) => s.id === item.service_id);
  return {
    ...item,
    service: svc
      ? {
          id: svc.id,
          name: svc.name,
          price: svc.price,
          duration_minutes: svc.duration_minutes,
        }
      : item.service ?? null,
  };
}

export function getDevAppointments(): Appointment[] {
  const items = ensureStore().map(attachService);
  return items.sort((a, b) => {
    const dateCmp = b.appointment_date.localeCompare(a.appointment_date);
    if (dateCmp !== 0) return dateCmp;
    return b.start_time.localeCompare(a.start_time);
  });
}

export function getDevBookedSlots(dateStr: string): BookedSlot[] {
  return ensureStore()
    .filter(
      (a) =>
        a.appointment_date === dateStr &&
        (a.status === "pending" || a.status === "confirmed")
    )
    .map((a) => ({ start_time: a.start_time, end_time: a.end_time }));
}

export function createDevAppointment(params: {
  service_id: string;
  customer_name: string;
  customer_phone: string;
  appointment_date: string;
  start_time: string;
  customer_note: string;
  buffer_minutes?: number;
  status?: "pending" | "confirmed";
}): { data?: Appointment; error?: string } {
  const svc = FALLBACK_SERVICES.find((s) => s.id === params.service_id);
  if (!svc) {
    return { error: "Seçilen hizmet bulunamadı." };
  }

  const startMin = timeToMinutes(params.start_time);
  const endMin = startMin + svc.duration_minutes;
  const endTime = minutesToTime(endMin);
  const buffer = params.buffer_minutes ?? 0;

  const existing = ensureStore();
  const hasConflict = existing.some((a) => {
    if (
      a.appointment_date !== params.appointment_date ||
      (a.status !== "pending" && a.status !== "confirmed")
    ) {
      return false;
    }
    const aStart = timeToMinutes(a.start_time) - buffer;
    const aEnd = timeToMinutes(a.end_time) + buffer;
    return aStart < endMin && aEnd > startMin;
  });

  if (hasConflict) {
    return {
      error: "Seçilen saat dilimi dolu. Lütfen başka bir saat seçin.",
    };
  }

  const now = new Date().toISOString();
  const created: Appointment = {
    id: crypto.randomUUID(),
    service_id: params.service_id,
    customer_name: params.customer_name.trim(),
    customer_phone: params.customer_phone.trim(),
    appointment_date: params.appointment_date,
    start_time: `${params.start_time}:00`,
    end_time: `${endTime}:00`,
    status: params.status ?? "pending",
    customer_note: params.customer_note.trim(),
    admin_note: "",
    created_at: now,
    updated_at: now,
    service: {
      id: svc.id,
      name: svc.name,
      price: svc.price,
      duration_minutes: svc.duration_minutes,
    },
  };

  writeStore([created, ...existing]);
  return { data: created };
}

export function updateDevAppointmentStatus(params: {
  id: string;
  status: AppointmentStatus;
  admin_note?: string;
}): boolean {
  const items = ensureStore();
  const idx = items.findIndex((a) => a.id === params.id);
  if (idx === -1) return false;

  items[idx] = {
    ...items[idx],
    status: params.status,
    ...(typeof params.admin_note === "string"
      ? { admin_note: params.admin_note.trim() }
      : {}),
    updated_at: new Date().toISOString(),
  };

  writeStore(items);
  return true;
}
