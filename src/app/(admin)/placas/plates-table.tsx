"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import type { Plate } from "@/lib/types";
import { formatDateBR, plateRedirectUrl } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { CopyButton } from "@/components/copy-button";
import { Input } from "@/components/input";
import { quickDeletePlateAction, quickSetStatusAction } from "./actions";
import {
  ExternalLink,
  Pencil,
  QrCode,
  Trash2,
  Search,
  Link2,
  Power,
  PowerOff,
} from "lucide-react";

type StatusFilter = "all" | "available" | "linked" | "disabled";

export function PlatesTable({ plates }: { plates: Plate[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return plates.filter((p) => {
      if (status !== "all" && p.status !== status) return false;
      if (!q) return true;
      const hay = [
        p.code,
        p.establishment_name,
        p.category,
        p.destination_url,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [plates, query, status]);

  function onToggleStatus(plate: Plate) {
    const next = plate.status === "disabled" ? "available" : "disabled";
    const msg =
      next === "disabled"
        ? `Desativar a placa ${plate.code}? O link público deixará de redirecionar.`
        : `Reativar a placa ${plate.code}?`;
    if (!confirm(msg)) return;
    setPendingId(plate.id);
    startTransition(async () => {
      try {
        await quickSetStatusAction(plate.id, next);
      } finally {
        setPendingId(null);
      }
    });
  }

  function onDelete(plate: Plate) {
    if (
      !confirm(
        `Excluir a placa ${plate.code}? Esta ação remove a placa e o histórico de acessos dela.`
      )
    )
      return;
    setPendingId(plate.id);
    startTransition(async () => {
      try {
        await quickDeletePlateAction(plate.id);
      } finally {
        setPendingId(null);
      }
    });
  }

  return (
    <div className="rounded-[14px] border border-[#272A31] bg-[#14161B] shadow-[0_1px_2px_rgba(0,0,0,0.22)] overflow-hidden">
      <div className="p-4 border-b border-[#1F2329] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between bg-[rgba(255,255,255,0.01)]">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666B76]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por código, nome, categoria..."
              className="pl-9 bg-[#0F1115]"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusFilter)}
              className="h-10 rounded-lg border border-[#2B2F37] bg-[#0F1115] px-3 text-[13px] text-[#D7DBE2] transition-all duration-200 hover:border-[#3A3F4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(244,119,0,0.28)] focus-visible:border-[#C96510]"
            >
              <option value="all">Todos os status</option>
              <option value="available">Disponíveis</option>
              <option value="linked">Vinculadas</option>
              <option value="disabled">Desativadas</option>
            </select>
          </div>
        </div>
        <div className="text-[12px] text-[#7E848F]">
          Mostrando <span className="font-medium text-[#EAEAEC] tabular-nums">{filtered.length}</span> de {plates.length}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#1A1D23] border border-[#2A2E36] text-[#666B76]">
            <Link2 className="h-5 w-5" />
          </div>
          <p className="mt-4 text-[14px] font-medium text-[#EAEAEC]">Nenhuma placa encontrada</p>
          <p className="mt-1 text-[13px] text-[#7E848F]">
            {plates.length === 0
              ? "Cadastre sua primeira placa usando o botão acima."
              : "Tente ajustar a busca ou o filtro."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr className="">
                <th>Placa</th>
                <th>Estabelecimento</th>
                <th>Status</th>
                <th>Destino</th>
                <th>Criada em</th>
                <th className="px-4 py-3 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="">
              {filtered.map((plate) => {
                const busy = isPending && pendingId === plate.id;
                const publicUrl = plateRedirectUrl(plate.code);
                return (
                  <tr key={plate.id} className={`${busy ? "opacity-60" : ""}`}>
                    <td className="">
                      <div className="flex flex-col gap-1">
                        <Link
                          href={`/placas/${plate.id}`}
                          className="inline-flex items-center rounded-md border border-[#2A2E36] bg-[#111318] px-2 py-1 font-mono text-[11px] font-semibold text-[#EAEAEC] hover:border-[#F47700]/40 hover:text-[#FF8A1E] transition-colors"
                        >
                          {plate.code}
                        </Link>
                        <span className="text-[11px] text-[#666B76] font-mono truncate max-w-[220px] pl-0.5" title={publicUrl}>
                          /r/{plate.code}
                        </span>
                      </div>
                    </td>
                    <td className="">
                      <div className="min-w-[180px]">
                        <p className="text-[#D7DBE2] font-medium">
                          {plate.establishment_name || <span className="text-[#666B76] font-normal">Sem vínculo</span>}
                        </p>
                        {plate.category ? (
                          <p className="text-[12px] text-[#7E848F] mt-0.5">{plate.category}</p>
                        ) : null}
                      </div>
                    </td>
                    <td className="">
                      <StatusBadge status={plate.status} />
                    </td>
                    <td className="">
                      {plate.destination_url ? (
                        <a
                          href={plate.destination_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[12px] text-[#C9CDD5] hover:text-[#FF8A1E] hover:underline underline-offset-2 max-w-[260px] transition-colors"
                          title={plate.destination_url}
                        >
                          <span className="truncate">{plate.destination_url}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-[12px] text-[#666B76]">Não configurado</span>
                      )}
                    </td>
                    <td className=" text-[#8F949D] whitespace-nowrap text-[12px] tabular-nums">
                      {formatDateBR(plate.created_at)}
                    </td>
                    <td className="">
                      <div className="flex items-center justify-end gap-1.5">
                        <CopyButton value={publicUrl} size="icon" variant="ghost" label="Copiar link permanente" />
                        <Link
                          href={`/gerar-qr?code=${encodeURIComponent(plate.code)}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8F949D] hover:bg-[#1A1D23] hover:text-[#FAFAFA] transition-colors"
                          title="Ver QR Code"
                        >
                          <QrCode className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/placas/${plate.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8F949D] hover:bg-[#1A1D23] hover:text-[#FAFAFA] transition-colors"
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onToggleStatus(plate)}
                          disabled={busy}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8F949D] hover:bg-[#1A1D23] hover:text-[#FAFAFA] disabled:opacity-50 transition-colors"
                          title={plate.status === "disabled" ? "Reativar" : "Desativar"}
                        >
                          {plate.status === "disabled" ? <Power className="h-4 w-4" /> : <PowerOff className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(plate)}
                          disabled={busy}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#7E848F] hover:bg-[rgba(240,82,82,0.10)] hover:text-[#F36A6A] disabled:opacity-50 transition-colors"
                          title="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
