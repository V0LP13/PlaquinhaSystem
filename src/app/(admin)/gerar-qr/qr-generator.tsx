"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Plate } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card";
import { Button } from "@/components/button";
import { Alert } from "@/components/alert";
import { Label, Select } from "@/components/input";
import { CopyButton } from "@/components/copy-button";
import { StatusBadge } from "@/components/status-badge";
import { plateRedirectUrl, plateNfcUrl } from "@/lib/utils";
import { generateQrPngDataUrl, generateQrSvg, downloadDataUrl, downloadSvg } from "@/lib/qr";
import { Download, QrCode, RefreshCw, ExternalLink } from "lucide-react";

export function QrGenerator({
  plates,
  initialCode,
  loadError,
}: {
  plates: Plate[];
  initialCode?: string;
  loadError?: string | null;
}) {
  const initial = useMemo(() => {
    if (initialCode) {
      const found = plates.find((p) => p.code.toLowerCase() === initialCode.toLowerCase());
      if (found) return found.id;
    }
    return plates[0]?.id ?? "";
  }, [plates, initialCode]);

  const [selectedId, setSelectedId] = useState(initial);
  const [size, setSize] = useState(1024);
  const [svg, setSvg] = useState<string>("");
  const [pngDataUrl, setPngDataUrl] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = plates.find((p) => p.id === selectedId) ?? null;
  const qrUrl = selected ? plateRedirectUrl(selected.code) : "";
  const nfcUrl = selected ? plateNfcUrl(selected.code) : "";

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!selected) {
        setSvg("");
        setPngDataUrl("");
        return;
      }
      setBusy(true);
      setError(null);
      try {
        const [svgOut, pngOut] = await Promise.all([
          generateQrSvg(qrUrl, Math.min(size, 1024)),
          generateQrPngDataUrl(qrUrl, size),
        ]);
        if (cancelled) return;
        setSvg(svgOut);
        setPngDataUrl(pngOut);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Falha ao gerar o QR Code.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [selected, qrUrl, size]);

  function handleDownloadPng() {
    if (!pngDataUrl || !selected) return;
    downloadDataUrl(pngDataUrl, `${selected.code}-qr.png`);
  }

  function handleDownloadSvg() {
    if (!svg || !selected) return;
    downloadSvg(svg, `${selected.code}-qr.svg`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tools"
        title="Gerar QR Code"
        description="Selecione uma placa e baixe o QR Code no formato ideal para impressão."
      />

      {loadError ? <Alert kind="error" title="Erro ao carregar placas">{loadError}</Alert> : null}
      {error ? <Alert kind="error" title="Erro ao gerar QR Code">{error}</Alert> : null}

      {plates.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#1A1D23] border border-[#2A2E36] text-[#666B76]">
              <QrCode className="h-6 w-6" />
            </div>
            <p className="text-[14px] font-medium text-[#EAEAEC]">Nenhuma placa cadastrada</p>
            <p className="mt-1 text-[13px] text-[#9296A1]">Cadastre uma placa primeiro para gerar o QR Code.</p>
            <div className="mt-4">
              <Link href="/placas" className="inline-flex">
                <Button>Ir para Placas</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
          <Card>
            <CardHeader>
              <CardTitle>Configuração</CardTitle>
              <CardDescription>O QR aponta para o link permanente da placa (não para o Google).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="plate">Placa</Label>
                <Select id="plate" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
                  {plates.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} {p.establishment_name ? `- ${p.establishment_name}` : ""}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="size">Tamanho do PNG</Label>
                <Select id="size" value={String(size)} onChange={(e) => setSize(Number(e.target.value))}>
                  <option value="512">512 px (rápido)</option>
                  <option value="1024">1024 px (recomendado)</option>
                  <option value="2048">2048 px (alta qualidade)</option>
                </Select>
              </div>

              {selected ? (
                <div className="rounded-xl border border-[#23272E] bg-[#0F1115] p-4 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[12px] text-[#7E848F]">Placa selecionada</p>
                      <p className="font-mono text-[13px] font-semibold text-[#FAFAFA] tracking-wide">{selected.code}</p>
                    </div>
                    <StatusBadge status={selected.status} />
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-[#7E848F] uppercase tracking-[0.08em]">Link permanente (QR)</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 min-w-0 truncate rounded-lg bg-[#0B0D10] border border-[#2A2E36] px-3 py-2 text-[12px] font-mono text-[#C9CDD5]">
                        {qrUrl}
                      </code>
                      <CopyButton value={qrUrl} size="icon" variant="outline" label="Copiar" />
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

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-[#7E848F] uppercase tracking-[0.08em]">Link NFC (mesmo destino)</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 min-w-0 truncate rounded-lg bg-[#0B0D10] border border-[#2A2E36] px-3 py-2 text-[12px] font-mono text-[#C9CDD5]">
                        {nfcUrl}
                      </code>
                      <CopyButton value={nfcUrl} size="icon" variant="outline" label="Copiar" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-[#7E848F] uppercase tracking-[0.08em]">Destino atual</p>
                    {selected.destination_url ? (
                      <p className="text-[12px] text-[#C9CDD5] break-all">{selected.destination_url}</p>
                    ) : (
                      <p className="text-[12px] text-[#F5C97A]">Nenhum destino configurado. O QR vai abrir uma página de aviso até você configurar.</p>
                    )}
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-2 pt-1">
                <Button onClick={handleDownloadPng} disabled={!pngDataUrl || busy}>
                  <Download className="h-4 w-4" />
                  Baixar PNG
                </Button>
                <Button variant="outline" onClick={handleDownloadSvg} disabled={!svg || busy}>
                  <Download className="h-4 w-4" />
                  Baixar SVG
                </Button>
              </div>

              <p className="text-[12px] text-[#7E848F]">
                Dica: para impressão gráfica, prefira <span className="font-medium text-[#D7DBE2]">SVG</span>. Para uso rápido, use <span className="font-medium text-[#D7DBE2]">PNG</span>.
              </p>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader className="flex-row items-center justify-between gap-4 space-y-0">
              <div>
                <CardTitle>Prévia</CardTitle>
                <CardDescription>Visual do QR Code que será impresso.</CardDescription>
              </div>
              {busy ? (
                <div className="inline-flex items-center gap-2 text-[12px] text-[#7E848F]">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  Gerando...
                </div>
              ) : null}
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center gap-5 py-6">
                <div className="rounded-2xl border border-[#D8DADF] bg-[#FFFFFF] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.25)]">
                  {pngDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={pngDataUrl}
                      alt={selected ? `QR Code da placa ${selected.code}` : "QR Code"}
                      className="h-auto w-[280px] sm:w-[340px] md:w-[380px]"
                      width={380}
                      height={380}
                    />
                  ) : (
                    <div className="h-[280px] w-[280px] sm:h-[340px] sm:w-[340px] md:h-[380px] md:w-[380px] rounded-xl skeleton" />
                  )}
                </div>

                {selected ? (
                  <div className="text-center space-y-1">
                    <p className="font-mono text-base font-semibold text-[#FAFAFA] tracking-wide">{selected.code}</p>
                    <p className="text-[13px] text-[#9296A1]">
                      {selected.establishment_name || "Sem estabelecimento vinculado"}
                    </p>
                    <p className="text-[12px] text-[#7E848F] break-all max-w-[520px] font-mono">{qrUrl}</p>
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
