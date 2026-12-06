import { NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { getAdminSession } from "@/lib/auth/admin";
import { getSupabaseConfig, isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  const hasServiceRoleKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
  const hasVapidPrivateKey = Boolean(process.env.VAPID_PRIVATE_KEY?.trim());
  const hasVapidPublicKey = Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim()
  );

  let registeredDevices = 0;
  let dbError: string | null = null;

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { url } = getSupabaseConfig();
    const adminClient = createSupabaseAdmin(
      url,
      process.env.SUPABASE_SERVICE_ROLE_KEY.trim(),
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
    const { count, error } = await adminClient
      .from("push_subscriptions")
      .select("*", { count: "exact", head: true });
    if (error) {
      dbError = error.message;
    } else {
      registeredDevices = count ?? 0;
    }
  }

  return NextResponse.json(
    {
      hasServiceRoleKey,
      hasVapidPrivateKey,
      hasVapidPublicKey,
      registeredDevices,
      dbError,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
