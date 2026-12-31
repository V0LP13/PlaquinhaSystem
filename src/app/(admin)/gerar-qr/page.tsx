import { listPlates } from "@/lib/db";
import { QrGenerator } from "./qr-generator";

export const metadata = { title: "Gerar QR Code" };

export default async function GerarQrPage({
  searchParams,
}: PageProps<"/gerar-qr">) {
  const sp = await searchParams;
  const code = typeof sp.code === "string" ? sp.code : undefined;

  let plates: Awaited<ReturnType<typeof listPlates>> = [];
  let error: string | null = null;
  try {
    plates = await listPlates();
  } catch (e) {
    error = e instanceof Error ? e.message : "Erro ao carregar placas.";
  }

  return <QrGenerator plates={plates} initialCode={code} loadError={error} />;
}
