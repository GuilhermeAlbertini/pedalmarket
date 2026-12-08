import Link from "next/link";

const PRODUCT_LINKS = [
  { href: "/anuncios", label: "Ver anúncios" },
  { href: "/encontre-sua-bike", label: "Guia de compra" },
  { href: "/anunciar", label: "Anunciar bike" },
  { href: "/verificar", label: "Verificar serial" },
  { href: "/lojas", label: "Lojas parceiras" },
  { href: "/planos", label: "Planos" },
  { href: "/como-funciona", label: "Como funciona" },
];

const LEGAL_LINKS = [
  { href: "/faq", label: "Perguntas frequentes" },
  { href: "/termos-de-uso", label: "Termos de uso" },
  { href: "/politica-de-privacidade", label: "Política de privacidade" },
  { href: "/politica-de-cookies", label: "Política de cookies" },
  { href: "/privacidade/direitos", label: "Seus direitos (LGPD)" },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#1E3A5F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="sm:col-span-3 lg:col-span-2">
            <div className="font-black text-xl mb-3">
              <span className="text-[#F97316]">Pedal</span>
              <span className="text-white">Market</span>
            </div>
            <p className="text-white/60 text-sm leading-relaxed max-w-xs">
              Marketplace especializado em bikes. Compre e venda Road, TT,
              Gravel, MTB e mais — sem intermediários, sem comissão.
            </p>
          </div>

          {/* Produto */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-4">
              Produto
            </h3>
            <ul className="flex flex-col gap-2.5">
              {PRODUCT_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-white/60 hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-4">
              Legal
            </h3>
            <ul className="flex flex-col gap-2.5">
              {LEGAL_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-white/60 hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-white/40">
          <p>© 2026 PedalMarket. Todos os direitos reservados.</p>
          <p>O PedalMarket não intermedia a transação entre comprador e vendedor.</p>
        </div>
      </div>
    </footer>
  );
}
