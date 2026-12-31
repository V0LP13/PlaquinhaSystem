"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#08090B] text-[#FAFAFA] flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[rgba(240,82,82,0.10)] border border-[rgba(240,82,82,0.2)] text-[#F36A6A]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">Algo deu errado</h2>
          <p className="text-[14px] text-[#9296A1] leading-relaxed">
            Ocorreu um erro inesperado ao carregar esta página.
          </p>
          {error?.message ? (
            <p className="text-[12px] text-[#7E848F] font-mono bg-[#111318] border border-[#272A31] rounded-lg px-3 py-2 break-words">
              {error.message}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#F47700] px-5 text-[13px] font-medium text-white hover:bg-[#FF8A1E] transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          Tentar novamente
        </button>
      </div>
    </div>
  );
}
