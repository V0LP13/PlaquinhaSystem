import { getAuthUser, isSupabaseConfigured } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin-sidebar";
import { getSupabaseEnvStatus } from "@/lib/supabase/admin";
import { Alert } from "@/components/alert";
import { redirect } from "next/navigation";
import { PageTransition } from "@/components/page-transition";

export default async function AdminLayout({ children }: LayoutProps<"/">) {
  const env = getSupabaseEnvStatus();
  const missing = [
    !env.url && "NEXT_PUBLIC_SUPABASE_URL",
    !env.anon && "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    !env.service && "SUPABASE_SERVICE_ROLE_KEY",
  ].filter(Boolean) as string[];

  // Sem configuracao do Supabase, mostra instrucoes em vez de quebrar o build.
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen bg-[#08090B] text-[#FAFAFA]">
        <div className="mx-auto max-w-2xl px-4 py-16">
          <div className="rounded-[14px] border border-[#272A31] bg-[#14161B] p-8 shadow-[0_1px_2px_rgba(0,0,0,0.22)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F47700] mb-3">Setup</p>
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">Configura??o necess?ria</h1>
            <p className="mt-2 text-[14px] text-[#9296A1] leading-relaxed">
              Configure as vari?veis de ambiente do Supabase para usar o painel.
            </p>
            <div className="mt-6">
              <Alert kind="warning" title="Vari?veis faltando">
                <span className="font-mono text-[12px]">{missing.join(", ") || "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY"}</span>
              </Alert>
            </div>
            <ol className="mt-6 space-y-2 text-[13px] text-[#C9CDD5] list-decimal pl-5 marker:text-[#666B76]">
              <li>Copie <span className="font-mono text-[#FAFAFA]">.env.example</span> para <span className="font-mono text-[#FAFAFA]">.env.local</span>.</li>
              <li>Preencha as chaves do seu projeto Supabase.</li>
              <li>Execute o SQL de <span className="font-mono text-[#FAFAFA]">supabase/schema.sql</span> no Supabase.</li>
              <li>Reinicie o servidor de desenvolvimento.</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  // Middleware j? garante auth; aqui s? lemos o usu?rio local (sem round-trip).
  const user = await getAuthUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#08090B] text-[#FAFAFA]">
      <AdminSidebar userEmail={user.email ?? ""} />
      <div className="lg:pl-[260px] min-w-0">
        <header className="sticky top-0 z-20 hidden lg:flex h-14 items-center justify-between border-b border-[#1E2127] bg-[rgba(8,9,11,0.84)] backdrop-blur-md px-8">
          <div className="flex items-center gap-2 text-[12px] text-[#666B76]">
            <span className="inline-flex h-2 w-2 rounded-full bg-[#36C98F] shadow-[0_0_0_3px_rgba(54,201,143,0.10)]" aria-hidden="true" />
            <span>System operational</span>
          </div>
          <div className="flex items-center gap-3 text-[12px] text-[#7E848F]">
            <span className="hidden xl:inline">PlaquinhaSystem</span>
            <span className="h-3.5 w-px bg-[#272A31] hidden xl:inline-block" aria-hidden="true" />
            <span className="font-mono text-[#9296A1]">{user.email ?? ""}</span>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-8 min-w-0">
          <div className="container-page space-y-6 min-w-0">
            {missing.length > 0 ? (
              <Alert kind="warning" title="Configura??o incompleta do Supabase">
                Faltam vari?veis de ambiente: <span className="font-mono">{missing.join(", ")}</span>.
                O painel pode n?o funcionar corretamente at? configurar o <span className="font-mono">.env.local</span>.
              </Alert>
            ) : null}
            <PageTransition>{children}</PageTransition>
          </div>
        </main>
      </div>
    </div>
  );
}
