import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Canonical app URL (server-safe). Used for persisted/generated links.
 * Configure NEXT_PUBLIC_APP_URL in production (e.g. https://seu-dominio.com).
 */
export function getAppUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

/**
 * Client-side URL resolver. When the canonical URL is localhost but the admin
 * is accessing the panel from another host (e.g. LAN IP for phone testing),
 * prefer the current origin so generated QR codes are reachable from the phone.
 */
export function getAppUrlForClient() {
  const envUrl = getAppUrl();
  if (typeof window !== "undefined") {
    const isLocalEnv = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(envUrl);
    const origin = window.location.origin;
    const isLocalOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
    if (isLocalEnv && !isLocalOrigin) return origin.replace(/\/$/, "");
  }
  return envUrl;
}

export function plateRedirectUrl(code: string) {
  return `${getAppUrlForClient()}/r/${encodeURIComponent(code)}`;
}

export function plateNfcUrl(code: string) {
  return `${getAppUrlForClient()}/n/${encodeURIComponent(code)}`;
}

export function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function normalizeCode(input: string) {
  return input
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "-")
    .replace(/[^A-Z0-9-]/g, "")
    .replace(/-+/g, "-");
}

export function formatDateBR(value: string | Date | null | undefined) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  });
}

export function shortDateBR(value: string | Date | null | undefined) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
}

export function statusLabel(status: string) {
  switch (status) {
    case "available":
      return "Disponível";
    case "linked":
      return "Vinculada";
    case "disabled":
      return "Desativada";
    default:
      return status;
  }
}

export function statusTone(status: string) {
  switch (status) {
    case "available":
      return "bg-[rgba(54,201,143,0.10)] text-[#46D7A0] ring-1 ring-inset ring-[rgba(54,201,143,0.22)]";
    case "linked":
      return "bg-[rgba(244,119,0,0.10)] text-[#FF8A1E] ring-1 ring-inset ring-[rgba(244,119,0,0.24)]";
    case "disabled":
      return "bg-[rgba(146,150,161,0.10)] text-[#9AA0AA] ring-1 ring-inset ring-[rgba(146,150,161,0.18)]";
    default:
      return "bg-[rgba(146,150,161,0.10)] text-[#9AA0AA] ring-1 ring-inset ring-[rgba(146,150,161,0.18)]";
  }
}

export function accessTypeLabel(type: string) {
  switch (type) {
    case "qr":
      return "QR Code";
    case "nfc":
      return "NFC";
    default:
      return "Desconhecido";
  }
}

export function parsePositiveInt(value: unknown, fallback: number) {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.floor(n);
}

export function escapeCsv(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}
