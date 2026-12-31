import { listPlates } from "@/lib/db";
import { ImpressaoClient } from "./impressao-client";

export const metadata = { title: "Impressão" };


export default async function ImpressaoPage() {
  let plates: Awaited<ReturnType<typeof listPlates>> = [];
  let error: string | null = null;
  try {
    plates = await listPlates();
  } catch (e) {
    error = e instanceof Error ? e.message : "Erro ao carregar placas.";
  }
  return <ImpressaoClient plates={plates} loadError={error} />;
}
