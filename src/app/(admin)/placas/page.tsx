import { listPlates } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { Alert } from "@/components/alert";
import { NewPlateForms } from "./new-plate-forms";
import { PlatesTable } from "./plates-table";
import { suggestPad, getNextSequence, formatPlateCode } from "@/lib/plate-code";

export const metadata = { title: "Placas" };

export default async function PlacasPage() {
  let plates: Awaited<ReturnType<typeof listPlates>> = [];
  let error: string | null = null;
  try {
    plates = await listPlates();
  } catch (e) {
    error = e instanceof Error ? e.message : "Erro ao carregar placas.";
  }

  const codes = plates.map((p) => p.code);
  const prefix = "NFC";
  const pad = suggestPad(codes, prefix);
  const nextSeq = getNextSequence(codes, prefix);
  const nextCodeSuggestion = formatPlateCode(prefix, nextSeq, Math.max(4, pad));

  const total = plates.length;
  const linked = plates.filter((p) => p.status === "linked").length;
  const available = plates.filter((p) => p.status === "available").length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Management"
        title="Placas NFC / QR"
        description="Cadastre, vincule e gerencie os destinos das suas placas físicas."
        actions={
          <div className="flex items-center gap-2 text-[12px] text-[#7E848F]">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#2A2E36] bg-[#111318] px-3 py-1.5">
              <span className="text-[#FAFAFA] font-medium tabular-nums">{total}</span> total
            </span>
            <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[rgba(54,201,143,0.18)] bg-[rgba(54,201,143,0.06)] px-3 py-1.5 text-[#7EDDB8]">
              <span className="font-medium tabular-nums">{available}</span> disponíveis
            </span>
            <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[rgba(244,119,0,0.18)] bg-[rgba(244,119,0,0.06)] px-3 py-1.5 text-[#FFB06A]">
              <span className="font-medium tabular-nums">{linked}</span> vinculadas
            </span>
          </div>
        }
      />

      {error ? (
        <Alert kind="error" title="Não foi possível carregar as placas">
          {error}
        </Alert>
      ) : null}

      <NewPlateForms nextCodeSuggestion={nextCodeSuggestion} />

      <PlatesTable plates={plates} />
    </div>
  );
}
