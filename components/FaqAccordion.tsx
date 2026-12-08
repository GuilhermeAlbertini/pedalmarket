import Link from "next/link";

export type FaqItem = {
  question: string;
  answer: React.ReactNode;
};

function ChevronDown() {
  return (
    <svg
      className="w-4 h-4 flex-shrink-0 transition-transform duration-200 group-open:rotate-180"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <div className="flex flex-col divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white overflow-hidden">
      {items.map(({ question, answer }) => (
        <details key={question} className="group">
          <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none text-sm font-bold text-[#0F172A] hover:text-[#C2600A] transition-colors select-none">
            {question}
            <ChevronDown />
          </summary>
          <div className="px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
            {answer}
          </div>
        </details>
      ))}
    </div>
  );
}

export const faqItems: FaqItem[] = [
  {
    question: "Como funciona o PedalMarket?",
    answer: (
      <>
        <p>
          O PedalMarket é um marketplace de classificados especializado em bikes. Vendedores publicam
          anúncios com fotos, especificações e número de WhatsApp. Compradores navegam pelos anúncios e
          entram em contato diretamente com o vendedor — sem intermediários, sem chat interno.
        </p>
        <p className="mt-3">
          A plataforma funciona como vitrine: conectamos quem quer vender com quem quer comprar, mas a
          negociação e o pagamento acontecem inteiramente entre as partes.
        </p>
      </>
    ),
  },
  {
    question: "Vocês intermediam o pagamento ou a entrega?",
    answer: (
      <p>
        Não. O PedalMarket{" "}
        <strong className="text-[#0F172A]">não participa da transação</strong> em nenhuma etapa. Não
        processamos pagamentos, não organizamos entrega e não retemos valores. Combinações de preço,
        forma de pagamento e logística são acordadas diretamente entre comprador e vendedor pelo WhatsApp.
        Recomendamos sempre preferir transações presenciais e verificar a condição da bike antes de pagar.
      </p>
    ),
  },
  {
    question: "Como entro em contato com o vendedor?",
    answer: (
      <p>
        Em cada anúncio há um botão{" "}
        <strong className="text-[#0F172A]">"Conversar no WhatsApp"</strong> que abre uma conversa direta
        com o vendedor, já com uma mensagem inicial pré-preenchida. Basta clicar e enviar — a conversa
        acontece no próprio WhatsApp, fora da plataforma.
      </p>
    ),
  },
  {
    question: "Por quanto tempo meu anúncio fica no ar?",
    answer: (
      <>
        <p>Depende do plano escolhido:</p>
        <ul className="mt-2 space-y-1 list-disc pl-5">
          <li>
            <strong className="text-[#0F172A]">Gratuito:</strong> 30 dias, renovável gratuitamente.
          </li>
          <li>
            <strong className="text-[#0F172A]">Destaque:</strong> 30 dias com posicionamento prioritário
            na listagem.
          </li>
          <li>
            <strong className="text-[#0F172A]">Loja:</strong> anúncios ativos enquanto a assinatura
            mensal estiver ativa, sem limite de prazo.
          </li>
        </ul>
        <p className="mt-3">
          Para remover um anúncio antes do prazo, entre em contato por{" "}
          <a href="mailto:contato@pedalmarket.com.br" className="text-[#C2600A] hover:text-[#C2600A] transition-colors">
            contato@pedalmarket.com.br
          </a>{" "}
          informando o ID do anúncio. Em breve disponibilizaremos o painel de gestão próprio.
        </p>
      </>
    ),
  },
  {
    question: "Vocês oferecem suporte para negociações?",
    answer: (
      <p>
        Não. Toda negociação é{" "}
        <strong className="text-[#0F172A]">direta entre comprador e vendedor via WhatsApp</strong> — o
        PedalMarket não tem acesso às conversas, não atua como mediador e{" "}
        <strong className="text-[#0F172A]">
          não presta atendimento para mediar disputas ou dúvidas sobre a transação
        </strong>
        . Se você tiver um problema, deve resolvê-lo diretamente com a outra parte. O PedalMarket pode
        remover anúncios que violem os{" "}
        <Link href="/termos-de-uso" className="text-[#C2600A] hover:text-[#C2600A] transition-colors">
          Termos de Uso
        </Link>
        , mas não intervém em negociações individuais.
      </p>
    ),
  },
  {
    question: "O que faço se encontrar um anúncio suspeito?",
    answer: (
      <p>
        Na página de cada anúncio há um link{" "}
        <strong className="text-[#0F172A]">"Reportar conteúdo inadequado"</strong> no rodapé da coluna
        de informações. Ao clicar, você abre um e-mail pré-preenchido para{" "}
        <a
          href="mailto:contato@pedalmarket.com.br"
          className="text-[#C2600A] hover:text-[#C2600A] transition-colors"
        >
          contato@pedalmarket.com.br
        </a>{" "}
        com o título e ID do anúncio. Nossa equipe avalia e pode remover o anúncio caso ele viole os{" "}
        <Link href="/termos-de-uso" className="text-[#C2600A] hover:text-[#C2600A] transition-colors">
          Termos de Uso
        </Link>
        .
      </p>
    ),
  },
  {
    question: "Posso anunciar qualquer tipo de bike?",
    answer: (
      <p>
        Sim. Aceitamos qualquer categoria: Road, TT/Triathlon, Gravel, Mountain Bike, Urbana, Infantil e
        outras. O único requisito é que o produto seja legal, verdadeiro e de propriedade do anunciante.
        Bicicletas furtadas ou com procedência duvidosa serão removidas sem aviso, conforme os{" "}
        <Link href="/termos-de-uso" className="text-[#C2600A] hover:text-[#C2600A] transition-colors">
          Termos de Uso
        </Link>
        .
      </p>
    ),
  },
  {
    question: "Preciso criar uma conta para anunciar?",
    answer: (
      <p>
        Atualmente não é necessário. Basta preencher o formulário de anúncio com os dados da bike e o
        número de WhatsApp. Em versões futuras, introduziremos autenticação para permitir gerenciamento
        de múltiplos anúncios e histórico de vendas.
      </p>
    ),
  },
  {
    question: "Como faço para remover ou editar meu anúncio?",
    answer: (
      <p>
        Para remoções ou edições urgentes, envie um e-mail para{" "}
        <a
          href="mailto:contato@pedalmarket.com.br"
          className="text-[#C2600A] hover:text-[#C2600A] transition-colors"
        >
          contato@pedalmarket.com.br
        </a>{" "}
        com o título e ID do anúncio. Em breve disponibilizaremos um painel de gestão
        para que o próprio anunciante possa editar e remover anúncios diretamente.
      </p>
    ),
  },
];
