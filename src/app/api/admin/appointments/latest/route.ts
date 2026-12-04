import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/admin";
import { getDevAppointments } from "@/lib/data/dev-store";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    const items = getDevAppointments().sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
    const latest = items[0] ?? null;
    const pendingCount = items.filter((a) => a.status === "pending").length;

    return NextResponse.json(
      {
        total: items.length,
        pendingCount,
        latest: latest
          ? {
              id: latest.id,
              customer_name: latest.customer_name,
              appointment_date: latest.appointment_date,
              start_time: latest.start_time.slice(0, 5),
              service_name: latest.service?.name ?? "Randevu",
              created_at: latest.created_at,
            }
          : null,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { total: 0, pendingCount: 0, latest: null },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const [{ data: latestRows }, { count: total }, { count: pendingCount }] =
    await Promise.all([
      supabase
        .from("appointments")
        .select(
          "id, customer_name, appointment_date, start_time, created_at, service:services(name)"
        )
        .order("created_at", { ascending: false })
        .limit(1),
      supabase.from("appointments").select("*", { count: "exact", head: true }),
      supabase
        .from("appointments")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending"),
    ]);

  const row = latestRows?.[0] as
    | {
        id: string;
        customer_name: string;
        appointment_date: string;
        start_time: string;
        created_at: string;
        service?: { name?: string } | Array<{ name?: string }> | null;
      }
    | undefined;

  const serviceName = Array.isArray(row?.service)
    ? row?.service[0]?.name
    : row?.service?.name;

  return NextResponse.json(
    {
      total: total ?? 0,
      pendingCount: pendingCount ?? 0,
      latest: row
        ? {
            id: row.id,
            customer_name: row.customer_name,
            appointment_date: row.appointment_date,
            start_time: String(row.start_time).slice(0, 5),
            service_name: serviceName ?? "Randevu",
            created_at: row.created_at,
          }
        : null,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
