import Link from "next/link";
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getBusinessSettings } from "@/lib/data/public";
import { getDevAppointments } from "@/lib/data/dev-store";
import {
  formatDateTr,
  formatTimeShort,
  getTodayInTimezone,
} from "@/lib/utils/format";
import { Card, CardContent } from "@/components/ui/card";
import { AppointmentStatusBadge } from "@/components/admin/status-badge";
import type { Appointment } from "@/types/database";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const { settings } = await getBusinessSettings();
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

  const todayCount = appointments.filter(
    (a) => a.appointment_date === todayStr && a.status !== "cancelled"
  ).length;
  const pendingCount = appointments.filter((a) => a.status === "pending").length;
  const confirmedCount = appointments.filter(
    (a) => a.status === "confirmed"
  ).length;
  const completedCount = appointments.filter(
    (a) => a.status === "completed"
  ).length;
  const cancelledCount = appointments.filter(
    (a) => a.status === "cancelled"
  ).length;

  const upcoming = appointments
    .filter(
      (a) =>
        a.appointment_date >= todayStr &&
        (a.status === "pending" || a.status === "confirmed")
    )
    .slice(0, 8);

  const stats = [
    { label: "Bugünkü Randevular", value: todayCount, icon: CalendarCheck },
    { label: "Onay Bekleyen", value: pendingCount, icon: Clock },
    { label: "Onaylanan", value: confirmedCount, icon: CheckCircle2 },
    { label: "Tamamlanan", value: completedCount, icon: CheckCircle2 },
    { label: "İptaller", value: cancelledCount, icon: XCircle },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-ink">Dashboard</h1>
        <p className="text-sm text-ink-secondary mt-1">
          İşletmenizin güncel randevu özeti ({formatDateTr(todayStr)}).
        </p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-5 space-y-2">
                <div className="flex items-center justify-between text-ink-muted">
                  <span className="text-xs font-medium">{stat.label}</span>
                  <Icon className="h-4 w-4 text-accent" />
                </div>
                <p className="text-2xl font-bold text-ink">{stat.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Yaklaşan Randevular
            </h2>
            <Link
              href="/admin/randevular"
              className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
            >
              Tümünü Yönet
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border-strong p-8 text-center text-sm text-ink-secondary">
              Yaklaşan aktif randevu bulunmuyor.
            </div>
          ) : (
            <div className="divide-y divide-border-subtle">
              {upcoming.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-ink">
                        {item.customer_name}
                      </span>
                      <AppointmentStatusBadge status={item.status} />
                    </div>
                    <p className="text-xs text-ink-secondary">
                      {item.service?.name ?? "Hizmet"} • {item.customer_phone}
                    </p>
                  </div>
                  <div className="text-xs sm:text-right text-ink-secondary">
                    <p className="font-semibold text-ink">
                      {item.appointment_date}
                    </p>
                    <p>
                      {formatTimeShort(item.start_time)} –{" "}
                      {formatTimeShort(item.end_time)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
