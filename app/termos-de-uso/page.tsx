export const metadata = {
  title: "Termos de Uso",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-lg font-black mb-3 text-[#0F172A]">{title}</h2>
      <div className="text-slate-600 text-sm leading-relaxed space-y-3">{children}</div>
    </section>
  );
}

export default function TermosDeUsoPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-10">
        <h1 className="text-3xl sm:text-4xl font-black mb-2 text-[#0F172A]">Termos de Uso</h1>
        <p className="text-slate-500 text-sm">
          Última atualização: dezembro de 2026 (versão 2026-12). Ao utilizar o PedalMarket, você
          concorda com estes termos.
        </p>
      </div>

      <Section title="1. Aceitação dos Termos">
        <p>
          Ao acessar ou utilizar o PedalMarket, você confirma que leu,
          entendeu e concorda em cumprir estes Termos de Uso. Caso não
          concorde com qualquer parte destes termos, não utilize nossa
          plataforma.
        </p>
        <p>
          Estes termos podem ser atualizados periodicamente. O uso continuado
          da plataforma após alterações constitui aceitação dos novos termos.
        </p>
      </Section>

      <Section title="2. Elegibilidade e Maioridade Civil">
        <p>
          O uso do PedalMarket, incluindo a navegação, o cadastro e a
          publicação de anúncios, é permitido exclusivamente a pessoas físicas
          que tenham atingido a maioridade civil, nos termos do{" "}
          <strong className="text-[#0F172A]">art. 5.º do Código Civil
          Brasileiro (Lei nº 10.406/2002)</strong>, que fixa em{" "}
          <strong className="text-[#0F172A]">18 (dezoito) anos</strong> a
          plena capacidade civil.
        </p>
        <p>
          Ao publicar um anúncio ou se cadastrar na plataforma, o usuário
          declara, sob as penas da lei, que é maior de 18 anos e possui plena
          capacidade para praticar todos os atos da vida civil, assumindo
          inteira responsabilidade pelas informações prestadas.
        </p>
        <p>
          O PedalMarket reserva-se o direito de suspender preventivamente ou
          excluir definitivamente contas ou anúncios para os quais haja
          indício razoável de que pertencem ou foram publicados por pessoas
          menores de 18 anos, independentemente de notificação prévia, sem
          prejuízo das demais medidas cabíveis.
        </p>
      </Section>

      <Section title="3. Descrição do Serviço">
        <p>
          O PedalMarket é uma plataforma de classificados online especializada
          em bikes (bicicletas), que permite a vendedores publicar anúncios e
          a compradores encontrá-los.
        </p>
        <p>
          <strong className="text-[#0F172A]">
            O PedalMarket NÃO é parte da transação comercial entre comprador e
            vendedor.
          </strong>{" "}
          Não intermediamos pagamentos, não garantimos a qualidade dos produtos
          anunciados, não verificamos a identidade dos usuários e não somos
          responsáveis pela conclusão ou cancelamento de qualquer negociação.
        </p>
        <p>
          O contato entre as partes ocorre diretamente pelo WhatsApp informado
          pelo vendedor no anúncio.
        </p>
      </Section>

      <Section title="4. Cadastro e Responsabilidade do Usuário">
        <p>
          Nesta fase da plataforma, não há cadastro obrigatório. Ao publicar
          um anúncio, você declara que:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>É o proprietário legítimo do bem anunciado;</li>
          <li>As informações fornecidas são verdadeiras e precisas;</li>
          <li>Possui o direito de comercializar o produto;</li>
          <li>O produto não é fruto de roubo, furto ou qualquer ato ilícito.</li>
        </ul>
      </Section>

      <Section title="5. Publicação de Anúncios">
        <p>
          É proibido publicar anúncios com conteúdo falso, enganoso, ilegal ou
          que viole direitos de terceiros. O PedalMarket reserva-se o direito
          de remover, sem aviso prévio, anúncios que violem estes termos ou a
          legislação aplicável.
        </p>
        <p>
          Os planos pagos (Destaque e Loja) referem-se exclusivamente ao
          posicionamento e visibilidade dos anúncios na plataforma. O pagamento
          do plano não implica intermediação ou garantia da transação.
        </p>
      </Section>

      <Section title="6. Isenção de Responsabilidade">
        <p>
          O PedalMarket não se responsabiliza por eventuais prejuízos
          decorrentes de transações realizadas entre usuários da plataforma,
          incluindo, mas não se limitando a:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Produtos não entregues ou entregues em desacordo com o anúncio;</li>
          <li>Fraudes ou golpes aplicados por compradores ou vendedores;</li>
          <li>Disputas relativas ao preço, condição ou especificação do produto;</li>
          <li>Problemas decorrentes do meio de pagamento escolhido pelas partes.</li>
        </ul>
        <p>
          Recomendamos que compradores e vendedores adotem precauções ao
          negociar, como preferir transações presenciais, verificar a condição
          do produto antes da compra e utilizar formas de pagamento seguras.
        </p>
      </Section>

      <Section title="7. Planos e Pagamentos">
        <p>
          Os planos pagos (Destaque e Loja) conferem maior visibilidade ao
          anúncio dentro da plataforma. Nenhum valor cobrado pelo PedalMarket
          representa comissão sobre a venda do produto anunciado.
        </p>
        <p>
          Pagamentos de planos são processados por terceiros (a ser definido).
          O PedalMarket não armazena dados de cartão de crédito.
        </p>
      </Section>

      <Section title="8. Propriedade Intelectual">
        <p>
          O conteúdo da plataforma (marca, layout, código, textos) é
          propriedade do PedalMarket. As fotos e textos dos anúncios são de
          responsabilidade dos respectivos vendedores.
        </p>
      </Section>

      <Section title="9. Contato">
        <p>
          Dúvidas, denúncias de anúncios suspeitos ou solicitações podem ser
          enviadas para:{" "}
          <span className="text-[#C2600A]">contato@pedalmarket.com.br</span>{" "}
          (endereço ilustrativo — a ser configurado).
        </p>
      </Section>
    </div>
  );
}
