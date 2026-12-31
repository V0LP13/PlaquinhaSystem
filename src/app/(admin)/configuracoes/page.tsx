import { getAuthUser, isSupabaseConfigured } from "@/lib/auth";
import { getSupabaseEnvStatus } from "@/lib/supabase/admin";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card";
import { Alert } from "@/components/alert";
import { getAppUrl } from "@/lib/utils";
import { CopyButton } from "@/components/copy-button";
import { CheckCircle2, XCircle } from "lucide-react";

export const metadata = { title: "Configurações" };


export default async function ConfiguraçõesPage() {
  const user = await getAuthUser();
  const env = getSupabaseEnvStatus();
  const appUrl = getAppUrl();
  const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || "";
  const adminEmail = process.env.ADMIN_EMAIL?.trim() || "";

  const checks = [
    { label: "NEXT_PUBLIC_SUPABASE_URL", ok: env.url, hint: "URL do projeto Supabase" },
    { label: "NEXT_PUBLIC_SUPABASE_ANON_KEY", ok: env.anon, hint: "Chave anon/public" },
    { label: "SUPABASE_SERVICE_ROLE_KEY", ok: env.service, hint: "Chave service role (somente servidor)" },
    { label: "NEXT_PUBLIC_APP_URL", ok: env.appUrl, hint: "URL pública da aplicação (para QR/links)" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="System"
        title="Configurações"
        description="Informações do ambiente e configurações operacionais."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ambiente</CardTitle>
            <CardDescription>Status das variáveis de ambiente necessárias.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {checks.map((c) => (
                <div key={c.label} className="flex items-start justify-between gap-4 rounded-lg border border-[#2A2E36] bg-[#111318] px-3.5 py-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#EAEAEC] font-mono">{c.label}</p>
                    <p className="text-[12px] text-[#7E848F]">{c.hint}</p>
              {/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(appUrl) ? (
                <Alert kind="warning" title="Localhost n?o abre no celular">
                  O QR aponta para <span className="font-mono">{appUrl}</span>. O celular n?o acessa o localhost do seu PC.
                  Para testar no celular: conecte PC e celular no mesmo Wi-Fi, rode <span className="font-mono">npm run dev -- --hostname 0.0.0.0</span>,
                  defina <span className="font-mono">NEXT_PUBLIC_APP_URL=http://SEU-IP-LOCAL:3000</span> no <span className="font-mono">.env.local</span> e reinicie o servidor.
                  Em produ??o, use seu dom?nio p?blico (https).
                </Alert>
              ) : null}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {c.ok ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-[#36C98F]" />
                        <span className="text-[12px] font-medium text-[#7EDDB8]">OK</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-[#F36A6A]" />
                        <span className="text-[12px] font-medium text-[#F29A9A]">Faltando</span>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {!env.url || !env.anon || !env.service ? (
              <Alert kind="warning" title="Ação necessária">
                Configure as variáveis no arquivo <span className="font-mono">.env.local</span> (local) ou nas variáveis do projeto na Vercel (produção). Veja o <span className="font-mono">.env.example</span>.
              </Alert>
            ) : (
              <Alert kind="success">Variáveis principais configuradas.</Alert>
            )}

            {!isSupabaseConfigured() ? (
              <Alert kind="info">
                Sem as variáveis do Supabase, o painel não consegue carregar dados.
              </Alert>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Aplicação</CardTitle>
            <CardDescription>Configurações que afetam os links gerados.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#7E848F]">URL base da aplicação</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 min-w-0 truncate rounded-lg bg-[#0B0D10] border border-[#2A2E36] px-3 py-2 text-[12px] font-mono text-[#C9CDD5]">
                  {appUrl}
                </code>
                <CopyButton value={appUrl} size="icon" variant="outline" label="Copiar URL" />
              </div>
              <p className="text-[12px] text-[#7E848F]">
                Essa URL é usada para montar os links permanentes do QR Code/NFC. Em produção, defina <span className="font-mono">NEXT_PUBLIC_APP_URL</span> com seu domínio.
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#7E848F]">Administrador logado</p>
              <p className="text-[13px] text-[#D7DBE2]">{user?.email || "—"}</p>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#7E848F]">Restrição por e-mail (ADMIN_EMAIL)</p>
              <p className="text-[13px] text-[#D7DBE2]">
                {adminEmail ? <span className="font-mono text-xs">{adminEmail}</span> : <span className="text-[#7E848F]">Não configurada (qualquer usuário autenticado pode acessar)</span>}
              </p>
            </div>

            <div className="rounded-xl bg-[#0F1115] border border-[#23272E] p-4 text-[12px] text-[#A1A7B2] space-y-2">
              <p className="font-medium text-[#EAEAEC]">Checklist de produção</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>Defina <span className="font-mono">NEXT_PUBLIC_APP_URL</span> com o domínio final.</li>
                <li>Configure o domínio na Vercel antes de imprimir placas definitivas.</li>
                <li>Crie o usuário admin no Supabase Auth.</li>
                <li>Execute o <span className="font-mono text-[#D7DBE2]">supabase/schema.sql</span> no SQL Editor.</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Operação</CardTitle>
            <CardDescription>Referência rápida do funcionamento do sistema.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#23272E] bg-[#0F1115] p-4">
              <p className="text-[14px] font-medium text-[#FAFAFA]">Rotas públicas (sem login)</p>
              <ul className="mt-3 space-y-2.5 text-[13px] text-[#AEB4BE]">
                <li className="flex items-start gap-2">
                  <span className="font-mono text-[11px] bg-[#181B20] border border-[#2A2E36] px-1.5 py-0.5 rounded mt-0.5 text-[#EAEAEC]">/r/[code]</span>
                  <span>Redirecionamento do <strong>QR Code</strong>. Registra acesso como QR.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono text-[11px] bg-[#181B20] border border-[#2A2E36] px-1.5 py-0.5 rounded mt-0.5 text-[#EAEAEC]">/n/[code]</span>
                  <span>Redirecionamento do <strong>NFC</strong>. Registra acesso como NFC.</span>
                </li>
              </ul>
            </div>
            <div className="rounded-xl border border-[#23272E] bg-[#0F1115] p-4">
              <p className="text-[14px] font-medium text-[#FAFAFA]">Regras importantes</p>
              <ul className="mt-3 space-y-2 text-[13px] text-[#AEB4BE] list-disc pl-4 marker:text-[#666B76]">
                <li>O QR/NFC aponta para o link permanente da placa, nunca direto para o Google.</li>
                <li>Trocar o destino no painel não exige reimprimir o QR.</li>
                <li>Placa desativada não redireciona.</li>
                <li>Identificadores são únicos e permanentes.</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
