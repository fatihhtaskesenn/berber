import fs from "fs";
import os from "os";
import path from "path";
import { sendNotification, setVapidDetails } from "web-push";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { getSupabaseConfig, isSupabaseConfigured } from "@/lib/supabase/config";

export const DEFAULT_VAPID_PUBLIC_KEY =
  "BBNFXPwEnVPrta19PiWxxRr-VsTB410NyXk_pbJ21Zf1tpGc8qGaJVrfYZoWX_BDDTote7qsjsfyRwlR4bGYGU4";

interface StoredPushSubscription {
  endpoint: string;
  p256dh: string;
  auth: string;
}

const DEV_PUSH_FILE = path.join(
  process.env.VERCEL
    ? path.join(os.tmpdir(), "berber-dev-data")
    : path.join(process.cwd(), ".dev-data"),
  "push-subscriptions.json"
);

export function getDevPushSubscriptions(): StoredPushSubscription[] {
  try {
    if (!fs.existsSync(DEV_PUSH_FILE)) return [];
    const raw = fs.readFileSync(DEV_PUSH_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDevPushSubscription(sub: StoredPushSubscription) {
  const dir = path.dirname(DEV_PUSH_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const existing = getDevPushSubscriptions().filter(
    (s) => s.endpoint !== sub.endpoint
  );
  fs.writeFileSync(
    DEV_PUSH_FILE,
    JSON.stringify([sub, ...existing], null, 2),
    "utf8"
  );
}

export async function sendAdminPushNotification(payload: {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}) {
  const publicKey =
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || DEFAULT_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;

  if (!publicKey || !privateKey) {
    return;
  }

  setVapidDetails("mailto:admin@ardaresmi.com", publicKey, privateKey);

  let subscriptions: StoredPushSubscription[] = [];
  let adminClient: ReturnType<typeof createSupabaseAdmin> | null = null;

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { url } = getSupabaseConfig();
    adminClient = createSupabaseAdmin(
      url,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
    const { data } = await adminClient
      .from("push_subscriptions")
      .select("endpoint, p256dh, auth");
    subscriptions = (data ?? []) as StoredPushSubscription[];
  } else {
    subscriptions = getDevPushSubscriptions();
  }

  if (subscriptions.length === 0) return;

  const message = JSON.stringify({
    title: payload.title,
    body: payload.body,
    url: payload.url ?? "/admin/randevular",
    tag: payload.tag ?? "berber-push",
  });

  await Promise.allSettled(
    subscriptions.map(async (sub) => {
      try {
        await sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          message
        );
      } catch (err) {
        const statusCode = (err as { statusCode?: number })?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          if (adminClient) {
            await adminClient
              .from("push_subscriptions")
              .delete()
              .eq("endpoint", sub.endpoint);
          }
        }
      }
    })
  );
}
