"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  {
    label: "Início",
    href: "/",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    label: "Anúncios",
    href: "/anuncios",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    label: "Favoritos",
    href: "/meus-anuncios",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
  },
];

export default function BottomNav() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-end justify-around h-14">
        {/* Início */}
        <Link
          href={tabs[0].href}
          className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full"
        >
          <span
            className={`transition-colors ${
              isActive(tabs[0].href) ? "text-[#C2600A]" : "text-slate-400"
            }`}
          >
            {tabs[0].icon}
          </span>
          <span
            className={`text-[10px] transition-colors ${
              isActive(tabs[0].href)
                ? "text-[#C2600A] font-medium"
                : "text-slate-400"
            }`}
          >
            {tabs[0].label}
          </span>
        </Link>

        {/* Anúncios */}
        <Link
          href={tabs[1].href}
          className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full"
        >
          <span
            className={`transition-colors ${
              isActive(tabs[1].href) ? "text-[#C2600A]" : "text-slate-400"
            }`}
          >
            {tabs[1].icon}
          </span>
          <span
            className={`text-[10px] transition-colors ${
              isActive(tabs[1].href)
                ? "text-[#C2600A] font-medium"
                : "text-slate-400"
            }`}
          >
            {tabs[1].label}
          </span>
        </Link>

        {/* Anunciar CTA — raised center button */}
        <div className="flex flex-col items-center justify-end flex-1 h-full pb-2">
          <Link
            href="/anunciar"
            aria-label="Anunciar"
            className="flex items-center justify-center w-11 h-11 rounded-full bg-[#F97316] -mt-4 shadow-md"
          >
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </Link>
        </div>

        {/* Favoritos */}
        <Link
          href={tabs[2].href}
          className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full"
        >
          <span
            className={`transition-colors ${
              isActive(tabs[2].href) ? "text-[#C2600A]" : "text-slate-400"
            }`}
          >
            {tabs[2].icon}
          </span>
          <span
            className={`text-[10px] transition-colors ${
              isActive(tabs[2].href)
                ? "text-[#C2600A] font-medium"
                : "text-slate-400"
            }`}
          >
            {tabs[2].label}
          </span>
        </Link>
      </div>
    </nav>
  );
}
