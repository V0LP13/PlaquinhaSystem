import { normalizeCode } from "./utils";

export const DEFAULT_PLATE_PREFIX = "NFC";

export function parsePlateSequence(code: string): number | null {
  const normalized = normalizeCode(code);
  const m = normalized.match(/^([A-Z0-9]+)-(\d+)$/);
  if (!m) return null;
  const n = Number(m[2]);
  return Number.isFinite(n) ? n : null;
}

export function formatPlateCode(prefix: string, n: number, pad = 4) {
  const p = normalizeCode(prefix) || DEFAULT_PLATE_PREFIX;
  return `${p}-${String(n).padStart(pad, "0")}`;
}

export function getNextSequence(codes: string[], prefix: string) {
  const p = normalizeCode(prefix) || DEFAULT_PLATE_PREFIX;
  let max = 0;
  for (const code of codes) {
    const normalized = normalizeCode(code);
    if (!normalized.startsWith(p + "-")) continue;
    const seq = parsePlateSequence(normalized);
    if (seq !== null && seq > max) max = seq;
  }
  return max + 1;
}

export function generatePlateCodes(params: {
  prefix: string;
  quantity: number;
  startAt?: number;
  existingCodes: string[];
  pad?: number;
}) {
  const { prefix, quantity, existingCodes, pad = 4 } = params;
  const p = normalizeCode(prefix) || DEFAULT_PLATE_PREFIX;
  const existing = new Set(existingCodes.map((c) => normalizeCode(c)));
  const out: string[] = [];
  let cursor = params.startAt && params.startAt > 0 ? params.startAt : getNextSequence(existingCodes, p);

  // Safety cap to avoid infinite loops on weird inputs.
  const maxIterations = quantity * 1000 + 10000;
  let iterations = 0;
  while (out.length < quantity && iterations < maxIterations) {
    iterations++;
    const code = formatPlateCode(p, cursor, pad);
    cursor++;
    if (existing.has(code)) continue;
    existing.add(code);
    out.push(code);
  }
  if (out.length !== quantity) {
    throw new Error("Não foi possível gerar a quantidade solicitada de códigos únicos.");
  }
  return out;
}

export function suggestPad(codes: string[], prefix: string) {
  const p = normalizeCode(prefix) || DEFAULT_PLATE_PREFIX;
  let pad = 4;
  for (const code of codes) {
    const normalized = normalizeCode(code);
    if (!normalized.startsWith(p + "-")) continue;
    const m = normalized.match(/^([A-Z0-9]+)-(\d+)$/);
    if (m && m[2].length > pad) pad = m[2].length;
  }
  return pad;
}

export function isValidPlateCode(code: string) {
  return /^[A-Z0-9]+-[A-Z0-9]+$/.test(normalizeCode(code));
}

export function extractVisualNumber(indexOnSheet: number) {
  // 1-based index within a sheet -> "01", "02"...
  return String(indexOnSheet).padStart(2, "0");
}
