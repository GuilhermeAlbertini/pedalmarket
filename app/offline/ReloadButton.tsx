"use client";

export default function ReloadButton() {
  return (
    <button
      onClick={() => window.location.reload()}
      className="rounded-lg bg-[#F97316] px-6 py-2.5 font-semibold text-white hover:bg-orange-500 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
    >
      Tentar novamente
    </button>
  );
}
