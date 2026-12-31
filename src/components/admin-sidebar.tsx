"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  QrCode,
  Printer,
  Settings,
  CreditCard,
  LogOut,
  Menu,
  X,
  Building2,
  Activity,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { signOutAction } from "@/app/(admin)/actions";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Management",
    items: [
      { href: "/placas", label: "Placas NFC / QR", icon: CreditCard },
      { href: "/estabelecimentos", label: "Estabelecimentos", icon: Building2 },
      { href: "/gerar-qr", label: "Gerador de QR", icon: QrCode },
      { href: "/impressao", label: "Impress?o", icon: Printer },
    ],
  },
  {
    label: "Analytics",
    items: [{ href: "/acessos", label: "Acessos", icon: Activity }],
  },
  {
    label: "System",
    items: [{ href: "/configuracoes", label: "Configura??es", icon: Settings }],
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(href + "/");
}

export function AdminSidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (mobileOpen) setMobileOpen(false);
  }

  const nav = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="px-5 pt-5 pb-5 border-b border-[#1E2127]">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-[10px] bg-[linear-gradient(180deg,#FF8A1E_0%,#F47700_100%)] text-white shadow-[0_0_0_1px_rgba(255,138,30,0.35),0_8px_20px_rgba(244,119,0,0.25)]">
            <QrCode className="h-[18px] w-[18px]" />
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-semibold tracking-[-0.01em] text-[#FAFAFA] leading-tight">
              Plaquinha
              <span className="text-[#F47700]">System</span>
            </p>
            <p className="text-[11px] text-[#6F757F] truncate mt-0.5">NFC + QR management</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666B76]">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={false}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors duration-150",
                        active
                          ? "bg-[rgba(244,119,0,0.10)] text-[#FAFAFA]"
                          : "text-[#9296A1] hover:bg-[#181B20] hover:text-[#EAEAEC]"
                      )}
                    >
                      {active ? (
                        <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-[#F47700]" />
                      ) : null}
                      <Icon
                        className={cn(
                          "h-4 w-4 transition-colors duration-150",
                          active ? "text-[#F47700]" : "text-[#717782] group-hover:text-[#A2A8B2]"
                        )}
                      />
                      <span className="flex-1 truncate">{item.label}</span>
                      {active ? <ChevronRight className="h-3.5 w-3.5 text-[#8A5A2B]" /> : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* Footer / account */}
      <div className="border-t border-[#1E2127] p-3">
        <div className="rounded-xl border border-[#23262D] bg-[#111318] px-3 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1C1F26] border border-[#2A2E36] text-[11px] font-semibold text-[#F47700]">
              {(userEmail || "A").slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] uppercase tracking-[0.1em] text-[#666B76] font-medium">Administrador</p>
              <p className="text-[12px] text-[#C9CDD5] truncate mt-0.5" title={userEmail}>
                {userEmail || "?"}
              </p>
            </div>
          </div>
          <form action={signOutAction} className="mt-3">
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] font-medium text-[#8F949D] hover:bg-[#1A1D23] hover:text-[#FAFAFA] transition-colors duration-150"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair da conta
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b border-[#1E2127] bg-[rgba(13,15,18,0.92)] backdrop-blur-md px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[linear-gradient(180deg,#FF8A1E_0%,#F47700_100%)] text-white shadow-[0_0_0_1px_rgba(255,138,30,0.35)]">
            <QrCode className="h-4 w-4" />
          </div>
          <span className="text-[14px] font-semibold tracking-[-0.01em] text-[#FAFAFA]">
            Plaquinha<span className="text-[#F47700]">System</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2B2F37] bg-[#14161B] text-[#C9CDD5] hover:bg-[#1A1D23] hover:text-white transition-colors"
          aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="lg:hidden fixed inset-0 z-50">
          <button
            aria-label="Fechar menu"
            className="absolute inset-0 bg-black/55"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[290px] bg-[#0D0F12] border-r border-[#1E2127] shadow-[0_20px_60px_rgba(0,0,0,0.5)] animate-fade-in">
            {nav}
          </div>
        </div>
      ) : null}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] lg:flex-col lg:fixed lg:inset-y-0 lg:border-r lg:border-[#1E2127] lg:bg-[#0D0F12] z-30">
        {nav}
      </aside>
    </>
  );
}
