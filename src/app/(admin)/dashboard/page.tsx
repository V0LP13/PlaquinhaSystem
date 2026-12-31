import { getDashboardStats } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/card";
import { Alert } from "@/components/alert";
import { formatDateBR, accessTypeLabel } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import {
  CreditCard,
  Link2,
  BadgeCheck,
  Ban,
  MousePointerClick,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  let stats: Awaited<ReturnType<typeof getDashboardStats>> | null = null;
  let error: string | null = null;
  if (!isSupabaseConfigured()) {
    error = "Supabase n?o configurado. Defina as vari?veis de ambiente para carregar os dados.";
  } else {
    try {
      stats = await getDashboardStats();
    } catch (e) {
      error = e instanceof Error ? e.message : "Erro ao carregar o dashboard.";
    }
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="Vis?o geral das suas placas, v?nculos e acessos em tempo real."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/placas"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#2E323A] bg-transparent px-4 text-[13px] font-medium text-[#D7DADF] hover:bg-[#1A1D23] hover:text-[#FAFAFA] hover:border-[#3A3F4A] transition-all duration-200"
            >
              Gerenciar placas
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        }
      />

      {error ? (
        <Alert kind="error" title="N?o foi poss?vel carregar os dados">
          {error}
          <div className="mt-2 text-[#F2CACA]/90">
            Verifique se o Supabase est? configurado e se o schema foi executado.
          </div>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 animate-fade-in">
        <StatCard title="Total de placas" value={stats?.total ?? "?"} icon={CreditCard} hint="Base cadastrada" />
        <StatCard title="Dispon?veis" value={stats?.available ?? "?"} icon={BadgeCheck} tone="success" hint="Prontas para uso" />
        <StatCard title="Vinculadas" value={stats?.linked ?? "?"} icon={Link2} tone="accent" hint="Com destino ativo" />
        <StatCard title="Desativadas" value={stats?.disabled ?? "?"} icon={Ban} tone="muted" hint="Fora de opera??o" />
        <StatCard title="Total de acessos" value={stats?.totalAccesses ?? "?"} icon={MousePointerClick} hint="QR + NFC" />
        <StatCard title="Acessos hoje" value={stats?.accessesToday ?? "?"} icon={CalendarDays} tone="warning" hint="?ltimas 24h" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 min-w-0 animate-fade-in">
          <Card className="min-w-0 overflow-hidden">
            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
              <div>
                <CardTitle>?ltimos acessos</CardTitle>
                <CardDescription>Registros mais recentes de QR Code / NFC.</CardDescription>
              </div>
              <span className="inline-flex items-center rounded-full border border-[#2A2E36] bg-[#111318] px-2.5 py-1 text-[11px] text-[#9296A1]">
                {(stats?.recentAccesses.length ?? 0)} recentes
              </span>
            </CardHeader>
            <CardContent className="p-0 min-w-0">
              {!stats || stats.recentAccesses.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#1A1D23] border border-[#2A2E36] text-[#666B76]">
                    <MousePointerClick className="h-4 w-4" />
                  </div>
                  <p className="text-[14px] font-medium text-[#EAEAEC]">Nenhum acesso registrado ainda</p>
                  <p className="mt-1 text-[13px] text-[#7E848F]">
                    Quando algu?m escanear uma placa, os acessos aparecer?o aqui.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto min-w-0">
                  <table className="table-base">
                    <thead>
                      <tr>
                        <th>Placa</th>
                        <th>Estabelecimento</th>
                        <th>Origem</th>
                        <th>Data/hora</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentAccesses.map((log) => (
                        <tr key={log.id}>
                          <td>
                            <span className="inline-flex items-center rounded-md border border-[#2A2E36] bg-[#111318] px-2 py-1 font-mono text-[11px] text-[#EAEAEC]">
                              {log.plate?.code ?? "?"}
                            </span>
                          </td>
                          <td className="text-[#C9CDD5]">
                            {log.plate?.establishment_name || <span className="text-[#666B76]">Sem nome</span>}
                          </td>
                          <td>
                            <span className="inline-flex items-center rounded-full border border-[#2A2E36] bg-[#16191E] px-2.5 py-1 text-[11px] font-medium text-[#B8BDC6]">
                              {accessTypeLabel(log.access_type)}
                            </span>
                          </td>
                          <td className="text-[#8F949D] whitespace-nowrap tabular-nums">
                            {formatDateBR(log.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 animate-fade-in">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Fluxo operacional</CardTitle>
              <CardDescription>Do cadastro ao uso no ponto f?sico.</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4">
                <Step n={1} title="Cadastre a placa" desc="Crie um identificador ?nico (ex.: NFC-0001)." />
                <Step n={2} title="Configure o destino" desc="Cole o link de avalia??o do Google." />
                <Step n={3} title="Gere e imprima" desc="Baixe o QR (PNG/SVG) ou o PDF para impress?o." />
                <Step n={4} title="Cole e ative" desc="A placa aponta para o link permanente do sistema." />
                <Step n={5} title="Troque quando quiser" desc="Mude o destino sem reimprimir o QR/NFC." />
              </ol>
              <div className="mt-6 rounded-xl border border-[#2A2E36] bg-[#111318] p-3.5">
                <p className="text-[12px] font-medium text-[#EAEAEC] mb-1.5">Dica de rastreamento</p>
                <p className="text-[12px] leading-relaxed text-[#8F949D]">
                  Use <span className="font-mono text-[#D7DBE2]">/r/CODIGO</span> no QR e{" "}
                  <span className="font-mono text-[#D7DBE2]">/n/CODIGO</span> no NFC para separar as m?tricas.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {stats ? (
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#7E848F] animate-fade-in">
          <span className="mr-1">Status:</span>
          <StatusBadge status="available" />
          <StatusBadge status="linked" />
          <StatusBadge status="disabled" />
        </div>
      ) : null}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  hint,
  tone = "default",
}: {
  title: string;
  value: number | string;
  icon: React.ComponentType<{ className?: string }>;
  hint?: string;
  tone?: "default" | "accent" | "success" | "muted" | "warning";
}) {
  const toneMap: Record<string, { icon: string; ring: string; glow: string; value: string }> = {
    default: { icon: "text-[#D7DBE2]", ring: "border-[#2E323A] bg-[#181B20]", glow: "", value: "text-[#FAFAFA]" },
    accent: {
      icon: "text-[#FF8A1E]",
      ring: "border-[rgba(244,119,0,0.22)] bg-[rgba(244,119,0,0.08)]",
      glow: "shadow-[0_0_0_1px_rgba(244,119,0,0.04)]",
      value: "text-[#FAFAFA]",
    },
    success: {
      icon: "text-[#36C98F]",
      ring: "border-[rgba(54,201,143,0.20)] bg-[rgba(54,201,143,0.08)]",
      glow: "",
      value: "text-[#FAFAFA]",
    },
    muted: { icon: "text-[#9AA0AA]", ring: "border-[#2A2E36] bg-[#181B20]", glow: "", value: "text-[#FAFAFA]" },
    warning: {
      icon: "text-[#F5B452]",
      ring: "border-[rgba(245,180,82,0.20)] bg-[rgba(245,180,82,0.08)]",
      glow: "",
      value: "text-[#FAFAFA]",
    },
  };
  const t = toneMap[tone];

  return (
    <div
      className={
        "group rounded-[14px] border border-[#272A31] bg-[linear-gradient(180deg,rgba(255,255,255,0.02)_0%,rgba(255,255,255,0)_100%),#14161B] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.18)] transition-all duration-200 hover:-translate-y-[2px] hover:border-[#3A3F4A] hover:bg-[#16191E] " +
        t.glow
      }
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-[#9296A1]">{title}</p>
          <p className={"mt-3 text-[34px] leading-none font-semibold tracking-[-0.03em] tabular-nums " + t.value}>
            {value}
          </p>
          {hint ? <p className="mt-2 text-[12px] text-[#6E737D]">{hint}</p> : null}
        </div>
        <div className={"flex h-10 w-10 items-center justify-center rounded-xl border " + t.ring}>
          <Icon className={"h-[18px] w-[18px] " + t.icon} />
        </div>
      </div>
    </div>
  );
}

function Step({ n, title, desc }: { n: number; title: string; desc: string }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[rgba(244,119,0,0.10)] text-[#FF8A1E] text-[11px] font-semibold ring-1 ring-inset ring-[rgba(244,119,0,0.20)]">
        {n}
      </span>
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-[#EAEAEC]">{title}</p>
        <p className="mt-0.5 text-[12px] leading-relaxed text-[#7E848F]">{desc}</p>
      </div>
    </li>
  );
}
