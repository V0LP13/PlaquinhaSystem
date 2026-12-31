"use client";

export default function RootLoading() {
  return (
    <div className="min-h-screen bg-[#08090B] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 animate-fade-in">
        <div className="h-10 w-10 rounded-xl bg-[#1A1D23] border border-[#2A2E36] flex items-center justify-center">
          <div className="h-4 w-4 rounded-full border-2 border-[#3A3F4A] border-t-[#F47700] animate-spin" />
        </div>
        <p className="text-[13px] text-[#7E848F]">Carregando...</p>
      </div>
    </div>
  );
}
