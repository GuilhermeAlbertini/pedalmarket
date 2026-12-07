import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description:
    "Entenda como o PedalMarket usa cookies para garantir o funcionamento da plataforma e, com seu consentimento, melhorar a sua experiência.",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-lg font-black mb-3 text-[#0F172A]">{title}</h2>
      <div className="text-slate-600 text-sm leading-relaxed space-y-3">{children}</div>
    </section>
  );
}

export default function PoliticaDeCookiesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-10">
        <h1 className="text-3xl sm:text-4xl font-black mb-2 text-[#0F172A]">Política de Cookies</h1>
        <p className="text-slate-500 text-sm">
          Última atualização: junho de 2026. Em conformidade com a LGPD e o
          Marco Civil da Internet.
        </p>
      </div>

      <Section title="1. O que são cookies?">
        <p>
          Cookies são pequenos arquivos de texto armazenados pelo seu navegador
          quando você visita um site. Eles permitem que a plataforma "lembre" de
          certas informações entre visitas, como preferências de navegação.
        </p>
      </Section>

      <Section title="2. Cookies que usamos">
        <p>
          Classificamos os cookies em duas categorias:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-[#0F172A]">Cookies essenciais:</strong> necessários
            para o funcionamento básico da plataforma — por exemplo, para manter
            o estado da sessão durante a navegação. Esses cookies não podem ser
            desativados sem comprometer o funcionamento do site.
          </li>
          <li>
            <strong className="text-[#0F172A]">Cookies analíticos (com consentimento):</strong>{" "}
            utilizados para entender como os visitantes interagem com o
            PedalMarket — páginas visitadas, tempo de permanência, origem do
            tráfego. Esses dados são agregados e anônimos. Somente ativados após
            consentimento explícito.
          </li>
        </ul>
        <p>
          Atualmente,{" "}
          <strong className="text-[#0F172A]">
            não utilizamos cookies de publicidade comportamental ou de rastreamento
            de terceiros
          </strong>
          .
        </p>
      </Section>

      <Section title="3. Cookies de terceiros">
        <p>
          O PedalMarket pode, futuramente, integrar serviços de análise de uso
          (ex.: Google Analytics ou similar). Quando isso ocorrer, atualizaremos
          esta política e solicitaremos novo consentimento.
        </p>
      </Section>

      <Section title="4. Como gerenciar cookies">
        <p>
          Você pode configurar seu navegador para recusar todos os cookies, aceitar
          apenas os essenciais ou ser notificado quando um cookie for enviado. Veja
          como fazer isso nos principais navegadores:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Chrome: Configurações → Privacidade e segurança → Cookies</li>
          <li>Firefox: Configurações → Privacidade e Segurança</li>
          <li>Safari: Preferências → Privacidade</li>
          <li>Edge: Configurações → Cookies e permissões do site</li>
        </ul>
        <p>
          Lembre-se que desativar cookies essenciais pode afetar o funcionamento
          da plataforma.
        </p>
      </Section>

      <Section title="5. Retenção">
        <p>
          Cookies de sessão são excluídos automaticamente ao fechar o navegador.
          Cookies persistentes têm validade máxima de 12 meses, após o qual são
          expirados e um novo consentimento pode ser solicitado.
        </p>
      </Section>

      <Section title="6. Contato">
        <p>
          Dúvidas sobre o uso de cookies:{" "}
          <a
            href="mailto:privacidade@pedalmarket.com.br"
            className="text-[#C2600A] hover:text-[#C2600A] transition-colors"
          >
            privacidade@pedalmarket.com.br
          </a>{" "}
          (endereço ilustrativo). Consulte também nossa{" "}
          <Link
            href="/politica-de-privacidade"
            className="text-[#C2600A] hover:text-[#C2600A] transition-colors"
          >
            Política de Privacidade
          </Link>
          .
        </p>
      </Section>
    </div>
  );
}
