import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig, isSupabaseConfigured } from "./config";

export function createClient() {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase ortam değişkenleri (.env.local) henüz yapılandırılmamış."
    );
  }
  const { url, anonKey } = getSupabaseConfig();
  return createBrowserClient(url, anonKey);
}
