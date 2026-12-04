const DEFAULT_SUPABASE_URL = "https://fyobressoytvpfjldkru.supabase.co";
const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_mwLA6GiMleA4axPwuoHrbw_8D-_WU8V";

export function getSupabaseConfig(): { url: string; anonKey: string } {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    DEFAULT_SUPABASE_PUBLISHABLE_KEY;
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseConfig();
  return Boolean(
    url &&
      anonKey &&
      url.startsWith("http") &&
      anonKey.length > 10
  );
}

export function getStoragePublicUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) {
    return path;
  }
  const { url: baseUrl } = getSupabaseConfig();
  if (!baseUrl) return null;
  return `${baseUrl}/storage/v1/object/public/berber-media/${path}`;
}
