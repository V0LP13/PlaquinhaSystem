"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction, type LoginState } from "./actions";
import { Input, Label, FieldError } from "@/components/input";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/alert";
import { QrCode, ArrowRight } from "lucide-react";

const initialState: LoginState = { ok: false };

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialState);
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const urlError = searchParams.get("error");

  return (
    <div className="min-h-screen bg-[#08090B] text-[#FAFAFA] flex items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-120px] h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(244,119,0,0.16),transparent_65%)] blur-2xl" />
        <div className="absolute bottom-[-120px] right-[-80px] h-[320px] w-[320px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.05),transparent_70%)] blur-2xl" />
      </div>

      <div className="w-full max-w-[440px] space-y-8 relative animate-fade-in">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#FF8A1E_0%,#F47700_100%)] text-white shadow-[0_0_0_1px_rgba(255,138,30,0.35),0_14px_30px_rgba(244,119,0,0.28)]">
            <QrCode className="h-7 w-7" />
          </div>
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7E848F]">Painel administrativo</p>
            <h1 className="text-[30px] font-semibold tracking-[-0.03em] text-[#FAFAFA]">
              Plaquinha<span className="text-[#F47700]">System</span>
            </h1>
            <p className="text-[14px] text-[#9296A1]">Acesse o painel para gerenciar suas placas.</p>
          </div>
        </div>

        {urlError === "unauthorized" ? (
          <Alert kind="error" title="Acesso não autorizado">
            Este usuário não tem permissão para acessar o painel.
          </Alert>
        ) : null}
        {urlError === "config" ? (
          <Alert kind="warning" title="Configuração necessária">
            Configure o Supabase antes de entrar no painel.
          </Alert>
        ) : null}

        {state.error ? <Alert kind="error">{state.error}</Alert> : null}

        <div className="rounded-[16px] border border-[#272A31] bg-[linear-gradient(180deg,rgba(255,255,255,0.025)_0%,rgba(255,255,255,0)_100%),#14161B] shadow-[0_1px_2px_rgba(0,0,0,0.22),0_20px_50px_rgba(0,0,0,0.25)]">
          <div className="px-6 py-5 border-b border-[#1F2329]">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[#FAFAFA]">Entrar</h2>
            <p className="mt-1 text-[13px] text-[#9296A1]">Use o e-mail e senha do administrador.</p>
          </div>
          <div className="px-6 py-5">
            <form action={formAction} className="space-y-4">
              <input type="hidden" name="next" value={next} />
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="seu@email.com"
                  required
                />
                <FieldError>{state.fieldErrors?.email}</FieldError>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  required
                />
                <FieldError>{state.fieldErrors?.password}</FieldError>
              </div>
              <SubmitButton className="w-full mt-2" pendingText="Entrando...">
                <span className="inline-flex items-center gap-2">
                  Entrar no painel
                  <ArrowRight className="h-4 w-4" />
                </span>
              </SubmitButton>
            </form>
          </div>
        </div>

        <p className="text-[12px] text-[#6F757F] text-center px-4 leading-relaxed">
          Dica: crie o usuário administrador em{" "}
          <span className="text-[#A8ADB6]">Supabase &gt; Authentication &gt; Users</span>.
        </p>
      </div>
    </div>
  );
}
