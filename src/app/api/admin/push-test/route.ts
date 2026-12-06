import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/admin";
import { sendAdminPushNotification } from "@/lib/push/server";

export async function POST() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  await sendAdminPushNotification({
    title: "Test Bildirimi Başarılı!",
    body: "Uygulama kapalıyken de yeni randevular bu şekilde kilit ekranınıza düşecek.",
    url: "/admin/randevular",
    tag: "test-push",
  });

  return NextResponse.json({ ok: true });
}
