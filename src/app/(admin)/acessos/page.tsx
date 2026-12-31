import { listAccessLogs } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/card";
import { Alert } from "@/components/alert";
import { formatDateBR, accessTypeLabel } from "@/lib/utils";
import { Activity } from "lucide-react";

export const metadata = { title: "Acessos" };

export default async function AcessosPage() {
  let logs: Awaited<ReturnType<typeof listAccessLogs>> = [];
  let error: string | null = null;
  try {
    logs = await listAccessLogs(150);
  } catch (e) {
    error = e instanceof Error ? e.message : "Erro ao carregar acessos.";
  }

  const total = logs.length;
  const qr = logs.filter((l) => l.access_type === "qr").length;
  const nfc = logs.filter((l) => l.access_type === "nfc").length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Analytics"
        title="Acessos"
        description="Histórico recente de leituras por QR Code e NFC."
        actions={
          <div className="flex items-center gap-2 text-[12px] text-[#7E848F]">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#2A2E36] bg-[#111318] px-3 py-1.5">
              <span className="text-[#FAFAFA] font-medium tabular-nums">{total}</span> registros
            </span>
            <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#2A2E36] bg-[#111318] px-3 py-1.5">
              <span className="text-[#D7DBE2] font-medium tabular-nums">{qr}</span> QR
            </span>
            <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#2A2E36] bg-[#111318] px-3 py-1.5">
              <span className="text-[#D7DBE2] font-medium tabular-nums">{nfc}</span> NFC
            </span>
          </div>
        }
      />

      {error ? <Alert kind="error" title="Não foi possível carregar os acessos">{error}</Alert> : null}

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div>
            <CardTitle>Registros de acesso</CardTitle>
            <CardDescription>Últimos acessos capturados pelos redirecionamentos públicos.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {logs.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#1A1D23] border border-[#2A2E36] text-[#666B76]">
                <Activity className="h-4 w-4" />
              </div>
              <p className="text-[14px] font-medium text-[#EAEAEC]">Nenhum acesso registrado</p>
              <p className="mt-1 text-[13px] text-[#7E848F]">Os acessos aparecerão aqui quando os links das placas forem usados.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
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
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td>
                        <span className="inline-flex items-center rounded-md border border-[#2A2E36] bg-[#111318] px-2 py-1 font-mono text-[11px] text-[#EAEAEC]">
                          {log.plate?.code ?? "—"}
                        </span>
                      </td>
                      <td className="text-[#C9CDD5]">{log.plate?.establishment_name || <span className="text-[#666B76]">Sem nome</span>}</td>
                      <td>
                        <span className="inline-flex items-center rounded-full border border-[#2A2E36] bg-[#16191E] px-2.5 py-1 text-[11px] font-medium text-[#B8BDC6]">
                          {accessTypeLabel(log.access_type)}
                        </span>
                      </td>
                      <td className="text-[#8F949D] whitespace-nowrap tabular-nums">{formatDateBR(log.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
