import { notFound } from "next/navigation";
import Link from "next/link";
import { getPlateById } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Alert } from "@/components/alert";
import { Button } from "@/components/button";
import { PlateEditForm } from "./plate-edit-form";
import { ArrowLeft, ExternalLink, QrCode } from "lucide-react";
import { plateRedirectUrl, plateNfcUrl } from "@/lib/utils";
import { CopyButton } from "@/components/copy-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card";
import { StatusBadge } from "@/components/status-badge";

export const metadata = { title: "Editar placa" };

export default async function EditPlatePage({
  params,
  searchParams,
}: PageProps<"/placas/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const saved = sp.saved === "1";

  const plate = await getPlateById(id);
  if (!plate) notFound();

  const qrUrl = plateRedirectUrl(plate.code);
  const nfcUrl = plateNfcUrl(plate.code);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-[13px] text-[#7E848F]">
        <Link href="/placas" className="inline-flex items-center gap-1.5 hover:text-[#FAFAFA] transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Voltar para placas
        </Link>
      </div>

      <PageHeader
        eyebrow="Management"
        title={`Placa ${plate.code}`}
        description="Configure o destino, status e dados do estabelecimento."
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={plate.status} />
            <Link href={`/gerar-qr?code=${encodeURIComponent(plate.code)}`}>
              <Button variant="outline">
                <QrCode className="h-4 w-4" />
                Ver QR Code
              </Button>
            </Link>
          </div>
        }
      />

      {saved ? <Alert kind="success">Placa cadastrada com sucesso. Agora você pode configurar o destino.</Alert> : null}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 min-w-0">
          <PlateEditForm plate={plate} />
        </div>

        <div className="space-y-6 min-w-0">
          <Card>
            <CardHeader>
              <CardTitle>Links permanentes</CardTitle>
              <CardDescription>Esses endereços não mudam. O destino é definido pela configuração da placa.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#7E848F]">QR Code (/r)</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 min-w-0 truncate rounded-lg bg-[#0F1115] border border-[#2A2E36] px-3 py-2 text-[12px] font-mono text-[#C9CDD5]">
                    {qrUrl}
                  </code>
                  <CopyButton value={qrUrl} size="icon" variant="outline" label="Copiar link QR" />
                  <a
                    href={qrUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2E323A] bg-transparent text-[#A1A6B0] hover:bg-[#1A1D23] hover:text-[#FAFAFA] transition-colors"
                    title="Abrir"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#7E848F]">NFC (/n)</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 min-w-0 truncate rounded-lg bg-[#0F1115] border border-[#2A2E36] px-3 py-2 text-[12px] font-mono text-[#C9CDD5]">
                    {nfcUrl}
                  </code>
                  <CopyButton value={nfcUrl} size="icon" variant="outline" label="Copiar link NFC" />
                  <a
                    href={nfcUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2E323A] bg-transparent text-[#A1A6B0] hover:bg-[#1A1D23] hover:text-[#FAFAFA] transition-colors"
                    title="Abrir"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <div className="rounded-xl bg-[rgba(245,180,82,0.08)] border border-[rgba(245,180,82,0.20)] p-3 text-[12px] text-[#F3D7A2] leading-relaxed">
                <p className="font-medium text-[#F8E2B8] mb-1">QR e NFC no mesmo destino</p>
                Ambos redirecionam para o mesmo link configurado. Use <span className="font-mono text-[#FBEBCB]">/r</span> no QR Code e{" "}
                <span className="font-mono text-[#FBEBCB]">/n</span> na gravação NFC para separar as estatísticas.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Destino atual</CardTitle>
              <CardDescription>Para onde o visitante será enviado.</CardDescription>
            </CardHeader>
            <CardContent>
              {plate.destination_url ? (
                <a
                  href={plate.destination_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] text-[#FFB06A] hover:text-[#FFC285] hover:underline underline-offset-2 break-all inline-flex items-start gap-2 transition-colors"
                >
                  <span className="break-all">{plate.destination_url}</span>
                  <ExternalLink className="h-4 w-4 shrink-0 mt-0.5" />
                </a>
              ) : (
                <p className="text-[13px] text-[#7E848F]">Nenhum destino configurado ainda.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
