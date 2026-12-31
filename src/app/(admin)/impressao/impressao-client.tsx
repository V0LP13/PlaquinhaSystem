"use client";

import { useMemo, useState } from "react";
import type { Plate } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card";
import { Button } from "@/components/button";
import { Alert } from "@/components/alert";
import { Input, Select } from "@/components/input";
import { StatusBadge } from "@/components/status-badge";
import { generatePlatesPdf, downloadPdfBytes } from "@/lib/print-pdf";
import { FileDown, Search, CheckSquare, Square, Loader2 } from "lucide-react";

type StatusFilter = "all" | "available" | "linked" | "disabled";

export function ImpressaoClient({ plates, loadError }: { plates: Plate[]; loadError?: string | null }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return plates.filter((p) => {
      if (status !== "all" && p.status !== status) return false;
      if (!q) return true;
      return [p.code, p.establishment_name, p.category].join(" ").toLowerCase().includes(q);
    });
  }, [plates, query, status]);

  const selectedPlates = useMemo(() => plates.filter((p) => selected[p.id]), [plates, selected]);
  const selectedCount = selectedPlates.length;
  const allFilteredSelected = filtered.length > 0 && filtered.every((p) => selected[p.id]);

  function toggleOne(id: string) {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function toggleAllFiltered() {
    setSelected((prev) => {
      const next = { ...prev };
      const target = !allFilteredSelected;
      for (const p of filtered) next[p.id] = target;
      return next;
    });
  }

  function clearSelection() {
    setSelected({});
  }

  function selectFirstN(n: number) {
    setSelected((prev) => {
      const next = { ...prev };
      for (const p of filtered.slice(0, n)) next[p.id] = true;
      return next;
    });
  }

  async function handleGenerate() {
    setError(null);
    setSuccess(null);
    if (selectedPlates.length === 0) {
      setError("Selecione ao menos uma placa para gerar o PDF.");
      return;
    }
    setBusy(true);
    try {
      const bytes = await generatePlatesPdf({
        plates: selectedPlates.map((p) => ({
          id: p.id,
          code: p.code,
          establishment_name: p.establishment_name,
        })),
        showUrl: true,
      });
      const name = selectedPlates.length === 1
        ? `placa-${selectedPlates[0].code}.pdf`
        : `placas-${selectedPlates.length}-unidades.pdf`;
      downloadPdfBytes(bytes, name);
      setSuccess(`PDF gerado com ${selectedPlates.length} placa(s).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao gerar o PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tools"
        title="Impressão"
        description="Monte uma cartela em PDF com 5 placas por página (A4), pronta para imprimir."
        actions={
          <div className="text-[12px] text-[#7E848F]">
            <span className="font-medium text-[#EAEAEC] tabular-nums">{selectedCount}</span> selecionada(s)
          </div>
        }
      />

      {loadError ? <Alert kind="error" title="Erro ao carregar placas">{loadError}</Alert> : null}
      {error ? <Alert kind="error">{error}</Alert> : null}
      {success ? <Alert kind="success">{success}</Alert> : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="overflow-hidden">
          <CardHeader className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Selecionar placas</CardTitle>
                <CardDescription>Marque quais placas entrarão no PDF.</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={toggleAllFiltered}>
                  {allFilteredSelected ? <Square className="h-4 w-4" /> : <CheckSquare className="h-4 w-4" />}
                  {allFilteredSelected ? "Desmarcar filtradas" : "Selecionar filtradas"}
                </Button>
                <Button variant="ghost" size="sm" onClick={clearSelection}>Limpar</Button>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666B76]" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por código, nome..."
                  className="pl-9 bg-[#0F1115]"
                />
              </div>
              <Select value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} className="w-full sm:w-[180px]">
                <option value="all">Todos os status</option>
                <option value="available">Disponíveis</option>
                <option value="linked">Vinculadas</option>
                <option value="disabled">Desativadas</option>
              </Select>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="text-[12px] text-[#7E848F] self-center mr-1">Atalhos:</span>
              {[5, 10, 20].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => selectFirstN(n)}
                  className="rounded-md border border-[#2B2F37] bg-[#14161B] px-2.5 py-1 text-[12px] text-[#C9CDD5] hover:bg-[#1A1D23] hover:text-[#FAFAFA] transition-colors"
                >
                  Selecionar {n}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {filtered.length === 0 ? (
              <div className="px-6 py-12 text-center text-[12px] text-[#7E848F]">
                Nenhuma placa encontrada.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table-base">
                  <thead>
                    <tr className="">
                      <th className="w-12">Sel.</th>
                      <th className="px-4 py-3 font-medium">Código</th>
                      <th>Estabelecimento</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody className="">
                    {filtered.map((p) => {
                      const checked = !!selected[p.id];
                      return (
                        <tr
                          key={p.id}
                          className={`${checked ? "bg-[rgba(244,119,0,0.06)]" : ""}`}
                          onClick={() => toggleOne(p.id)}
                        >
                          <td>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleOne(p.id)}
                              onClick={(e) => e.stopPropagation()}
                              className="h-4 w-4 rounded border-[#3A3F4A] bg-[#0F1115] text-[#F47700] accent-[#F47700] focus:ring-[rgba(244,119,0,0.35)]"
                              aria-label={`Selecionar ${p.code}`}
                            />
                          </td>
                          <td className="font-mono text-[12px] font-semibold text-[#EAEAEC]">{p.code}</td>
                          <td className="text-[#C9CDD5]">
                            {p.establishment_name || <span className="text-[#666B76]">Sem nome</span>}
                          </td>
                          <td><StatusBadge status={p.status} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Gerar PDF</CardTitle>
              <CardDescription>Formato A4, 5 placas por página, com QR Code e identificação.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl bg-[#0F1115] border border-[#23272E] p-4 space-y-3 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#8F949D]">Placas selecionadas</span>
                  <span className="font-semibold text-[#FAFAFA] tabular-nums">{selectedCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#8F949D]">Páginas (aprox.)</span>
                  <span className="font-semibold text-[#FAFAFA] tabular-nums">{Math.max(1, Math.ceil(selectedCount / 5))}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#8F949D]">Layout</span>
                  <span className="font-medium text-[#D7DBE2]">5 por página</span>
                </div>
              </div>

              <Button onClick={handleGenerate} disabled={busy || selectedCount === 0} className="w-full">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
                {busy ? "Gerando PDF..." : "Baixar PDF para impressão"}
              </Button>

              <p className="text-[12px] text-[#7E848F]">
                O PDF é gerado no seu navegador. Cada QR aponta para o link permanente da placa (<span className="font-mono">/r/CODIGO</span>).
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>O que vai no impresso</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-[#8F949D]">
                <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#F47700] shrink-0" />QR Code do link permanente</li>
                <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#F47700] shrink-0" />Número visual (01 a 05 por cartela)</li>
                <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#F47700] shrink-0" />Identificador interno da placa (NFC-xxxx)</li>
                <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#F47700] shrink-0" />Marca de corte e margens A4</li>
              </ul>
              <div className="mt-4 rounded-xl bg-[rgba(245,180,82,0.08)] border border-[rgba(245,180,82,0.20)] p-3 text-[12px] text-[#F3D7A2]">
                O número visual reinicia em cada cartela, mas o <span className="font-medium">código interno</span> permanece único.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
