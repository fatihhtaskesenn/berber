"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Scissors,
  User,
  Phone,
  AlertCircle,
  Loader2,
  Sun,
  Sunset,
  Moon,
  MessageCircle,
  RotateCcw,
} from "lucide-react";
import type {
  BusinessSettings,
  Service,
  SpecialClosedDate,
} from "@/types/database";
import {
  appointmentSchema,
  type AppointmentFormValues,
} from "@/lib/validations/schemas";
import {
  addDaysToDateString,
  formatDateTr,
  formatDuration,
  formatPrice,
  formatTimeShort,
  getDayKeyFromDateString,
  getTodayInTimezone,
  timeToMinutes,
  type SlotTimelineItem,
} from "@/lib/utils/format";
import {
  createAppointmentAction,
  getAvailableSlotsAction,
} from "@/app/actions/public";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils/cn";

interface BookingFlowProps {
  services: Service[];
  settings: BusinessSettings;
  closedDates: SpecialClosedDate[];
  initialServiceId?: string;
  initialDate: string;
  initialTimeline: SlotTimelineItem[];
  initialClosedReason: string | null;
}

export function BookingFlow({
  services,
  settings,
  closedDates,
  initialServiceId,
  initialDate,
  initialTimeline,
  initialClosedReason,
}: BookingFlowProps) {
  const { toast } = useToast();

  const { dateStr: todayStr } = useMemo(
    () => getTodayInTimezone(settings.timezone),
    [settings.timezone]
  );

  const minDate = settings.allow_same_day
    ? todayStr
    : addDaysToDateString(todayStr, 1);
  const maxDate = addDaysToDateString(todayStr, settings.max_advance_days);

  const closedSet = useMemo(
    () => new Set(closedDates.map((d) => d.closed_date)),
    [closedDates]
  );

  const defaultService =
    services.find((s) => s.id === initialServiceId)?.id ?? services[0]?.id ?? "";

  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");

  const [timeline, setTimeline] = useState<SlotTimelineItem[]>(initialTimeline);
  const [loadedKey, setLoadedKey] = useState<string>(
    `${defaultService}:${initialDate}`
  );
  const [closedReason, setClosedReason] = useState<string | null>(
    initialClosedReason
  );

  const activeServiceForSlots = selectedServiceId || defaultService;
  const currentKey = `${activeServiceForSlots}:${selectedDate}`;
  const slotsLoading = Boolean(
    selectedDate && activeServiceForSlots && loadedKey !== currentKey
  );

  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    id: string;
    appointment_date: string;
    start_time: string;
    end_time: string;
    status: string;
    serviceName: string;
    price: number;
  } | null>(null);

  const timeSectionRef = useRef<HTMLDivElement>(null);
  const serviceSectionRef = useRef<HTMLDivElement>(null);
  const contactSectionRef = useRef<HTMLDivElement>(null);

  const selectedService =
    services.find((s) => s.id === selectedServiceId) ?? null;
  const selectedSlotItem =
    timeline.find((t) => t.time === selectedTime) ?? null;

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      service_id: defaultService,
      appointment_date: initialDate,
      start_time: "",
      customer_name: "",
      customer_phone: "",
      customer_note: "",
    },
  });

  const scrollToRef = (ref: React.RefObject<HTMLDivElement | null>) => {
    setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 90);
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setSelectedTime("");
    setSelectedServiceId("");
    setValue("appointment_date", date);
    setValue("start_time", "");
    scrollToRef(timeSectionRef);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setValue("start_time", time, { shouldValidate: true });
    scrollToRef(serviceSectionRef);
  };

  const handleServiceSelect = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    setValue("service_id", serviceId, { shouldValidate: true });
    scrollToRef(contactSectionRef);
  };

  const handleResetAll = () => {
    setSelectedDate("");
    setSelectedTime("");
    setSelectedServiceId("");
    setServerError(null);
    reset({
      service_id: defaultService,
      appointment_date: initialDate,
      start_time: "",
      customer_name: "",
      customer_phone: "",
      customer_note: "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    if (!selectedDate || !activeServiceForSlots) return;
    if (loadedKey === `${activeServiceForSlots}:${selectedDate}`) return;

    let cancelled = false;
    const key = `${activeServiceForSlots}:${selectedDate}`;

    getAvailableSlotsAction({
      serviceId: activeServiceForSlots,
      dateStr: selectedDate,
    })
      .then((res) => {
        if (cancelled) return;
        setTimeline(res.timeline);
        setClosedReason(res.closedReason);
        setLoadedKey(key);
      })
      .catch(() => {
        if (cancelled) return;
        setTimeline([]);
        setClosedReason("Uygun saatler yüklenirken bir hata oluştu.");
        setLoadedKey(key);
      });

    return () => {
      cancelled = true;
    };
  }, [activeServiceForSlots, selectedDate, loadedKey]);

  const calendarDays = useMemo(() => {
    const items: Array<{
      date: string;
      weekday: string;
      dayNum: string;
      month: string;
      tag: string | null;
      isClosed: boolean;
    }> = [];
    const tomorrowStr = addDaysToDateString(todayStr, 1);

    for (let i = 0; i < 7; i++) {
      const d = addDaysToDateString(minDate, i);
      if (d > maxDate) break;
      const isClosed =
        closedSet.has(d) ||
        !settings.working_hours[getDayKeyFromDateString(d)]?.is_open;
      const dateObj = new Date(`${d}T00:00:00Z`);
      items.push({
        date: d,
        weekday: new Intl.DateTimeFormat("tr-TR", {
          timeZone: "UTC",
          weekday: "short",
        }).format(dateObj),
        dayNum: new Intl.DateTimeFormat("tr-TR", {
          timeZone: "UTC",
          day: "2-digit",
        }).format(dateObj),
        month: new Intl.DateTimeFormat("tr-TR", {
          timeZone: "UTC",
          month: "short",
        }).format(dateObj),
        tag: d === todayStr ? "Bugün" : d === tomorrowStr ? "Yarın" : null,
        isClosed,
      });
    }
    return items;
  }, [minDate, maxDate, todayStr, closedSet, settings.working_hours]);

  const stats = useMemo(() => {
    const available = timeline.filter((t) => t.status === "available").length;
    const booked = timeline.filter((t) => t.status === "booked").length;
    return { available, booked };
  }, [timeline]);

  const groupedTimeline = useMemo(() => {
    const morning: SlotTimelineItem[] = [];
    const afternoon: SlotTimelineItem[] = [];
    const evening: SlotTimelineItem[] = [];

    for (const item of timeline) {
      const mins = timeToMinutes(item.time);
      if (mins < 12 * 60) morning.push(item);
      else if (mins < 17 * 60) afternoon.push(item);
      else evening.push(item);
    }

    return [
      { key: "morning", label: "Sabah", icon: Sun, items: morning },
      { key: "afternoon", label: "Öğle", icon: Sunset, items: afternoon },
      { key: "evening", label: "Akşam", icon: Moon, items: evening },
    ].filter((g) => g.items.length > 0);
  }, [timeline]);

  const onSubmit = async (values: AppointmentFormValues) => {
    setServerError(null);
    const res = await createAppointmentAction(values);
    if (!res.success || !res.data) {
      setServerError(res.message);
      toast({
        title: "Randevu Oluşturulamadı",
        description: res.message,
        type: "error",
      });
      const refreshed = await getAvailableSlotsAction({
        serviceId: activeServiceForSlots,
        dateStr: selectedDate,
      });
      setTimeline(refreshed.timeline);
      setClosedReason(refreshed.closedReason);
      return;
    }

    setConfirmedBooking({
      ...res.data,
      serviceName: selectedService?.name ?? "Hizmet",
      price: selectedService?.price ?? 0,
    });
    toast({
      title: "Randevunuz Oluşturulmuştur",
      description: "Onaylanınca WhatsApp'tan bilgi mesajı gelecektir.",
      type: "success",
    });
  };

  if (services.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-ink-secondary">
          Şu anda randevu alınabilecek aktif hizmet bulunmamaktadır.
        </CardContent>
      </Card>
    );
  }

  if (confirmedBooking) {
    return (
      <Card className="mx-auto max-w-xl border-[#c4e6d2] shadow-sm">
        <CardContent className="p-6 sm:p-8 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#eaf6ef]">
            <CheckCircle2 className="h-9 w-9 text-[#1f6f4a]" />
          </div>
          <div className="space-y-2">
            <Badge variant="success">Talep Alındı</Badge>
            <h2 className="font-display text-3xl font-bold text-ink pt-1">
              Randevunuz Oluşturulmuştur
            </h2>
            <p className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#eaf6ef] px-4 py-2.5 text-sm font-medium text-[#145335]">
              <MessageCircle className="h-4 w-4 shrink-0" />
              Onaylanınca WhatsApp&apos;tan bilgi mesajı gelecektir.
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-canvas p-5 text-left text-sm space-y-2.5">
            <div className="flex justify-between gap-2">
              <span className="text-ink-muted">Hizmet</span>
              <span className="font-semibold text-ink text-right">
                {confirmedBooking.serviceName}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-ink-muted">Tarih</span>
              <span className="font-semibold text-ink text-right">
                {formatDateTr(confirmedBooking.appointment_date)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-ink-muted">Saat</span>
              <span className="font-semibold text-ink">
                {formatTimeShort(confirmedBooking.start_time)} –{" "}
                {formatTimeShort(confirmedBooking.end_time)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border-subtle pt-2.5">
              <span className="text-ink-muted">Ücret</span>
              <span className="font-bold text-accent">
                {formatPrice(confirmedBooking.price)}
              </span>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={() => {
              setConfirmedBooking(null);
              setSelectedDate("");
              setSelectedTime("");
              setSelectedServiceId("");
              reset({
                service_id: defaultService,
                appointment_date: initialDate,
                start_time: "",
                customer_name: "",
                customer_phone: "",
                customer_note: "",
              });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Yeni Randevu Oluştur
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto w-full max-w-3xl space-y-6 pb-20 lg:pb-8"
      noValidate
    >
      {/* 1. Gun Secimi */}
      <Card className="overflow-hidden border-t-4 border-t-accent shadow-xs">
        <CardContent className="p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <Calendar className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink leading-tight">
                  Hangi Gün Gelmek İstersiniz?
                </h2>
                <p className="text-xs text-ink-muted">
                  Gün seçtiğinizde o günün müsaitlik tablosu açılacaktır
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {selectedDate && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetAll}
                  className="h-9 gap-1.5 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Tümünü Temizle
                </Button>
              )}
              <Input
                id="appointment-date"
                type="date"
                min={minDate}
                max={maxDate}
                value={selectedDate || initialDate}
                onChange={(e) => handleDateSelect(e.target.value)}
                className="h-9 w-auto text-xs"
                aria-label="Farklı tarih seç"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7 sm:gap-2">
            {calendarDays.map((item) => {
              const active = selectedDate === item.date;
              return (
                <button
                  key={item.date}
                  type="button"
                  disabled={item.isClosed}
                  onClick={() => handleDateSelect(item.date)}
                  className={cn(
                    "flex min-w-0 flex-col items-center justify-between rounded-xl border px-1.5 py-2.5 transition-all active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
                    active
                      ? "border-accent bg-accent text-white shadow-sm"
                      : "border-border-subtle bg-surface text-ink hover:border-accent/50"
                  )}
                >
                  <span
                    className={cn(
                      "text-[11px] font-medium uppercase",
                      active ? "text-white/85" : "text-ink-muted"
                    )}
                  >
                    {item.weekday}
                  </span>
                  <span className="font-display text-2xl font-bold leading-tight my-0.5">
                    {item.dayNum}
                  </span>
                  <span
                    className={cn(
                      "text-[11px] font-medium",
                      active
                        ? "text-white/95"
                        : item.tag
                          ? "text-accent"
                          : "text-ink-secondary"
                    )}
                  >
                    {item.isClosed ? "Kapalı" : item.tag ?? item.month}
                  </span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 2. Musaitlik Tablosu (Gun secilince acilir) */}
      {selectedDate && (
        <div ref={timeSectionRef} className="scroll-mt-6">
          <Card className="overflow-hidden border-t-4 border-t-[#1f6f4a] shadow-xs">
            <CardContent className="p-4 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eaf6ef] text-[#1f6f4a]">
                    <Clock className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-ink leading-tight">
                      Müsaitlik Tablosu
                    </h2>
                    <p className="text-xs text-ink-muted">
                      {formatDateTr(selectedDate)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border-subtle bg-accent-soft/45 px-3.5 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-3.5">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#145335]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#1f6f4a]" />
                    Müsait ({stats.available})
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#9e2323]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#c94b4b]" />
                    Dolu ({stats.booked})
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-accent">
                    <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                    Seçili
                  </span>
                </div>
              </div>

              {slotsLoading ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-ink-secondary">
                  <Loader2 className="h-5 w-5 animate-spin text-accent" />
                  Müsaitlik tablosu yükleniyor...
                </div>
              ) : timeline.length === 0 ||
                (closedReason &&
                  stats.available === 0 &&
                  stats.booked === 0) ? (
                <div className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-muted p-5 text-sm text-ink-secondary">
                  <AlertCircle className="h-5 w-5 text-accent shrink-0" />
                  <span>
                    {closedReason ?? "Bu tarihte uygun saat bulunmuyor."}
                  </span>
                </div>
              ) : (
                <div className="space-y-5">
                  {groupedTimeline.map((group) => {
                    const GroupIcon = group.icon;
                    return (
                      <div key={group.key} className="space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                          <GroupIcon className="h-3.5 w-3.5 text-accent" />
                          <span>{group.label}</span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-2.5">
                          {group.items.map((slot) => {
                            const isSelected = selectedTime === slot.time;
                            const isBooked = slot.status === "booked";
                            const isPast = slot.status === "past";
                            const disabled = isBooked || isPast;

                            return (
                              <button
                                key={slot.time}
                                type="button"
                                disabled={disabled}
                                onClick={() => handleTimeSelect(slot.time)}
                                className={cn(
                                  "group relative flex min-h-[56px] flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-all active:scale-95",
                                  isSelected
                                    ? "border-accent bg-accent text-white shadow-md ring-2 ring-accent/25 cursor-pointer"
                                    : isBooked
                                      ? "border-[#f3baba] bg-[#fdf0f0] text-[#9e2323] cursor-not-allowed"
                                      : isPast
                                        ? "border-border-subtle bg-muted/60 text-ink-muted opacity-50 cursor-not-allowed"
                                        : "border-[#bfe3ce] bg-[#f4fbf7] text-[#145335] hover:border-[#1f6f4a] hover:bg-[#e6f6ed] cursor-pointer"
                                )}
                              >
                                <div className="flex items-center gap-1">
                                  <span
                                    className={cn(
                                      "text-sm font-bold",
                                      isBooked && "line-through"
                                    )}
                                  >
                                    {slot.time}
                                  </span>
                                  {isSelected && (
                                    <Check className="h-3.5 w-3.5 text-white shrink-0" />
                                  )}
                                </div>
                                <span
                                  className={cn(
                                    "mt-0.5 text-[10px] font-medium",
                                    isSelected
                                      ? "text-white/90"
                                      : isBooked
                                        ? "text-[#9e2323] font-semibold"
                                        : isPast
                                          ? "text-ink-muted"
                                          : "text-[#1f6f4a]"
                                  )}
                                >
                                  {isBooked
                                    ? "Dolu"
                                    : isPast
                                      ? "Geçti"
                                      : "Müsait"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {errors.start_time && (
                <p className="text-xs text-[#a62b2b]">
                  {errors.start_time.message}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* 3. Hizmet Secimi (Saat secilince acilir) */}
      {selectedDate && selectedTime && (
        <div ref={serviceSectionRef} className="scroll-mt-6">
          <Card className="overflow-hidden border-t-4 border-t-brand shadow-xs">
            <CardContent className="p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <Scissors className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-ink leading-tight">
                      Hizmet Seçin
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Almak istediğiniz hizmeti seçin
                    </p>
                  </div>
                </div>
                <Badge variant="accent">{services.length} Hizmet</Badge>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {services.map((service) => {
                  const active = service.id === selectedServiceId;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => handleServiceSelect(service.id)}
                      className={cn(
                        "relative rounded-xl border p-4 text-left transition-all active:scale-[0.99] cursor-pointer",
                        active
                          ? "border-accent bg-accent-soft/75 ring-1 ring-accent shadow-xs"
                          : "border-border-subtle bg-surface hover:border-border-strong"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <span className="font-semibold text-sm text-ink block">
                            {service.name}
                          </span>
                          <p className="text-xs text-ink-secondary line-clamp-2">
                            {service.description}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                            active
                              ? "bg-accent border-accent text-white"
                              : "border-border-strong bg-canvas"
                          )}
                        >
                          {active && <Check className="h-3 w-3" />}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-border-subtle/70 pt-2.5 text-xs">
                        <span className="inline-flex items-center gap-1 text-ink-muted">
                          <Clock className="h-3.5 w-3.5 text-accent" />
                          {formatDuration(service.duration_minutes)}
                        </span>
                        <span
                          className={cn(
                            "font-bold text-sm",
                            active ? "text-accent" : "text-ink"
                          )}
                        >
                          {formatPrice(service.price)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
              {errors.service_id && (
                <p className="text-xs text-[#a62b2b]">
                  {errors.service_id.message}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* 4. Iletisim Bilgileri (Hizmet secilince acilir) */}
      {selectedDate && selectedTime && selectedServiceId && (
        <div ref={contactSectionRef} className="scroll-mt-6">
          <Card className="overflow-hidden border-t-4 border-t-accent shadow-xs">
            <CardContent className="p-4 sm:p-6 space-y-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <User className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-ink leading-tight">
                    İletişim Bilgileriniz
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Randevu onayı WhatsApp üzerinden iletilecektir
                  </p>
                </div>
              </div>

              {/* Compact Summary Strip */}
              <div className="rounded-xl border border-border-subtle bg-canvas p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-ink-muted">Tarih & Saat</span>
                  <span className="font-semibold text-ink text-right">
                    {formatDateTr(selectedDate)} •{" "}
                    {selectedSlotItem
                      ? `${selectedSlotItem.time} – ${selectedSlotItem.endTime}`
                      : selectedTime}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-ink-muted">Hizmet</span>
                  <span className="font-semibold text-accent text-right">
                    {selectedService?.name} (
                    {selectedService ? formatPrice(selectedService.price) : ""})
                  </span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="customer-name"
                    className="flex items-center gap-1.5 text-sm font-medium text-ink"
                  >
                    <User className="h-3.5 w-3.5 text-accent" />
                    Ad Soyad
                  </label>
                  <Input
                    id="customer-name"
                    placeholder="Örn. Mehmet Demir"
                    disabled={isSubmitting}
                    {...register("customer_name")}
                  />
                  {errors.customer_name && (
                    <p className="text-xs text-[#a62b2b]">
                      {errors.customer_name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="customer-phone"
                    className="flex items-center gap-1.5 text-sm font-medium text-ink"
                  >
                    <Phone className="h-3.5 w-3.5 text-accent" />
                    Cep Telefonu (WhatsApp)
                  </label>
                  <Input
                    id="customer-phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="0532 555 01 42"
                    disabled={isSubmitting}
                    {...register("customer_phone")}
                  />
                  {errors.customer_phone && (
                    <p className="text-xs text-[#a62b2b]">
                      {errors.customer_phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="customer-note"
                  className="block text-sm font-medium text-ink"
                >
                  İsteğe Bağlı Not
                </label>
                <Textarea
                  id="customer-note"
                  rows={2}
                  placeholder="İstediğiniz model veya özel bir talebiniz varsa yazabilirsiniz..."
                  disabled={isSubmitting}
                  {...register("customer_note")}
                />
                {errors.customer_note && (
                  <p className="text-xs text-[#a62b2b]">
                    {errors.customer_note.message}
                  </p>
                )}
              </div>

              {serverError && (
                <div
                  role="alert"
                  className="rounded-md border border-[#efc2c2] bg-[#fbeaea] p-3 text-xs text-[#a62b2b]"
                >
                  {serverError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  type="submit"
                  size="lg"
                  className="flex-1 h-12 text-base font-semibold bg-accent hover:bg-accent/90 text-white"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Randevu Oluşturuluyor..."
                    : "Randevuyu Oluştur"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleResetAll}
                  disabled={isSubmitting}
                  className="h-12 gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Tümünü Temizle
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </form>
  );
}
