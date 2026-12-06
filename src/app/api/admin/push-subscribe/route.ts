import { NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { getAdminSession } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseConfig, isSupabaseConfigured } from "@/lib/supabase/config";
import { saveDevPushSubscription } from "@/lib/push/server";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz oturum." }, { status: 401 });
  }

  let body: {
    endpoint?: string;
    keys?: { p256dh?: string; auth?: string };
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz veri." }, { status: 400 });
  }

  const endpoint = body.endpoint?.trim();
  const p256dh = body.keys?.p256dh?.trim();
  const auth = body.keys?.auth?.trim();

  if (!endpoint || !p256dh || !auth) {
    return NextResponse.json(
      { error: "Eksik bildirim aboneliği bilgisi." },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    saveDevPushSubscription({ endpoint, p256dh, auth });
    return NextResponse.json({ ok: true });
  }

  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { url } = getSupabaseConfig();
    const adminClient = createSupabaseAdmin(
      url,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
    const { error } = await adminClient
      .from("push_subscriptions")
      .upsert({ endpoint, p256dh, auth }, { onConflict: "endpoint" });

    if (error) {
      return NextResponse.json(
        { error: `Kayıt hatası: ${error.message}` },
        { status: 500 }
      );
    }
    return NextResponse.json({ ok: true });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Veritabanı bağlantısı yok." },
      { status: 500 }
    );
  }

  const { error } = await supabase
    .from("push_subscriptions")
    .upsert({ endpoint, p256dh, auth }, { onConflict: "endpoint" });

  if (error) {
    return NextResponse.json(
      { error: `Bildirim aboneliği kaydedilemedi: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
