"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Check,
  X,
  CheckCheck,
  UserX,
  MessageCircle,
  Clock,
  Calendar,
  Plus,
  ChevronDown,
  ChevronUp,
  Trash2,
} from "lucide-react";
import type {
  Appointment,
  AppointmentStatus,
  Service,
  WorkingHours,
} from "@/types/database";
import {
  createAdminAppointmentAction,
  deleteAppointmentAction,
  deleteCancelledAppointmentsAction,
  updateAppointmentStatusAction,
} from "@/app/actions/admin";
import {
  addDaysToDateString,
  formatDateTr,
  formatPrice,
  formatTimeShort,
  getDayKeyFromDateString,
  minutesToTime,
  timeToMinutes,
} from "@/lib/utils/format";
import { AppointmentStatusBadge } from "./status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils/cn";

type ViewMode = "table" | "pending" | "all";

function buildWhatsAppUrl(item: Appointment): string {
  const digits = item.customer_phone.replace(/\D/g, "");
  const waPhone = digits.startsWith("90")
    ? digits
    : digits.startsWith("0")
      ? `90${digits.slice(1)}`
      : `90${digits}`;
  const text = `Merhaba ${item.customer_name}, ${formatDateTr(
    item.appointment_date
  )} saat ${formatTimeShort(item.start_time)} için ${
    item.service?.name ?? "berber"
  } randevunuz onaylanmıştır. Görüşmek üzere!`;
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`;
}

export function AppointmentsManager({
  initialAppointments,
  services,
  todayStr,
  workingHours,
  slotIntervalMinutes,
}: {
  initialAppointments: Appointment[];
  services: Service[];
  todayStr: string;
  workingHours: WorkingHours;
  slotIntervalMinutes: number;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const appointments = initialAppointments;

  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [showOtherDays, setShowOtherDays] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | "all">(
    "all"
  );
  const [search, setSearch] = useState<string>("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Appointment | null>(null);
  const [confirmClearCancelled, setConfirmClearCancelled] = useState(false);
  const [clearingCancelled, setClearingCancelled] = useState(false);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Manual Appointment Modal
  const [addOpen, setAddOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newServiceId, setNewServiceId] = useState(services[0]?.id ?? "");
  const [newDate, setNewDate] = useState(todayStr);
  const [newTime, setNewTime] = useState("10:00");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newNote, setNewNote] = useState("");

  const openManualAdd = (date: string, time?: string) => {
    setNewDate(date);
    if (time) setNewTime(time);
    setAddOpen(true);
  };

  const upcomingDays = useMemo(() => {
    const tomorrowStr = addDaysToDateString(todayStr, 1);
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDaysToDateString(todayStr, i);
      const dateObj = new Date(`${date}T00:00:00Z`);
      const dayItems = appointments.filter(
        (a) =>
          a.appointment_date === date &&
          a.status !== "cancelled" &&
          a.status !== "no_show"
      );
      return {
        date,
        weekday: new Intl.DateTimeFormat("tr-TR", {
          timeZone: "UTC",
          weekday: "short",
        }).format(dateObj),
        dayNum: new Intl.DateTimeFormat("tr-TR", {
          timeZone: "UTC",
          day: "2-digit",
        }).format(dateObj),
        tag: date === todayStr ? "Bugün" : date === tomorrowStr ? "Yarın" : null,
        totalCount: dayItems.length,
        pendingCount: dayItems.filter((a) => a.status === "pending").length,
      };
    });
  }, [appointments, todayStr]);

  const counts = useMemo(() => {
    return {
      all: appointments.length,
      pending: appointments.filter((a) => a.status === "pending").length,
      todayActive: appointments.filter(
        (a) =>
          a.appointment_date === todayStr &&
          a.status !== "cancelled" &&
          a.status !== "no_show"
      ).length,
    };
  }, [appointments, todayStr]);

  // Full-day time slot table rows for selectedDate
  const dayTableRows = useMemo(() => {
    const dayKey = getDayKeyFromDateString(selectedDate);
    const schedule = workingHours[dayKey];
    const openMin = schedule?.is_open ? timeToMinutes(schedule.open) : 9 * 60;
    const closeMin = schedule?.is_open
      ? timeToMinutes(schedule.close)
      : 20 * 60;
    const step = slotIntervalMinutes || 30;

    const dayAppointments = appointments.filter(
      (a) =>
        a.appointment_date === selectedDate &&
        a.status !== "cancelled" &&
        a.status !== "no_show"
    );

    const rows: Array<{
      time: string;
      appointment: Appointment | null;
      isContinuation: boolean;
    }> = [];

    for (let m = openMin; m < closeMin; m += step) {
      const slotTime = minutesToTime(m);
      const startingHere =
        dayAppointments.find((a) => timeToMinutes(a.start_time) === m) ?? null;
      const continuingHere = !startingHere
        ? dayAppointments.find(
            (a) =>
              timeToMinutes(a.start_time) < m && timeToMinutes(a.end_time) > m
          ) ?? null
        : null;

      if (continuingHere) {
        rows.push({
          time: slotTime,
          appointment: continuingHere,
          isContinuation: true,
        });
      } else {
        rows.push({
          time: slotTime,
          appointment: startingHere,
          isContinuation: false,
        });
      }
    }

    return {
      isOpen: schedule?.is_open ?? true,
      rows,
    };
  }, [appointments, selectedDate, workingHours, slotIntervalMinutes]);

  const listAppointments = useMemo(() => {
    const list = appointments.filter((a) => {
      if (viewMode === "pending" && a.status !== "pending") return false;
      if (viewMode === "all" && statusFilter !== "all" && a.status !== statusFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = a.customer_name.toLowerCase().includes(q);
        const matchPhone = a.customer_phone.toLowerCase().includes(q);
        if (!matchName && !matchPhone) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const dCmp = a.appointment_date.localeCompare(b.appointment_date);
      if (dCmp !== 0) return viewMode === "all" ? -dCmp : dCmp;
      return a.start_time.localeCompare(b.start_time);
    });
  }, [appointments, viewMode, statusFilter, search]);

  const handleStatusChange = async (
    id: string,
    status: AppointmentStatus,
    admin_note?: string
  ) => {
    const target =
      status === "confirmed" ? appointments.find((a) => a.id === id) : null;
    const waUrl = target ? buildWhatsAppUrl(target) : null;

    setBusyId(id);
    const res = await updateAppointmentStatusAction({ id, status, admin_note });
    setBusyId(null);

    if (!res.success) {
      toast({ title: "Hata", description: res.message, type: "error" });
      return;
    }

    toast({ title: "Güncellendi", description: res.message, type: "success" });
    router.refresh();

    if (waUrl) {
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (isMobile) {
        window.location.assign(waUrl);
      } else {
        const popup = window.open(waUrl, "_blank");
        if (!popup) {
          window.location.assign(waUrl);
        }
      }
    }
  };

  const handleManualCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    const res = await createAdminAppointmentAction({
      service_id: newServiceId,
      appointment_date: newDate,
      start_time: newTime,
      customer_name: newName,
      customer_phone: newPhone,
      customer_note: newNote,
    });
    setCreating(false);

    if (!res.success) {
      toast({ title: "Eklenemedi", description: res.message, type: "error" });
      return;
    }

    toast({ title: "Eklendi", description: res.message, type: "success" });
    setAddOpen(false);
    setNewName("");
    setNewPhone("");
    setNewNote("");
    setSelectedDate(newDate);
    setViewMode("table");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">
            Randevu Tablosu
          </h1>
          <p className="text-sm text-ink-secondary mt-0.5">
            {formatDateTr(selectedDate)} • Bugün {counts.todayActive} aktif
            randevu
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setShowOtherDays((prev) => !prev)}
          >
            <Calendar className="h-4 w-4" />
            Sonraki Günleri Görüntüle
            {showOtherDays ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>

          <Button
            size="md"
            onClick={() => openManualAdd(selectedDate)}
            className="bg-[#6B3354] hover:bg-[#562642] text-white shadow-xs"
          >
            <Plus className="h-4 w-4" />
            Manuel Randevu Ekle
          </Button>
        </div>
      </div>

      {/* Collapsible Other Days Picker */}
      {showOtherDays && (
        <Card className="border-t-4 border-t-accent">
          <CardContent className="p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-ink">
                  Gün Seçin
                </span>
                {selectedDate !== todayStr && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedDate(todayStr);
                      setViewMode("table");
                    }}
                    className="h-8 text-xs"
                  >
                    Bugüne Dön
                  </Button>
                )}
              </div>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setViewMode("table");
                }}
                aria-label="Farklı bir tarih seç"
                className="h-9 w-auto text-xs"
              />
            </div>

            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7 sm:gap-2">
              {upcomingDays.map((day) => {
                const active = selectedDate === day.date;
                return (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => {
                      setSelectedDate(day.date);
                      setViewMode("table");
                    }}
                    className={cn(
                      "relative flex min-w-0 flex-col items-center rounded-xl border px-1.5 py-2.5 transition-all cursor-pointer",
                      active
                        ? "border-brand bg-brand text-white shadow-sm"
                        : "border-border-subtle bg-canvas text-ink hover:border-border-strong"
                    )}
                  >
                    {day.pendingCount > 0 && (
                      <span
                        title={`${day.pendingCount} onay bekleyen`}
                        className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent"
                      />
                    )}
                    <span
                      className={cn(
                        "text-[11px] uppercase",
                        active ? "text-white/80" : "text-ink-muted"
                      )}
                    >
                      {day.weekday}
                    </span>
                    <span className="font-display text-2xl font-bold leading-tight">
                      {day.dayNum}
                    </span>
                    <span
                      className={cn(
                        "text-[10px] font-medium mt-0.5",
                        active ? "text-white/90" : "text-ink-secondary"
                      )}
                    >
                      {day.tag
                        ? `${day.tag} • ${day.totalCount}`
                        : `${day.totalCount} kayıt`}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setViewMode("table")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium border transition-colors cursor-pointer",
            viewMode === "table"
              ? "bg-[#2F343A] text-white border-[#2F343A]"
              : "bg-surface text-ink-secondary border-border-subtle hover:border-[#3F444A]"
          )}
        >
          <Calendar className="h-3.5 w-3.5" />
          Günün Tablosu ({selectedDate === todayStr ? "Bugün" : selectedDate})
        </button>

        <button
          type="button"
          onClick={() => setViewMode("pending")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium border transition-colors cursor-pointer",
            viewMode === "pending"
              ? "bg-[#6B3354] text-white border-[#6B3354]"
              : "bg-surface text-ink-secondary border-border-subtle hover:border-[#6B3354]"
          )}
        >
          <Clock className="h-3.5 w-3.5" />
          Onay Bekleyenler ({counts.pending})
        </button>

        <button
          type="button"
          onClick={() => setViewMode("all")}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-medium border transition-colors cursor-pointer",
            viewMode === "all"
              ? "bg-[#2F343A] text-white border-[#2F343A]"
              : "bg-surface text-ink-secondary border-border-subtle hover:border-[#3F444A]"
          )}
        >
          Tüm Kayıtlar ({counts.all})
        </button>
      </div>

      {/* FULL-DAY TABLE VIEW (Fixed proportional 3-column layout, Nardo Gray & Plum aesthetic) */}
      {viewMode === "table" && (
        <Card className="overflow-hidden border-[#D5D8DC] shadow-sm">
          {!dayTableRows.isOpen && (
            <div className="border-b border-[#D5D8DC] bg-[#ECEEF0] px-4 py-2.5 text-xs font-medium text-[#3F444A]">
              Not: İşletme bu günde normal çalışma saatlerinde kapalı görünüyor.
            </div>
          )}

          {/* Table Header */}
          <div className="grid grid-cols-[72px_1fr_auto] sm:grid-cols-[88px_1fr_auto] items-center gap-3 bg-[#2F343A] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white/90">
            <div>Saat</div>
            <div>Müşteri</div>
            <div className="text-right">İşlem</div>
          </div>

          <div className="divide-y divide-[#D8DCE1]">
            {dayTableRows.rows.map((row, rowIndex) => {
              const appt = row.appointment;
              const isEven = rowIndex % 2 === 0;

              if (!appt) {
                return (
                  <div
                    key={row.time}
                    className={cn(
                      "grid grid-cols-[72px_1fr_auto] sm:grid-cols-[88px_1fr_auto] items-center gap-3 px-4 h-[68px] hover:bg-[#EAECEF] transition-colors",
                      isEven ? "bg-[#FAF9F7]" : "bg-[#F3F4F6]"
                    )}
                  >
                    <div className="font-semibold text-sm text-[#6B727B] whitespace-nowrap">
                      {row.time}
                    </div>
                    <div className="min-w-0">
                      <span className="inline-flex items-center text-xs font-medium text-[#4A5058] bg-[#E8EAED] px-2.5 py-1 rounded-full">
                        Boş
                      </span>
                    </div>
                    <div className="shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => openManualAdd(selectedDate, row.time)}
                        className="h-8 px-2.5 text-xs text-[#3F444A] hover:bg-[#E3E6EA] hover:text-[#1F2328]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Ekle
                      </Button>
                    </div>
                  </div>
                );
              }

              if (row.isContinuation) {
                return (
                  <div
                    key={row.time}
                    className="grid grid-cols-[72px_1fr_auto] sm:grid-cols-[88px_1fr_auto] items-center gap-3 px-4 h-[68px] border-l-4 border-l-[#9AA1A9] bg-[#F2F3F5] text-xs text-[#555B63]"
                  >
                    <div className="font-medium whitespace-nowrap">
                      {row.time}
                    </div>
                    <div className="min-w-0 truncate italic">
                      ↳ {appt.customer_name} (devam ediyor —{" "}
                      {formatTimeShort(appt.end_time)})
                    </div>
                    <div className="shrink-0" />
                  </div>
                );
              }

              const isPending = appt.status === "pending";
              const isBusy = busyId === appt.id;

              return (
                <div
                  key={row.time}
                  className={cn(
                    "grid grid-cols-[72px_1fr_auto] sm:grid-cols-[88px_1fr_auto] items-center gap-3 px-4 h-[68px] border-l-4 transition-colors",
                    isPending
                      ? "border-l-[#6B3354] bg-[#F7EFF4]"
                      : isEven
                        ? "border-l-[#3F444A] bg-white"
                        : "border-l-[#3F444A] bg-[#F6F7F9]"
                  )}
                >
                  <div className="whitespace-nowrap">
                    <span
                      className={cn(
                        "inline-block rounded-md px-2 py-0.5 text-sm font-bold leading-tight",
                        isPending
                          ? "bg-[#EAD8E3] text-[#562642]"
                          : "bg-[#ECEEF0] text-[#2F343A]"
                      )}
                    >
                      {row.time}
                    </span>
                    <span className="text-[11px] text-[#6B727B] block leading-tight mt-0.5 pl-1">
                      {formatTimeShort(appt.end_time)}
                    </span>
                  </div>

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-ink truncate">
                        {appt.customer_name}
                      </span>
                      <AppointmentStatusBadge status={appt.status} />
                    </div>
                    <p className="text-xs text-ink-secondary truncate">
                      {appt.service?.name ?? "Hizmet"} •{" "}
                      <a
                        href={`tel:${appt.customer_phone}`}
                        className="hover:text-ink underline"
                      >
                        {appt.customer_phone}
                      </a>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isPending && (
                      <Button
                        size="sm"
                        disabled={isBusy}
                        title="Onayla"
                        aria-label="Onayla"
                        onClick={() => handleStatusChange(appt.id, "confirmed")}
                        className="h-8 px-2.5 bg-[#6B3354] hover:bg-[#562642] text-white text-xs"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Onayla</span>
                      </Button>
                    )}
                    <a
                      href={buildWhatsAppUrl(appt)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="WhatsApp Bilgi Gönder"
                      aria-label="WhatsApp Bilgi Gönder"
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 p-0 sm:w-auto sm:px-2.5 text-xs border-[#1f6f4a]/40 text-[#1f6f4a] hover:bg-[#eaf6ef]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span className="hidden md:inline">WhatsApp</span>
                      </Button>
                    </a>
                    {appt.status !== "completed" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={isBusy}
                        title="Tamamlandı"
                        aria-label="Tamamlandı"
                        onClick={() => handleStatusChange(appt.id, "completed")}
                        className="h-8 w-8 p-0 sm:w-auto sm:px-2.5 text-xs bg-[#ECEEF0] hover:bg-[#DFE2E6] text-[#2F343A] border-[#D5D8DC]"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        <span className="hidden md:inline">Tamam</span>
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={isBusy}
                      title="İptal Et"
                      aria-label="İptal Et"
                      onClick={() => setCancelTarget(appt)}
                      className="h-8 w-8 p-0 sm:w-auto sm:px-2.5 text-xs"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* PENDING / ALL LIST VIEW */}
      {viewMode !== "table" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-ink-muted" />
              <Input
                placeholder="Müşteri adı veya telefon ara..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-surface"
              />
            </div>
            {viewMode === "all" && (
              <>
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as AppointmentStatus | "all")
                  }
                  aria-label="Duruma göre filtrele"
                  className="h-11 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink"
                >
                  <option value="all">Tüm Durumlar</option>
                  <option value="pending">Bekliyor</option>
                  <option value="confirmed">Onaylandı</option>
                  <option value="completed">Tamamlandı</option>
                  <option value="cancelled">İptal</option>
                  <option value="no_show">Gelmedi</option>
                </select>
                {appointments.some((a) => a.status === "cancelled") && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setConfirmClearCancelled(true)}
                    className="h-11 text-[#a62b2b] border-[#efc2c2] hover:bg-[#fbeaea]"
                  >
                    <Trash2 className="h-4 w-4" />
                    İptal Edilenleri Temizle
                  </Button>
                )}
              </>
            )}
          </div>

          {listAppointments.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-ink-secondary">
                Kayıt bulunamadı.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {listAppointments.map((item) => {
                const isBusy = busyId === item.id;
                const isPending = item.status === "pending";
                const noteVal = noteDrafts[item.id] ?? item.admin_note ?? "";

                return (
                  <Card
                    key={item.id}
                    className={cn(
                      "overflow-hidden border-l-4",
                      isPending
                        ? "border-l-accent bg-accent-soft/20"
                        : "border-l-border-strong"
                    )}
                  >
                    <CardContent className="p-4 sm:p-5 space-y-3">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-base text-ink">
                              {item.customer_name}
                            </span>
                            <AppointmentStatusBadge status={item.status} />
                          </div>
                          <p className="text-xs text-ink-secondary">
                            {formatDateTr(item.appointment_date)} •{" "}
                            {formatTimeShort(item.start_time)} –{" "}
                            {formatTimeShort(item.end_time)} •{" "}
                            {item.service?.name ?? "Hizmet"} •{" "}
                            {item.customer_phone}
                          </p>
                          {item.customer_note && (
                            <p className="text-xs text-ink-muted italic">
                              Not: {item.customer_note}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {isPending && (
                            <Button
                              size="sm"
                              disabled={isBusy}
                              onClick={() =>
                                handleStatusChange(item.id, "confirmed")
                              }
                              className="bg-[#1f6f4a] hover:bg-[#18583a] text-white"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Onayla
                            </Button>
                          )}
                          {(isPending || item.status === "confirmed") && (
                            <>
                              <a
                                href={buildWhatsAppUrl(item)}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Button size="sm" variant="outline">
                                  <MessageCircle className="h-3.5 w-3.5" />
                                  WhatsApp
                                </Button>
                              </a>
                              <Button
                                size="sm"
                                variant="secondary"
                                disabled={isBusy}
                                onClick={() =>
                                  handleStatusChange(item.id, "completed")
                                }
                              >
                                <CheckCheck className="h-3.5 w-3.5" />
                                Tamamlandı
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isBusy}
                                onClick={() =>
                                  handleStatusChange(item.id, "no_show")
                                }
                              >
                                <UserX className="h-3.5 w-3.5" />
                                Gelmedi
                              </Button>
                              <Button
                                size="sm"
                                variant="danger"
                                disabled={isBusy}
                                onClick={() => setCancelTarget(item)}
                              >
                                <X className="h-3.5 w-3.5" />
                                İptal
                              </Button>
                            </>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(item)}
                            className="text-[#a62b2b] border-[#efc2c2] hover:bg-[#fbeaea]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Sil
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 border-t border-border-subtle/70 pt-3">
                        <Input
                          value={noteVal}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Yönetici notu..."
                          className="h-9 text-xs"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusChange(item.id, item.status, noteVal)
                          }
                          className="h-9 shrink-0"
                        >
                          Notu Kaydet
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Manual Appointment Modal */}
      {addOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Manuel Randevu Ekle"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setAddOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-border-subtle bg-surface p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-ink">
                Manuel Randevu Ekle
              </h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Kapat"
                className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleManualCreate} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Hizmet
                </label>
                <select
                  required
                  value={newServiceId}
                  onChange={(e) => setNewServiceId(e.target.value)}
                  className="h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-ink"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.duration_minutes} dk • {formatPrice(s.price)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Tarih
                  </label>
                  <Input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Başlangıç Saati
                  </label>
                  <Input
                    type="time"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Müşteri Ad Soyad
                  </label>
                  <Input
                    required
                    placeholder="Örn. Ali Veli"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Cep Telefonu
                  </label>
                  <Input
                    type="tel"
                    required
                    placeholder="0532 555 01 42"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Not (Opsiyonel)
                </label>
                <Textarea
                  rows={2}
                  placeholder="Telefonla alınan randevu notu..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAddOpen(false)}
                  disabled={creating}
                >
                  Vazgeç
                </Button>
                <Button
                  type="submit"
                  disabled={creating}
                  className="bg-accent hover:bg-accent/90 text-white"
                >
                  <Check className="h-4 w-4" />
                  {creating ? "Ekleniyor..." : "Onaylı Olarak Ekle"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Randevuyu İptal Et"
        description={
          cancelTarget
            ? `${cancelTarget.customer_name} (${cancelTarget.appointment_date} ${formatTimeShort(cancelTarget.start_time)}) randevusunu iptal etmek istediğinize emin misiniz?`
            : ""
        }
        confirmLabel="Randevuyu İptal Et"
        loading={Boolean(busyId)}
        onCancel={() => setCancelTarget(null)}
        onConfirm={async () => {
          if (!cancelTarget) return;
          const targetId = cancelTarget.id;
          setCancelTarget(null);
          await handleStatusChange(targetId, "cancelled");
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Kaydı Kalıcı Olarak Sil"
        description={
          deleteTarget
            ? `${deleteTarget.customer_name} (${deleteTarget.appointment_date} ${formatTimeShort(deleteTarget.start_time)}) kaydını tüm kayıtlardan kalıcı olarak silmek istediğinize emin misiniz?`
            : ""
        }
        confirmLabel="Kalıcı Olarak Sil"
        loading={Boolean(busyId)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          const targetId = deleteTarget.id;
          setDeleteTarget(null);
          setBusyId(targetId);
          const res = await deleteAppointmentAction(targetId);
          setBusyId(null);
          if (!res.success) {
            toast({ title: "Hata", description: res.message, type: "error" });
            return;
          }
          toast({ title: "Silindi", description: res.message, type: "success" });
          router.refresh();
        }}
      />

      <ConfirmDialog
        open={confirmClearCancelled}
        title="İptal Edilenleri Temizle"
        description="İptal durumundaki tüm randevu kayıtlarını kalıcı olarak silmek istediğinize emin misiniz?"
        confirmLabel="Tüm İptalleri Sil"
        loading={clearingCancelled}
        onCancel={() => setConfirmClearCancelled(false)}
        onConfirm={async () => {
          setClearingCancelled(true);
          const res = await deleteCancelledAppointmentsAction();
          setClearingCancelled(false);
          setConfirmClearCancelled(false);
          if (!res.success) {
            toast({ title: "Hata", description: res.message, type: "error" });
            return;
          }
          toast({ title: "Temizlendi", description: res.message, type: "success" });
          router.refresh();
        }}
      />
    </div>
  );
}
