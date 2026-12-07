import type { Metadata } from "next";
import ReloadButton from "./ReloadButton";

export const metadata: Metadata = {
  title: "Sem conexão",
};

export default function OfflinePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      {/* Bike icon — simple inline SVG */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#1E3A5F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-24 h-24 opacity-60"
        aria-hidden="true"
      >
        <circle cx="5.5" cy="17.5" r="3.5" />
        <circle cx="18.5" cy="17.5" r="3.5" />
        <path d="M5.5 17.5 L10 8 L14 8 L18.5 17.5" />
        <path d="M10 8 L13 17.5" />
        <path d="M14 8 L16 6 L19 6" />
        <path d="M8 8 L11.5 8" />
        <circle cx="13" cy="17.5" r="1" fill="#1E3A5F" stroke="none" />
      </svg>

      <div className="max-w-sm space-y-2">
        <h1 className="text-2xl font-bold text-[#1E3A5F]">Você está offline</h1>
        <p className="text-[#64748B]">
          Verifique sua conexão e tente novamente.
        </p>
      </div>

      <ReloadButton />
    </main>
  );
}
