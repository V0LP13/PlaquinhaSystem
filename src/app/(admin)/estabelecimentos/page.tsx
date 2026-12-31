import Link from "next/link";
import { listEstablishmentSummaries } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/card";
import { Alert } from "@/components/alert";
import { Building2, ArrowUpRight } from "lucide-react";

export const metadata = { title: "Estabelecimentos" };

export default async function EstabelecimentosPage() {
  let items: Awaited<ReturnType<typeof listEstablishmentSummaries>> = [];
  let error: string | null = null;
  try {
    items = await listEstablishmentSummaries();
  } catch (e) {
    error = e instanceof Error ? e.message : "Erro ao carregar estabelecimentos.";
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Management"
        title="Estabelecimentos"
        description="Visão consolidada dos estabelecimentos vinculados às placas."
        actions={
          <div className="text-[12px] text-[#7E848F]">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#2A2E36] bg-[#111318] px-3 py-1.5">
              <span className="text-[#FAFAFA] font-medium tabular-nums">{items.length}</span> cadastrados
            </span>
          </div>
        }
      />

      {error ? <Alert kind="error" title="Não foi possível carregar os estabelecimentos">{error}</Alert> : null}

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Base vinculada</CardTitle>
          <CardDescription>Derivado automaticamente das placas cadastradas no sistema.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#1A1D23] border border-[#2A2E36] text-[#666B76]">
                <Building2 className="h-4 w-4" />
              </div>
              <p className="text-[14px] font-medium text-[#EAEAEC]">Nenhum estabelecimento vinculado</p>
              <p className="mt-1 text-[13px] text-[#7E848F]">Vincule um nome de estabelecimento em uma placa para vê-lo aqui.</p>
              <div className="mt-4">
                <Link href="/placas" className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#2E323A] bg-transparent px-4 text-[13px] font-medium text-[#D7DADF] hover:bg-[#1A1D23] hover:text-[#FAFAFA] transition-all">
                  Ir para placas <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Estabelecimento</th>
                    <th>Categoria</th>
                    <th>Placas</th>
                    <th>Vinculadas</th>
                    <th>Ativas</th>
                    <th>Exemplo</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.name.toLowerCase()}>
                      <td className="text-[#EAEAEC] font-medium">{item.name}</td>
                      <td className="text-[#A1A7B2]">{item.category || <span className="text-[#666B76]">—</span>}</td>
                      <td className="tabular-nums text-[#D7DBE2]">{item.platesCount}</td>
                      <td className="tabular-nums text-[#FFB06A]">{item.linkedCount}</td>
                      <td className="tabular-nums text-[#7EDDB8]">{item.activeCount}</td>
                      <td>
                        <span className="inline-flex items-center rounded-md border border-[#2A2E36] bg-[#111318] px-2 py-1 font-mono text-[11px] text-[#C9CDD5]">
                          {item.sampleCode}
                        </span>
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
  );
}
