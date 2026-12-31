import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import QRCode from "qrcode";
import type { Plate } from "@/lib/types";
import { plateRedirectUrl } from "@/lib/utils";

export type PrintPlate = Pick<Plate, "id" | "code" | "establishment_name">;

export type PrintOptions = {
  plates: PrintPlate[];
  // Visual number starts at 1 for each sheet by default; this is automatic.
  title?: string;
  showUrl?: boolean;
};

const A4 = { w: 595.28, h: 841.89 }; // points
const MARGIN_X = 34;
const MARGIN_Y = 34;
const GAP = 10;
const CARDS_PER_PAGE = 5;

async function qrDataUrl(url: string) {
  return QRCode.toDataURL(url, {
    type: "image/png",
    width: 512,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#0f172a", light: "#ffffff" },
  });
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(",")[1];
  if (!base64) throw new Error("QR Code inválido.");
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  return text.slice(0, Math.max(0, max - 1)).trimEnd() + "…";
}

function safeText(text: string) {
  // WinAnsi encoding used by standard PDF fonts can't handle all unicode.
  // Replace unsupported chars with safe fallback.
  return text
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, "?");
}

function drawCutMarks(page: PDFPage, x: number, y: number, w: number, h: number) {
  const len = 8;
  const color = rgb(0.75, 0.78, 0.82);
  const t = 0.5;
  // corners (outside)
  const marks = [
    // top-left
    [[x, y + h + len], [x, y + h]],
    [[x - len, y + h], [x, y + h]],
    // top-right
    [[x + w, y + h + len], [x + w, y + h]],
    [[x + w + len, y + h], [x + w, y + h]],
    // bottom-left
    [[x, y - len], [x, y]],
    [[x - len, y], [x, y]],
    // bottom-right
    [[x + w, y - len], [x + w, y]],
    [[x + w + len, y], [x + w, y]],
  ] as const;
  for (const [a, b] of marks) {
    page.drawLine({ start: { x: a[0], y: a[1] }, end: { x: b[0], y: b[1] }, thickness: t, color });
  }
}

async function drawCard(params: {
  page: PDFPage;
  x: number;
  y: number;
  w: number;
  h: number;
  plate: PrintPlate;
  visualNumber: number;
  fonts: { regular: PDFFont; bold: PDFFont; mono: PDFFont };
  qrPngBytes: Uint8Array;
  pdfDoc: PDFDocument;
  showUrl: boolean;
}) {
  const { page, x, y, w, h, plate, visualNumber, fonts, qrPngBytes, pdfDoc, showUrl } = params;

  // Card border
  page.drawRectangle({
    x,
    y,
    width: w,
    height: h,
    borderColor: rgb(0.82, 0.86, 0.9),
    borderWidth: 1,
    color: rgb(1, 1, 1),
  });

  // Top accent
  page.drawRectangle({ x, y: y + h - 6, width: w, height: 6, color: rgb(0.06, 0.46, 0.43) });

  const padding = 14;
  const qrSize = h - padding * 2 - 6;
  const qrX = x + padding;
  const qrY = y + padding;

  // QR background frame
  page.drawRectangle({
    x: qrX - 4,
    y: qrY - 4,
    width: qrSize + 8,
    height: qrSize + 8,
    borderColor: rgb(0.88, 0.91, 0.94),
    borderWidth: 0.8,
    color: rgb(0.985, 0.99, 1),
  });

  const qrImage = await pdfDoc.embedPng(qrPngBytes);
  page.drawImage(qrImage, { x: qrX, y: qrY, width: qrSize, height: qrSize });

  // Right content
  const contentX = qrX + qrSize + 16;
  const visual = String(visualNumber).padStart(2, "0");
  const url = plateRedirectUrl(plate.code);

  // Visual number pill
  const pillW = 46;
  const pillH = 26;
  const pillX = x + w - padding - pillW;
  const pillY = y + h - 18 - pillH;
  page.drawRectangle({
    x: pillX,
    y: pillY,
    width: pillW,
    height: pillH,
    color: rgb(0.94, 0.99, 0.98),
    borderColor: rgb(0.73, 0.95, 0.9),
    borderWidth: 0.8,
  });
  page.drawText(visual, {
    x: pillX + (visual.length === 2 ? 12 : 16),
    y: pillY + 7,
    size: 13,
    font: fonts.bold,
    color: rgb(0.06, 0.35, 0.33),
  });
  page.drawText("PLACA", {
    x: pillX - 40,
    y: pillY + 9,
    size: 7,
    font: fonts.bold,
    color: rgb(0.55, 0.6, 0.66),
  });

  // Headline
  page.drawText("AVALIE SUA EXPERIÊNCIA", {
    x: contentX,
    y: y + h - 28,
    size: 11,
    font: fonts.bold,
    color: rgb(0.06, 0.46, 0.43),
  });
  page.drawText("Aponte a câmera para o QR Code", {
    x: contentX,
    y: y + h - 43,
    size: 8.5,
    font: fonts.regular,
    color: rgb(0.35, 0.4, 0.47),
  });

  // Plate code
  page.drawText("ID DA PLACA", {
    x: contentX,
    y: y + h - 66,
    size: 6.8,
    font: fonts.bold,
    color: rgb(0.45, 0.5, 0.58),
  });
  page.drawText(safeText(plate.code), {
    x: contentX,
    y: y + h - 82,
    size: 16,
    font: fonts.mono,
    color: rgb(0.07, 0.1, 0.15),
  });

  // NFC line
  const nfcY = y + 34;
  page.drawText("NFC:", {
    x: contentX,
    y: nfcY,
    size: 7.5,
    font: fonts.bold,
    color: rgb(0.35, 0.4, 0.47),
  });
  page.drawText(safeText(plate.code), {
    x: contentX + 26,
    y: nfcY,
    size: 7.5,
    font: fonts.mono,
    color: rgb(0.2, 0.25, 0.32),
  });

  // Optional establishment name
  if (plate.establishment_name) {
    page.drawText(safeText(truncate(plate.establishment_name, 36)), {
      x: contentX,
      y: nfcY + 16,
      size: 7.5,
      font: fonts.regular,
      color: rgb(0.35, 0.4, 0.47),
    });
  }

  // URL (small)
  if (showUrl) {
    const urlText = truncate(url.replace(/^https?:\/\//, ""), 52);
    page.drawText(safeText(urlText), {
      x: contentX,
      y: y + 18,
      size: 6.2,
      font: fonts.regular,
      color: rgb(0.55, 0.6, 0.66),
    });
  }

  // Footer brand
  page.drawText("PlaquinhaSystem", {
    x: x + w - padding - 62,
    y: y + 18,
    size: 6.5,
    font: fonts.bold,
    color: rgb(0.62, 0.67, 0.72),
  });

  // subtle divider
  page.drawLine({
    start: { x: contentX, y: y + 48 },
    end: { x: x + w - padding, y: y + 48 },
    thickness: 0.5,
    color: rgb(0.9, 0.92, 0.95),
  });

  drawCutMarks(page, x, y, w, h);
}

export async function generatePlatesPdf(options: PrintOptions): Promise<Uint8Array> {
  const { plates, showUrl = true } = options;
  if (plates.length === 0) {
    throw new Error("Selecione ao menos uma placa para gerar o PDF.");
  }

  const pdfDoc = await PDFDocument.create();
  const fonts = {
    regular: await pdfDoc.embedFont(StandardFonts.Helvetica),
    bold: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
    mono: await pdfDoc.embedFont(StandardFonts.Courier),
  };

  // Pre-generate QR codes
  const qrBytesList = await Promise.all(
    plates.map(async (p) => {
      const dataUrl = await qrDataUrl(plateRedirectUrl(p.code));
      return dataUrlToBytes(dataUrl);
    })
  );

  const usableH = A4.h - MARGIN_Y * 2;
  const cardH = (usableH - GAP * (CARDS_PER_PAGE - 1)) / CARDS_PER_PAGE;
  const cardW = A4.w - MARGIN_X * 2;

  const totalPages = Math.ceil(plates.length / CARDS_PER_PAGE);

  for (let pageIndex = 0; pageIndex < totalPages; pageIndex++) {
    const page = pdfDoc.addPage([A4.w, A4.h]);
    const start = pageIndex * CARDS_PER_PAGE;
    const pageItems = plates.slice(start, start + CARDS_PER_PAGE);

    // Page header
    page.drawText("PlaquinhaSystem — Cartela de Placas NFC + QR", {
      x: MARGIN_X,
      y: A4.h - MARGIN_Y + 10,
      size: 8,
      font: fonts.bold,
      color: rgb(0.45, 0.5, 0.58),
    });
    page.drawText(`Página ${pageIndex + 1} de ${totalPages}`, {
      x: A4.w - MARGIN_X - 70,
      y: A4.h - MARGIN_Y + 10,
      size: 8,
      font: fonts.regular,
      color: rgb(0.55, 0.6, 0.66),
    });

    for (let i = 0; i < pageItems.length; i++) {
      const plate = pageItems[i];
      const qrPngBytes = qrBytesList[start + i];
      // Position from top to bottom
      const top = A4.h - MARGIN_Y - i * (cardH + GAP);
      const y = top - cardH;

      await drawCard({
        page,
        x: MARGIN_X,
        y,
        w: cardW,
        h: cardH,
        plate,
        visualNumber: i + 1, // reinicia por cartela
        fonts,
        qrPngBytes,
        pdfDoc,
        showUrl,
      });
    }

    // Footer note
    page.drawText(
      safeText("Os números visuais (01-05) reiniciam por cartela. O código da placa e o link permanente são únicos."),
      {
        x: MARGIN_X,
        y: MARGIN_Y - 16,
        size: 6.5,
        font: fonts.regular,
        color: rgb(0.58, 0.62, 0.68),
      }
    );
  }

  pdfDoc.setTitle("Plaquinhas - Impressão");
  pdfDoc.setCreator("PlaquinhaSystem");
  pdfDoc.setProducer("PlaquinhaSystem");

  return pdfDoc.save();
}

export function downloadPdfBytes(bytes: Uint8Array, filename: string) {
  // Copy into a plain ArrayBuffer to satisfy DOM Blob typing across TS lib versions.
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
