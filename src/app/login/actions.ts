"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export type LoginState = {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
};

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "/dashboard");

  const fieldErrors: Record<string, string> = {};
  if (!email) fieldErrors.email = "Informe o e-mail.";
  if (!password) fieldErrors.password = "Informe a senha.";
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: "Preencha os campos obrigatórios.", fieldErrors };
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (adminEmail && email !== adminEmail) {
    return { ok: false, error: "Este e-mail não está autorizado a acessar o painel." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const message =
      error.message === "Invalid login credentials"
        ? "E-mail ou senha inválidos."
        : error.message || "Não foi possível entrar.";
    return { ok: false, error: message };
  }

  revalidatePath("/", "layout");
  redirect(next.startsWith("/") ? next : "/dashboard");
}
