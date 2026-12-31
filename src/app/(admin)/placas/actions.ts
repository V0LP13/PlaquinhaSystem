"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createPlate, createPlatesBatch, deletePlate, updatePlate, setPlateStatus } from "@/lib/db";
import type { PlateStatus } from "@/lib/types";
import { normalizeCode } from "@/lib/utils";

export type PlateFormState = {
  ok: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
  plateId?: string;
};

function getString(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

export async function createPlateAction(
  _prev: PlateFormState,
  formData: FormData
): Promise<PlateFormState> {
  const result = await createPlate({
    code: getString(formData, "code"),
    establishment_name: getString(formData, "establishment_name"),
    category: getString(formData, "category"),
    destination_url: getString(formData, "destination_url"),
    status: (getString(formData, "status") as PlateStatus) || undefined,
  });

  if (!result.ok) {
    return { ok: false, error: result.error, fieldErrors: result.fieldErrors };
  }

  revalidatePath("/placas");
  revalidatePath("/dashboard");
  revalidatePath("/gerar-qr");
  revalidatePath("/impressao");
  redirect(`/placas/${result.data!.id}?saved=1`);
}

export async function updatePlateAction(
  plateId: string,
  _prev: PlateFormState,
  formData: FormData
): Promise<PlateFormState> {
  const status = getString(formData, "status") as PlateStatus;
  const result = await updatePlate(plateId, {
    code: getString(formData, "code"),
    establishment_name: getString(formData, "establishment_name"),
    category: getString(formData, "category"),
    destination_url: getString(formData, "destination_url"),
    status: status || undefined,
  });

  if (!result.ok) {
    return { ok: false, error: result.error, fieldErrors: result.fieldErrors };
  }

  revalidatePath("/placas");
  revalidatePath(`/placas/${plateId}`);
  revalidatePath("/dashboard");
  revalidatePath("/gerar-qr");
  revalidatePath("/impressao");

  return { ok: true, message: "Alterações salvas com sucesso." };
}

export type BatchCreateState = {
  ok: boolean;
  message?: string;
  error?: string;
  createdCodes?: string[];
};

export async function createBatchPlatesAction(
  _prev: BatchCreateState,
  formData: FormData
): Promise<BatchCreateState> {
  const prefix = normalizeCode(getString(formData, "prefix") || "NFC") || "NFC";
  const quantity = Number(getString(formData, "quantity") || "0");
  const startAtRaw = getString(formData, "start_at").trim();
  const startAt = startAtRaw ? Number(startAtRaw) : undefined;

  const result = await createPlatesBatch({
    prefix,
    quantity,
    startAt: startAt && Number.isFinite(startAt) ? startAt : undefined,
  });

  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  revalidatePath("/placas");
  revalidatePath("/dashboard");
  revalidatePath("/gerar-qr");
  revalidatePath("/impressao");

  return {
    ok: true,
    message: `${result.data!.created.length} placa(s) criada(s) com sucesso.`,
    createdCodes: result.data!.codes,
  };
}

export async function deletePlateAction(formData: FormData): Promise<void> {
  const id = getString(formData, "id");
  if (!id) return;
  await deletePlate(id);
  revalidatePath("/placas");
  revalidatePath("/dashboard");
  revalidatePath("/gerar-qr");
  revalidatePath("/impressao");
}

export async function togglePlateStatusAction(formData: FormData): Promise<void> {
  const id = getString(formData, "id");
  const nextStatus = getString(formData, "status") as PlateStatus;
  if (!id || !nextStatus) return;
  await setPlateStatus(id, nextStatus);
  revalidatePath("/placas");
  revalidatePath(`/placas/${id}`);
  revalidatePath("/dashboard");
}

export async function unlinkPlateAction(formData: FormData): Promise<void> {
  const id = getString(formData, "id");
  if (!id) return;
  await updatePlate(id, {
    destination_url: "",
    establishment_name: "",
    category: "",
    status: "available",
  });
  revalidatePath("/placas");
  revalidatePath(`/placas/${id}`);
  revalidatePath("/dashboard");
  revalidatePath("/gerar-qr");
  revalidatePath("/impressao");
}

export async function quickSetStatusAction(id: string, status: PlateStatus): Promise<void> {
  await setPlateStatus(id, status);
  revalidatePath("/placas");
  revalidatePath(`/placas/${id}`);
  revalidatePath("/dashboard");
}

export async function quickDeletePlateAction(id: string): Promise<void> {
  await deletePlate(id);
  revalidatePath("/placas");
  revalidatePath("/dashboard");
  revalidatePath("/gerar-qr");
  revalidatePath("/impressao");
}
