"use server";

import { updatePlate } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function unlinkPlateActionClient(id: string): Promise<void> {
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
