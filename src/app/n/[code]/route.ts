import { NextResponse, after } from "next/server";
import { resolvePlateForRedirect, recordAccess } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function htmlPage(title: string, message: string, code?: string) {
  const safeCode = code ? escapeHtml(code) : "";
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    :root{color-scheme:dark}
    body{margin:0;font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;background:#08090b;color:#fafafa;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background-image:radial-gradient(ellipse 70% 40% at 50% -10%,rgba(244,119,0,.12),transparent 60%)}
    .card{max-width:560px;width:100%;background:linear-gradient(180deg,rgba(255,255,255,.03) 0%,rgba(255,255,255,.01) 100%),#14161b;border:1px solid #272a31;border-radius:20px;padding:32px;box-shadow:0 1px 2px rgba(0,0,0,.25),0 20px 50px rgba(0,0,0,.25)}
    .badge{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:600;color:#ffb06a;background:rgba(244,119,0,.10);border:1px solid rgba(244,119,0,.22);padding:5px 10px;border-radius:999px;margin-bottom:16px}
    .dot{width:6px;height:6px;border-radius:999px;background:#f47700;box-shadow:0 0 0 3px rgba(244,119,0,.12)}
    h1{font-size:28px;line-height:1.15;margin:0 0 10px;letter-spacing:-0.02em}
    p{margin:0;color:#a1a7b2;line-height:1.75;font-size:14px}
    .code{margin-top:16px;display:inline-block;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;background:#0f1115;border:1px solid #2a2e36;padding:8px 12px;border-radius:10px;color:#eaeaec}
    .muted{margin-top:20px;font-size:12px;color:#7e848f}
  </style>
</head>
<body>
  <main class="card">
    <div class="badge"><span class="dot"></span>PlaquinhaSystem</div>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(message)}</p>
    ${safeCode ? `<div class="code">Código: ${safeCode}</div>` : ""}
    <p class="muted">Se você é o administrador, acesse o painel para configurar esta placa.</p>
  </main>
</body>
</html>`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function GET(
  _request: Request,
  ctx: RouteContext<"/n/[code]">
) {
  const { code: rawCode } = await ctx.params;
  const code = decodeURIComponent(rawCode || "").trim();

  const result = await resolvePlateForRedirect(code);

  switch (result.kind) {
    case "ok": {
      // Registra o acesso em background para n?o atrasar o redirecionamento.
      after(() => recordAccess({ plateId: result.plate.id, accessType: "nfc" }));
      return NextResponse.redirect(result.plate.destination_url, { status: 302 });
    }
    case "not_found":
      return new NextResponse(
        htmlPage("Código inválido", "Não encontramos nenhuma placa com este código.", code),
        { status: 404, headers: { "content-type": "text/html; charset=utf-8" } }
      );
    case "disabled":
      return new NextResponse(
        htmlPage("Placa indisponível", "Esta placa está desativada no momento. Procure o administrador.", result.code),
        { status: 410, headers: { "content-type": "text/html; charset=utf-8" } }
      );
    case "no_destination":
      return new NextResponse(
        htmlPage("Destino não configurado", "Esta placa ainda não tem um link de avaliação configurado.", result.code),
        { status: 200, headers: { "content-type": "text/html; charset=utf-8" } }
      );
    case "invalid_destination":
      return new NextResponse(
        htmlPage("Destino inválido", "O link configurado para esta placa é inválido. Procure o administrador.", result.code),
        { status: 200, headers: { "content-type": "text/html; charset=utf-8" } }
      );
    case "error":
      return new NextResponse(
        htmlPage("Erro temporário", "Não foi possível consultar esta placa agora. Tente novamente em instantes.", code),
        { status: 500, headers: { "content-type": "text/html; charset=utf-8" } }
      );
  }
}
