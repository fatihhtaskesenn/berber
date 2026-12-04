import type { Metadata } from "next";
import {
  getActiveServices,
  getBusinessSettings,
  getSpecialClosedDates,
} from "@/lib/data/public";
import { getAvailableSlotsAction } from "@/app/actions/public";
import {
  addDaysToDateString,
  getDayKeyFromDateString,
  getTodayInTimezone,
} from "@/lib/utils/format";
import { BookingFlow } from "@/components/appointment/booking-flow";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Online Randevu",
  description: "Hizmet, tarih ve uygun saati seçerek hemen online randevu alın.",
};

export default async function AppointmentPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const [{ service }, { settings }, services, closedDates] = await Promise.all([
    searchParams,
    getBusinessSettings(),
    getActiveServices(),
    getSpecialClosedDates(),
  ]);

  const { dateStr: todayStr } = getTodayInTimezone(settings.timezone);
  const minDate = settings.allow_same_day
    ? todayStr
    : addDaysToDateString(todayStr, 1);
  const maxDate = addDaysToDateString(todayStr, settings.max_advance_days);
  const closedSet = new Set(closedDates.map((d) => d.closed_date));

  let initialDate = minDate;
  for (let i = 0; i <= settings.max_advance_days; i++) {
    const candidate = addDaysToDateString(minDate, i);
    if (candidate > maxDate) break;
    const dayKey = getDayKeyFromDateString(candidate);
    if (settings.working_hours[dayKey]?.is_open && !closedSet.has(candidate)) {
      initialDate = candidate;
      break;
    }
  }

  const initialServiceId =
    services.find((s) => s.id === service)?.id ?? services[0]?.id ?? "";

  const initialAvailability = initialServiceId
    ? await getAvailableSlotsAction({
        serviceId: initialServiceId,
        dateStr: initialDate,
      })
    : { slots: [], timeline: [], closedReason: null };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl space-y-2.5 mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Hızlı Rezervasyon
        </p>
        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">
          Online Randevu Al
        </h1>
        <p className="text-base text-ink-secondary">
          Müsait saatleri aşağıdan anlık olarak görebilir, dilediğiniz saati
          seçip talebinizi oluşturabilirsiniz.
        </p>
      </div>

      <BookingFlow
        services={services}
        settings={settings}
        closedDates={closedDates}
        initialServiceId={initialServiceId}
        initialDate={initialDate}
        initialTimeline={initialAvailability.timeline}
        initialClosedReason={initialAvailability.closedReason}
      />
    </div>
  );
}
