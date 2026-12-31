import "server-only";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { cache } from "react";

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function isServiceRoleConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

/**
 * L? o usu?rio da sess?o local (sem round-trip de rede ao Supabase).
 * A valida??o/refresh do token ? responsabilidade do middleware (proxy).
 * cache() deduplica dentro da mesma request (layout + p?ginas).
 */
export const getAuthUser = cache(async () => {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.user ?? null;
});

export async function requireAuthUser() {
  if (!isSupabaseConfigured()) {
    redirect("/login?error=config");
  }
  const user = await getAuthUser();
  if (!user) redirect("/login");
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (adminEmail && user.email?.toLowerCase() !== adminEmail) {
    redirect("/login?error=unauthorized");
  }
  return user;
}
