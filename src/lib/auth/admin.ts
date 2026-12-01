import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { User } from "@supabase/supabase-js";

export const DEV_ADMIN_COOKIE = "berber_dev_admin";

export interface AdminSession {
  user: Pick<User, "id" | "email">;
  role: "admin";
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (process.env.NODE_ENV === "development" && !isSupabaseConfigured()) {
    const cookieStore = await cookies();
    if (cookieStore.get(DEV_ADMIN_COOKIE)?.value === "1") {
      return {
        user: { id: "dev-admin", email: "admin@ardaresmi.com" },
        role: "admin",
      };
    }
    return null;
  }

  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "admin") {
    return null;
  }

  return { user, role: "admin" };
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}

export async function assertAdminOrThrow(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Bu işlem için yönetici yetkisi gereklidir.");
  }
  return session;
}
