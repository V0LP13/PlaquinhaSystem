"use client";

export default function Loading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-2">
        <div className="h-3 w-20 skeleton" />
        <div className="h-8 w-64 skeleton" />
        <div className="h-4 w-96 max-w-full skeleton" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-[14px] border border-[#272A31] bg-[#14161B] p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3 flex-1">
                <div className="h-3 w-24 skeleton" />
                <div className="h-8 w-16 skeleton" />
                <div className="h-3 w-20 skeleton" />
              </div>
              <div className="h-10 w-10 skeleton rounded-xl" />
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-[14px] border border-[#272A31] bg-[#14161B] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#1F2329]">
          <div className="h-4 w-40 skeleton" />
          <div className="h-3 w-64 skeleton mt-2" />
        </div>
        <div className="p-5 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 w-full skeleton" />
          ))}
        </div>
      </div>
      <span className="sr-only">Carregando dashboard...</span>
    </div>
  );
}
