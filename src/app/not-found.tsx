import Link from "next/link";
import { QrCode } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#08090B] text-[#FAFAFA] flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-6 animate-fade-in">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#14161B] border border-[#272A31] text-[#F47700]">
          <QrCode className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#7E848F]">404</p>
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">Página não encontrada</h1>
          <p className="text-[14px] text-[#9296A1] leading-relaxed">
            A página que você tentou acessar não existe ou foi movida.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-[#F47700] px-5 text-[13px] font-medium text-white hover:bg-[#FF8A1E] transition-colors"
        >
          Voltar ao dashboard
        </Link>
      </div>
    </div>
  );
}
