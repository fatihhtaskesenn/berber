import type { BookedSlot, DayKey } from "@/types/database";

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} dk`;
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hours} sa` : `${hours} sa ${rem} dk`;
}

export function formatTimeShort(timeStr: string): string {
  return timeStr.slice(0, 5);
}

export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.slice(0, 5).split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function normalizeTurkishPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("90") && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.startsWith("0") && digits.length === 11) {
    return `+90${digits.slice(1)}`;
  }
  if (digits.length === 10 && digits.startsWith("5")) {
    return `+90${digits}`;
  }
  return input.trim();
}

export function isValidTurkishPhone(input: string): boolean {
  const normalized = normalizeTurkishPhone(input);
  return /^\+905\d{9}$/.test(normalized);
}

export const DAY_LABELS_TR: Record<DayKey, string> = {
  monday: "Pazartesi",
  tuesday: "Salı",
  wednesday: "Çarşamba",
  thursday: "Perşembe",
  friday: "Cuma",
  saturday: "Cumartesi",
  sunday: "Pazar",
};

export const DAY_ORDER: DayKey[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

export function getDayKeyFromDateString(dateStr: string): DayKey {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const dow = date.getUTCDay();
  const map: DayKey[] = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  return map[dow];
}

export function getTodayInTimezone(timezone = "Europe/Istanbul"): {
  dateStr: string;
  timeStr: string;
} {
  const now = new Date();
  const dateFmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const timeFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return {
    dateStr: dateFmt.format(now),
    timeStr: timeFmt.format(now),
  };
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

export function formatDateTr(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  }).format(date);
}

export interface SlotTimelineItem {
  time: string;
  endTime: string;
  status: "available" | "booked" | "past";
}

export function generateDaySlotTimeline(params: {
  openTime: string;
  closeTime: string;
  intervalMinutes: number;
  durationMinutes: number;
  bufferMinutes: number;
  bookedSlots: BookedSlot[];
  isToday: boolean;
  currentTimeStr: string;
}): SlotTimelineItem[] {
  const {
    openTime,
    closeTime,
    intervalMinutes,
    durationMinutes,
    bufferMinutes,
    bookedSlots,
    isToday,
    currentTimeStr,
  } = params;

  const openMin = timeToMinutes(openTime);
  const closeMin = timeToMinutes(closeTime);
  const currentMin = isToday ? timeToMinutes(currentTimeStr) : -1;

  const blockedIntervals = bookedSlots.map((slot) => ({
    start: timeToMinutes(slot.start_time) - bufferMinutes,
    end: timeToMinutes(slot.end_time) + bufferMinutes,
  }));

  const timeline: SlotTimelineItem[] = [];
  for (let start = openMin; start + durationMinutes <= closeMin; start += intervalMinutes) {
    const end = start + durationMinutes;
    const isPast = isToday && start <= currentMin;
    const hasConflict = blockedIntervals.some(
      (b) => b.start < end && b.end > start
    );

    timeline.push({
      time: minutesToTime(start),
      endTime: minutesToTime(end),
      status: isPast ? "past" : hasConflict ? "booked" : "available",
    });
  }
  return timeline;
}

export function generateAvailableSlots(params: {
  openTime: string;
  closeTime: string;
  intervalMinutes: number;
  durationMinutes: number;
  bufferMinutes: number;
  bookedSlots: BookedSlot[];
  isToday: boolean;
  currentTimeStr: string;
}): string[] {
  return generateDaySlotTimeline(params)
    .filter((item) => item.status === "available")
    .map((item) => item.time);
}
