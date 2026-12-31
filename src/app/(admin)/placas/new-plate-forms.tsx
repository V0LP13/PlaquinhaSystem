"use client";

import { useActionState, useState } from "react";
import { createPlateAction, createBatchPlatesAction, type PlateFormState, type BatchCreateState } from "./actions";
import { Button } from "@/components/button";
import { Input, Label, FieldError, FieldHint } from "@/components/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/card";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/alert";
import { Plus, Layers, X } from "lucide-react";

const initialSingle: PlateFormState = { ok: false };
const initialBatch: BatchCreateState = { ok: false };

export function NewPlateForms({ nextCodeSuggestion }: { nextCodeSuggestion: string }) {
  const [openSingle, setOpenSingle] = useState(false);
  const [openBatch, setOpenBatch] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => { setOpenSingle((v) => !v); setOpenBatch(false); }}>
          <Plus className="h-4 w-4" />
          Nova placa
        </Button>
        <Button variant="outline" onClick={() => { setOpenBatch((v) => !v); setOpenSingle(false); }}>
          <Layers className="h-4 w-4" />
          Cadastro em lote
        </Button>
      </div>

      {openSingle ? <SingleForm nextCodeSuggestion={nextCodeSuggestion} onClose={() => setOpenSingle(false)} /> : null}
      {openBatch ? <BatchForm onClose={() => setOpenBatch(false)} /> : null}
    </div>
  );
}

function SingleForm({ nextCodeSuggestion, onClose }: { nextCodeSuggestion: string; onClose: () => void }) {
  const [state, formAction] = useActionState(createPlateAction, initialSingle);

  return (
    <Card className="animate-fade-in">
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <CardTitle>Nova placa</CardTitle>
          <CardDescription>Cadastre uma placa e (opcionalmente) já configure o destino.</CardDescription>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Fechar">
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        {state.error ? <Alert kind="error" className="mb-4">{state.error}</Alert> : null}
        <form action={formAction} className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="code">Identificador da placa *</Label>
            <Input id="code" name="code" defaultValue={nextCodeSuggestion} placeholder="NFC-0001" required />
            <FieldHint>Use um código único. Ex.: NFC-0001</FieldHint>
            <FieldError>{state.fieldErrors?.code}</FieldError>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              defaultValue="available"
              className="h-10 w-full rounded-lg border border-[#2B2F37] bg-[#0F1115] px-3 text-[13px] text-[#FAFAFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.02)] transition-all duration-200 hover:border-[#3A3F4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(244,119,0,0.28)] focus-visible:border-[#C96510]"
            >
              <option value="available">Disponível</option>
              <option value="linked">Vinculada</option>
              <option value="disabled">Desativada</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="establishment_name">Nome do estabelecimento</Label>
            <Input id="establishment_name" name="establishment_name" placeholder="Ex.: Padaria do Centro" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="category">Categoria (opcional)</Label>
            <Input id="category" name="category" placeholder="Ex.: Restaurante, barbearia..." />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="destination_url">Link de avaliação do Google</Label>
            <Input id="destination_url" name="destination_url" placeholder="https://g.page/r/..." />
            <FieldHint>Você pode deixar em branco e configurar depois.</FieldHint>
            <FieldError>{state.fieldErrors?.destination_url}</FieldError>
          </div>
          <div className="md:col-span-2 flex items-center gap-2 pt-3">
            <SubmitButton pendingText="Cadastrando...">Cadastrar placa</SubmitButton>
            <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function BatchForm({ onClose }: { onClose: () => void }) {
  const [state, formAction] = useActionState(createBatchPlatesAction, initialBatch);

  return (
    <Card className="animate-fade-in">
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <CardTitle>Cadastro em lote</CardTitle>
          <CardDescription>Gere várias placas de uma vez (identificadores únicos).</CardDescription>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Fechar">
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {state.error ? <Alert kind="error">{state.error}</Alert> : null}
        {state.ok ? (
          <Alert kind="success" title={state.message}>
            {state.createdCodes && state.createdCodes.length > 0 ? (
              <div className="mt-2">
                <p className="text-[#A8EBCF]/90 mb-2">Códigos criados:</p>
                <div className="flex flex-wrap gap-1.5">
                  {state.createdCodes.slice(0, 30).map((c) => (
                    <span key={c} className="inline-flex rounded-md bg-[rgba(54,201,143,0.08)] border border-[rgba(54,201,143,0.20)] px-2 py-0.5 font-mono text-[11px] text-[#A8EBCF]">
                      {c}
                    </span>
                  ))}
                  {state.createdCodes.length > 30 ? (
                    <span className="text-xs text-[#A8EBCF]/80">+{state.createdCodes.length - 30} mais</span>
                  ) : null}
                </div>
              </div>
            ) : null}
          </Alert>
        ) : null}

        <form action={formAction} className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="prefix">Prefixo</Label>
            <Input id="prefix" name="prefix" defaultValue="NFC" placeholder="NFC" />
            <FieldHint>Ex.: NFC, PLACA, TAG</FieldHint>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="quantity">Quantidade *</Label>
            <Input id="quantity" name="quantity" type="number" min={1} max={200} defaultValue={10} required />
            <FieldHint>Máximo 200 por vez.</FieldHint>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="start_at">Começar em (opcional)</Label>
            <Input id="start_at" name="start_at" type="number" min={1} placeholder="Automático" />
            <FieldHint>Se vazio, continua a numeração.</FieldHint>
          </div>
          <div className="md:col-span-3 flex items-center gap-2 pt-3">
            <SubmitButton pendingText="Gerando placas...">Gerar placas</SubmitButton>
            <Button type="button" variant="ghost" onClick={onClose}>Fechar</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
