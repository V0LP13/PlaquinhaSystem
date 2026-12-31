"use client";

import { useActionState } from "react";
import type { Plate } from "@/lib/types";
import { updatePlateAction, type PlateFormState } from "../actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card";
import { Input, Label, FieldError, FieldHint, Select } from "@/components/input";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/alert";
import { Button } from "@/components/button";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Trash2, Unlink, Power, PowerOff, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { quickDeletePlateAction, quickSetStatusAction } from "../actions";
import { unlinkPlateActionClient } from "./client-actions";
import { toast } from "sonner";

const initialState: PlateFormState = { ok: false };

export function PlateEditForm({ plate }: { plate: Plate }) {
  const action = updatePlateAction.bind(null, plate.id);
  const [state, formAction] = useActionState(action, initialState);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const [destinationUrl, setDestinationUrl] = useState(plate.destination_url);
  const [establishmentName, setEstablishmentName] = useState(plate.establishment_name);
  const [category, setCategory] = useState(plate.category);
  const [code, setCode] = useState(plate.code);
  const [status, setStatus] = useState<Plate["status"]>(plate.status);

  function handleToggleStatus() {
    const next = status === "disabled" ? "available" : "disabled";
    const msg =
      next === "disabled"
        ? `Desativar a placa ${plate.code}? O link público deixará de redirecionar.`
        : `Reativar a placa ${plate.code}?`;
    if (!confirm(msg)) return;
    startTransition(async () => {
      await quickSetStatusAction(plate.id, next);
      setStatus(next);
      toast.success(next === "disabled" ? "Placa desativada" : "Placa reativada");
      router.refresh();
    });
  }

  function handleUnlink() {
    if (!confirm(`Desvincular a placa ${plate.code}? Isso limpa o nome, categoria e destino, e marca como disponível.`)) return;
    startTransition(async () => {
      await unlinkPlateActionClient(plate.id);
      setDestinationUrl("");
      setEstablishmentName("");
      setCategory("");
      setStatus("available");
      toast.success("Placa desvinculada");
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm(`Excluir a placa ${plate.code}? Esta ação remove a placa e o histórico de acessos dela.`)) return;
    startTransition(async () => {
      await quickDeletePlateAction(plate.id);
      toast.success("Placa excluída");
      router.push("/placas");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {state.error ? <Alert kind="error">{state.error}</Alert> : null}
      {state.ok && state.message ? <Alert kind="success">{state.message}</Alert> : null}

      <Card>
        <CardHeader>
          <CardTitle>Dados da placa</CardTitle>
          <CardDescription>Edite as informações e salve. O destino é atualizado imediatamente.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="code">Identificador da placa *</Label>
              <Input
                id="code"
                name="code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="NFC-0001"
                required
                className="font-mono"
              />
              <FieldHint>Identificador interno único. Não use espaços.</FieldHint>
              <FieldError>{state.fieldErrors?.code}</FieldError>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                id="status"
                name="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as Plate["status"])}
              >
                <option value="available">Disponível</option>
                <option value="linked">Vinculada</option>
                <option value="disabled">Desativada</option>
              </Select>
              <FieldHint>Placas desativadas não redirecionam.</FieldHint>
            </div>

            <div className="space-y-2">
              <Label htmlFor="establishment_name">Nome do estabelecimento</Label>
              <Input
                id="establishment_name"
                name="establishment_name"
                value={establishmentName}
                onChange={(e) => setEstablishmentName(e.target.value)}
                placeholder="Ex.: Padaria do Centro"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoria (opcional)</Label>
              <Input
                id="category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ex.: Restaurante, barbearia..."
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="destination_url">Link de avaliação do Google</Label>
              <Input
                id="destination_url"
                name="destination_url"
                value={destinationUrl}
                onChange={(e) => setDestinationUrl(e.target.value)}
                placeholder="https://g.page/r/..."
                type="url"
              />
              <FieldHint>
                Cole o link de avaliação do Google. Você pode trocar quando quiser, sem reimprimir o QR.
              </FieldHint>
              <FieldError>{state.fieldErrors?.destination_url}</FieldError>
            </div>

            <div className="md:col-span-2 flex flex-wrap items-center gap-2 pt-3 border-t border-[#1F2329] mt-1">
              <SubmitButton pendingText="Salvando...">
                <span className="inline-flex items-center gap-2"><Save className="h-4 w-4" />Salvar alterações</span>
              </SubmitButton>
              <Link href="/placas">
                <Button type="button" variant="ghost">Voltar</Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-[rgba(240,82,82,0.18)]">
        <CardHeader>
          <CardTitle className="text-[#F2CFCF]">Ações da placa</CardTitle>
          <CardDescription>Operações rápidas. Use com cuidado.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={handleToggleStatus} disabled={isPending}>
            {status === "disabled" ? <Power className="h-4 w-4" /> : <PowerOff className="h-4 w-4" />}
            {status === "disabled" ? "Reativar placa" : "Desativar placa"}
          </Button>
          <Button type="button" variant="outline" onClick={handleUnlink} disabled={isPending}>
            <Unlink className="h-4 w-4" />
            Desvincular
          </Button>
          <Button type="button" variant="danger" onClick={handleDelete} disabled={isPending}>
            <Trash2 className="h-4 w-4" />
            Excluir placa
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
