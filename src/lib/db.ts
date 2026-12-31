import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  AccessLogWithPlate,
  ActionResult,
  DashboardStats,
  Plate,
  PlateInsert,
  PlateStatus,
  PlateUpdate,
} from "@/lib/types";
import { isValidHttpUrl, normalizeCode } from "@/lib/utils";
import { generatePlateCodes, isValidPlateCode, suggestPad } from "@/lib/plate-code";

const PLATE_SELECT = "id, code, establishment_name, category, destination_url, status, created_at, updated_at" as const;
const PLATE_PUBLIC_SELECT = "id, code, destination_url, status" as const;
const ACCESS_LOG_SELECT = "id, plate_id, access_type, created_at, plate:plates(code, establishment_name)" as const;

function rethrow(msg: string, error: unknown): never {
  const e = error as { message?: string; details?: string; hint?: string; code?: string };
  const detail = e?.details || e?.hint || e?.message || String(error);
  console.error("[db]", msg, error);
  throw new Error(`${msg} ${detail}`);
}

function normalizeAccessLogRows(rows: unknown[]): AccessLogWithPlate[] {
  return (rows as Array<{
    id: string;
    plate_id: string;
    access_type: "qr" | "nfc" | "unknown";
    created_at: string;
    plate: { code: string; establishment_name: string } | { code: string; establishment_name: string }[] | null;
  }>).map((r) => ({
    id: r.id,
    plate_id: r.plate_id,
    access_type: r.access_type,
    created_at: r.created_at,
    plate: Array.isArray(r.plate) ? (r.plate[0] ?? null) : r.plate,
  }));
}

export async function listPlates(): Promise<Plate[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("plates")
    .select(PLATE_SELECT)
    .order("created_at", { ascending: false });
  if (error) rethrow("Erro ao listar placas.", error);
  return (data ?? []) as Plate[];
}

export async function getPlateById(id: string): Promise<Plate | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("plates")
    .select(PLATE_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) rethrow("Erro ao buscar placa.", error);
  return (data as Plate | null) ?? null;
}

export async function getPlateByCode(code: string): Promise<Plate | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("plates")
    .select(PLATE_SELECT)
    .eq("code", normalizeCode(code))
    .maybeSingle();
  if (error) rethrow("Erro ao buscar placa pelo c?digo.", error);
  return (data as Plate | null) ?? null;
}

export async function getPlatesByIds(ids: string[]): Promise<Plate[]> {
  if (ids.length === 0) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("plates")
    .select(PLATE_SELECT)
    .in("id", ids);
  if (error) rethrow("Erro ao buscar placas selecionadas.", error);
  return (data ?? []) as Plate[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();

  const totalReq = supabase.from("plates").select("id", { count: "exact", head: true });
  const availableReq = supabase
    .from("plates")
    .select("id", { count: "exact", head: true })
    .eq("status", "available");
  const linkedReq = supabase
    .from("plates")
    .select("id", { count: "exact", head: true })
    .eq("status", "linked");
  const disabledReq = supabase
    .from("plates")
    .select("id", { count: "exact", head: true })
    .eq("status", "disabled");
  const accessesReq = supabase
    .from("access_logs")
    .select("id", { count: "exact", head: true });

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayReq = supabase
    .from("access_logs")
    .select("id", { count: "exact", head: true })
    .gte("created_at", startOfToday.toISOString());

  const recentReq = supabase
    .from("access_logs")
    .select(ACCESS_LOG_SELECT)
    .order("created_at", { ascending: false })
    .limit(8);

  const [total, available, linked, disabled, accesses, today, recent] = await Promise.all([
    totalReq,
    availableReq,
    linkedReq,
    disabledReq,
    accessesReq,
    todayReq,
    recentReq,
  ]);

  const firstError =
    total.error ||
    available.error ||
    linked.error ||
    disabled.error ||
    accesses.error ||
    today.error ||
    recent.error;
  if (firstError) rethrow("Erro ao carregar dashboard.", firstError);

  const recentAccesses = normalizeAccessLogRows((recent.data ?? []) as unknown[]);

  return {
    total: total.count ?? 0,
    available: available.count ?? 0,
    linked: linked.count ?? 0,
    disabled: disabled.count ?? 0,
    totalAccesses: accesses.count ?? 0,
    accessesToday: today.count ?? 0,
    recentAccesses,
  };
}

export function validatePlateInput(input: {
  code: string;
  destination_url: string;
  status?: string;
}) : { ok: true; code: string; destination_url: string } | { ok: false; fieldErrors: Record<string, string> } {
  const fieldErrors: Record<string, string> = {};
  const code = normalizeCode(input.code);
  const destination_url = input.destination_url.trim();

  if (!code) {
    fieldErrors.code = "Informe o identificador da placa.";
  } else if (!isValidPlateCode(code)) {
    fieldErrors.code = "Use letras/n?meros e h?fen (ex.: NFC-0001).";
  }

  if (destination_url && !isValidHttpUrl(destination_url)) {
    fieldErrors.destination_url = "Informe uma URL v?lida come?ando com http:// ou https://";
  }

  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
  return { ok: true, code, destination_url };
}

export async function createPlate(input: PlateInsert): Promise<ActionResult<Plate>> {
  const v = validatePlateInput({
    code: input.code,
    destination_url: input.destination_url ?? "",
  });
  if (!v.ok) return { ok: false, error: "Corrija os campos destacados.", fieldErrors: v.fieldErrors };

  const payload: PlateInsert = {
    code: v.code,
    establishment_name: (input.establishment_name ?? "").trim(),
    category: (input.category ?? "").trim(),
    destination_url: v.destination_url,
    status: input.status ?? (v.destination_url ? "linked" : "available"),
  };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("plates")
    .insert(payload)
    .select(PLATE_SELECT)
    .single();

  if (error) {
    if ((error as { code?: string }).code === "23505") {
      return { ok: false, error: "J? existe uma placa com esse identificador.", fieldErrors: { code: "Identificador j? cadastrado." } };
    }
    return { ok: false, error: (error as { message?: string }).message || "Erro ao criar placa." };
  }

  return { ok: true, data: data as Plate };
}

export async function updatePlate(id: string, input: PlateUpdate): Promise<ActionResult<Plate>> {
  const current = await getPlateById(id);
  if (!current) return { ok: false, error: "Placa n?o encontrada." };

  const nextCode = input.code !== undefined ? input.code : current.code;
  const nextDestination = input.destination_url !== undefined ? input.destination_url : current.destination_url;
  const v = validatePlateInput({ code: nextCode, destination_url: nextDestination });
  if (!v.ok) return { ok: false, error: "Corrija os campos destacados.", fieldErrors: v.fieldErrors };

  const payload: PlateUpdate = {
    ...(input.code !== undefined ? { code: v.code } : {}),
    ...(input.establishment_name !== undefined ? { establishment_name: input.establishment_name.trim() } : {}),
    ...(input.category !== undefined ? { category: input.category.trim() } : {}),
    ...(input.destination_url !== undefined ? { destination_url: v.destination_url } : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
  };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("plates")
    .update(payload)
    .eq("id", id)
    .select(PLATE_SELECT)
    .single();

  if (error) {
    if ((error as { code?: string }).code === "23505") {
      return { ok: false, error: "J? existe uma placa com esse identificador.", fieldErrors: { code: "Identificador j? cadastrado." } };
    }
    return { ok: false, error: (error as { message?: string }).message || "Erro ao atualizar placa." };
  }

  return { ok: true, data: data as Plate };
}

export async function deletePlate(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("plates").delete().eq("id", id);
  if (error) return { ok: false, error: (error as { message?: string }).message || "Erro ao excluir placa." };
  return { ok: true };
}

export async function setPlateStatus(id: string, status: PlateStatus): Promise<ActionResult<Plate>> {
  return updatePlate(id, { status });
}

export async function createPlatesBatch(params: {
  quantity: number;
  prefix: string;
  startAt?: number;
}): Promise<ActionResult<{ created: Plate[]; codes: string[] }>> {
  const quantity = Math.floor(params.quantity);
  if (!Number.isFinite(quantity) || quantity < 1 || quantity > 200) {
    return { ok: false, error: "Informe uma quantidade entre 1 e 200." };
  }
  const prefix = normalizeCode(params.prefix || "NFC") || "NFC";

  const supabase = await createClient();
  // Busca c?digos existentes do prefixo (limit alto o suficiente para uso real).
  const { data: existingRows, error: existingError } = await supabase
    .from("plates")
    .select("code")
    .ilike("code", `${prefix}-%`)
    .order("code", { ascending: true })
    .limit(5000);

  if (existingError) {
    return { ok: false, error: (existingError as { message?: string }).message || "Erro ao consultar c?digos existentes." };
  }

  const existingCodes = ((existingRows ?? []) as Array<{ code: string }>).map((r) => r.code);
  const pad = suggestPad(existingCodes, prefix);
  let codes: string[];
  try {
    codes = generatePlateCodes({
      prefix,
      quantity,
      startAt: params.startAt,
      existingCodes,
      pad,
    });
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Falha ao gerar c?digos." };
  }

  const payload: PlateInsert[] = codes.map((code) => ({
    code,
    establishment_name: "",
    category: "",
    destination_url: "",
    status: "available",
  }));

  const { data, error } = await supabase.from("plates").insert(payload).select(PLATE_SELECT);
  if (error) {
    if ((error as { code?: string }).code === "23505") {
      return { ok: false, error: "Conflito de identificadores. Tente novamente." };
    }
    return { ok: false, error: (error as { message?: string }).message || "Erro ao cadastrar em lote." };
  }

  return { ok: true, data: { created: (data ?? []) as Plate[], codes } };
}

export async function listAllPlateCodes(): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("plates").select("code").order("code", { ascending: true }).limit(10000);
  if (error) rethrow("Erro ao listar c?digos.", error);
  return ((data ?? []) as Array<{ code: string }>).map((r) => r.code);
}

// ---------- Public redirect (service role) ----------

export type ResolveResult =
  | { kind: "ok"; plate: Pick<Plate, "id" | "code" | "destination_url" | "status"> }
  | { kind: "not_found" }
  | { kind: "disabled"; code: string }
  | { kind: "no_destination"; code: string }
  | { kind: "invalid_destination"; code: string; destination_url: string }
  | { kind: "error"; message: string };

export async function resolvePlateForRedirect(code: string): Promise<ResolveResult> {
  const normalized = normalizeCode(code);
  if (!normalized) return { kind: "not_found" };

  let admin;
  try {
    admin = createAdminClient();
  } catch (e) {
    return { kind: "error", message: e instanceof Error ? e.message : "Configura??o do Supabase ausente." };
  }

  const { data, error } = await admin
    .from("plates")
    .select(PLATE_PUBLIC_SELECT)
    .eq("code", normalized)
    .maybeSingle();

  if (error) {
    console.error("[resolvePlateForRedirect]", error);
    return { kind: "error", message: "Erro ao consultar a placa." };
  }
  if (!data) return { kind: "not_found" };

  const plate = data as Pick<Plate, "id" | "code" | "destination_url" | "status">;
  if (plate.status === "disabled") return { kind: "disabled", code: plate.code };
  if (!plate.destination_url) return { kind: "no_destination", code: plate.code };
  if (!isValidHttpUrl(plate.destination_url)) {
    return { kind: "invalid_destination", code: plate.code, destination_url: plate.destination_url };
  }
  return { kind: "ok", plate };
}

export async function recordAccess(params: {
  plateId: string;
  accessType: "qr" | "nfc" | "unknown";
}): Promise<void> {
  try {
    const admin = createAdminClient();
    const { error } = await admin.from("access_logs").insert({
      plate_id: params.plateId,
      access_type: params.accessType,
    });
    if (error) console.error("[recordAccess] insert error", error);
  } catch (e) {
    // Nao bloqueia o redirecionamento.
    console.error("[recordAccess] unexpected error", e);
  }
}

export async function listAccessLogs(limit = 100): Promise<AccessLogWithPlate[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("access_logs")
    .select(ACCESS_LOG_SELECT)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) rethrow("Erro ao listar acessos.", error);
  return normalizeAccessLogRows((data ?? []) as unknown[]);
}

export interface EstablishmentSummary {
  name: string;
  category: string;
  platesCount: number;
  activeCount: number;
  linkedCount: number;
  sampleCode: string;
}

export async function listEstablishmentSummaries(): Promise<EstablishmentSummary[]> {
  const plates = await listPlates();
  const map = new Map<string, EstablishmentSummary>();
  for (const p of plates) {
    const name = (p.establishment_name || "").trim();
    if (!name) continue;
    const key = name.toLowerCase();
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        name,
        category: p.category || "",
        platesCount: 1,
        activeCount: p.status !== "disabled" ? 1 : 0,
        linkedCount: p.status === "linked" ? 1 : 0,
        sampleCode: p.code,
      });
    } else {
      existing.platesCount += 1;
      if (p.status !== "disabled") existing.activeCount += 1;
      if (p.status === "linked") existing.linkedCount += 1;
      if (!existing.category && p.category) existing.category = p.category;
    }
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}
