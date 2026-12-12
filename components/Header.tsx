"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { categoryGroups } from "@/lib/data/categories";
import { useSession } from "next-auth/react";

const NAV_LINKS = [
  { href: "/anuncios", label: "Anúncios" },
  { href: "/lojas", label: "Lojas" },
  { href: "/encontre-sua-bike", label: "Guia de compra" },
  { href: "/planos", label: "Planos" },
  { href: "/como-funciona", label: "Como funciona" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catsOpen, setCatsOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const megaLeaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();
  const { data: session } = useSession();

  function closeMobile() {
    setMobileOpen(false);
    setCatsOpen(false);
  }

  function openMega() {
    if (megaLeaveTimer.current) clearTimeout(megaLeaveTimer.current);
    setMegaOpen(true);
  }

  function scheduleMegaClose() {
    megaLeaveTimer.current = setTimeout(() => setMegaOpen(false), 120);
  }

  return (
    <header className="sticky top-0 z-50 bg-[#1E3A5F] backdrop-blur-sm border-b border-white/10 relative">
      {/* Top bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex h-14 items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="font-black text-xl tracking-tight flex-shrink-0" onClick={closeMobile}>
          <span className="text-[#F97316]">Pedal</span>
          <span className="text-white">Market</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-5 text-sm text-white/70">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`px-1 py-2 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E3A5F] rounded ${
                pathname === href ? "text-white font-semibold" : ""
              }`}
            >
              {label}
            </Link>
          ))}

          {/* Categorias trigger */}
          <button
            onMouseEnter={openMega}
            onMouseLeave={scheduleMegaClose}
            className={`flex items-center gap-1 px-1 py-2 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded ${
              megaOpen ? "text-white" : ""
            }`}
            aria-expanded={megaOpen}
            aria-haspopup="true"
            aria-controls="mega-menu"
          >
            Categorias
            <svg
              className={`w-3.5 h-3.5 transition-transform duration-150 ${megaOpen ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center">
            {session?.user ? (
              <Link
                href="/minha-conta"
                className="text-white/70 hover:text-white text-sm px-3 py-2 transition-colors rounded"
              >
                Minha conta
              </Link>
            ) : (
              <Link
                href="/entrar"
                className="text-white/70 hover:text-white text-sm px-3 py-2 transition-colors rounded"
              >
                Entrar
              </Link>
            )}
          </div>
          <Link
            href="/anunciar"
            className="bg-[#F97316] text-white font-bold text-sm px-4 h-11 flex items-center rounded-lg hover:bg-[#EA6C04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E3A5F] transition-colors whitespace-nowrap"
          >
            <span className="hidden sm:inline">Anunciar minha bike</span>
            <span className="sm:hidden">Anunciar</span>
          </Link>

          {/* Hamburger — mobile only */}
          <button
            className="sm:hidden flex items-center justify-center w-11 h-11 rounded-lg border border-white/20 text-white/70 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            {mobileOpen ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* ── Desktop mega menu ─────────────────────────────────────────────────── */}
      {megaOpen && (
        <div
          id="mega-menu"
          className="hidden sm:block absolute left-0 right-0 top-full border-b border-slate-200 bg-white shadow-xl z-40"
          onMouseEnter={openMega}
          onMouseLeave={scheduleMegaClose}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            <div className="grid grid-cols-4 gap-8">
              {categoryGroups.map((group) => (
                <div key={group.slug}>
                  <Link
                    href={`/categorias/${group.slug}`}
                    onClick={() => setMegaOpen(false)}
                    className="flex items-center gap-2 font-black text-sm text-[#1E3A5F] hover:text-[#C2600A] transition-colors mb-3"
                  >
                    {group.name}
                  </Link>
                  <ul className="flex flex-col gap-1.5">
                    {group.subcategories.map((sub) => (
                      <li key={sub.slug}>
                        <Link
                          href={`/categorias/${sub.slug}`}
                          onClick={() => setMegaOpen(false)}
                          className="text-xs text-slate-500 hover:text-[#1E3A5F] transition-colors leading-relaxed"
                        >
                          {sub.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Mobile dropdown ───────────────────────────────────────────────────── */}
      {mobileOpen && (
        <nav
          id="mobile-menu"
          className="sm:hidden absolute left-0 right-0 top-14 bg-[#1E3A5F] border-b border-white/10 py-3 px-4 flex flex-col gap-1 max-h-[calc(100svh-3.5rem)] overflow-y-auto"
        >
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={closeMobile}
              className={`px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                pathname === href
                  ? "bg-white/10 text-white"
                  : "text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              {label}
            </Link>
          ))}

          {/* Categorias accordion */}
          <div>
            <button
              onClick={() => setCatsOpen((v) => !v)}
              aria-expanded={catsOpen}
              aria-controls="mobile-cats"
              className="w-full flex items-center justify-between px-3 py-3 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              Categorias
              <svg
                className={`w-4 h-4 transition-transform duration-150 ${catsOpen ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {catsOpen && (
              <div id="mobile-cats" className="mt-1 flex flex-col gap-3 pl-3 pb-2">
                {categoryGroups.map((group) => (
                  <div key={group.slug}>
                    <Link
                      href={`/categorias/${group.slug}`}
                      onClick={closeMobile}
                      className="flex items-center gap-2 px-3 py-3 rounded-lg text-sm font-bold text-white hover:bg-white/10 transition-colors"
                    >
                      {group.name}
                    </Link>
                    <div className="flex flex-col gap-0.5 pl-4">
                      {group.subcategories.map((sub) => (
                        <Link
                          key={sub.slug}
                          href={`/categorias/${sub.slug}`}
                          onClick={closeMobile}
                          className="px-3 py-3 rounded-lg text-xs text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Legal / LGPD */}
          <div className="mt-2 pt-2 border-t border-white/10">
            <Link
              href="/politica-de-privacidade#direitos-lgpd"
              onClick={closeMobile}
              className="px-3 py-3 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors block"
            >
              Meus Direitos (LGPD)
            </Link>
            {session?.user ? (
              <Link
                href="/minha-conta"
                onClick={closeMobile}
                className="px-3 py-3 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors block"
              >
                Minha conta
              </Link>
            ) : (
              <Link
                href="/entrar"
                onClick={closeMobile}
                className="px-3 py-3 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors block"
              >
                Entrar
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
