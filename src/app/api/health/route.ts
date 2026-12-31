import { NextResponse } from "next/server";

export const dynamic = "force-static";

export async function GET() {
  // Simple health endpoint (no secrets). Useful for deploy checks.
  const hasUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasAnon = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const hasService = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const hasAppUrl = Boolean(process.env.NEXT_PUBLIC_APP_URL);
  return NextResponse.json({
    ok: true,
    name: "PlaquinhaSystem",
    env: { hasUrl, hasAnon, hasService, hasAppUrl },
  });
}
