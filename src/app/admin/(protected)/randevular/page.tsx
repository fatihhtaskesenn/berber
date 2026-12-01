import { createClient } from "@/lib/supabase/server";
import { getDevAppointments } from "@/lib/data/dev-store";
import { getActiveServices, getBusinessSettings } from "@/lib/data/public";
import { getTodayInTimezone } from "@/lib/utils/format";
import { AppointmentsManager } from "@/components/admin/appointments-manager";
import type { Appointment } from "@/types/database";

export default async function AdminAppointmentsPage() {
  const supabase = await createClient();
  const [{ settings }, services] = await Promise.all([
    getBusinessSettings(),
    getActiveServices(),
  ]);
  const { dateStr: todayStr } = getTodayInTimezone(settings.timezone);

  const appointments = supabase
    ? ((
        await supabase
          .from("appointments")
          .select("*, service:services(id, name, price, duration_minutes)")
          .order("appointment_date", { ascending: true })
          .order("start_time", { ascending: true })
      ).data ?? []) as Appointment[]
    : getDevAppointments();

  return (
    <div className="space-y-6">
      <AppointmentsManager
        initialAppointments={appointments}
        services={services}
        todayStr={todayStr}
        workingHours={settings.working_hours}
        slotIntervalMinutes={settings.slot_interval_minutes}
      />
    </div>
  );
}
