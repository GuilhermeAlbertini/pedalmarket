export const metadata = {
  title: "Política de Privacidade",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-lg font-black mb-3 text-[#0F172A]">{title}</h2>
      <div className="text-slate-600 text-sm leading-relaxed space-y-3">{children}</div>
    </section>
  );
}

export default function PoliticaDePrivacidadePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-10">
        <h1 className="text-3xl sm:text-4xl font-black mb-2 text-[#0F172A]">
          Política de Privacidade
        </h1>
        <p className="text-slate-500 text-sm">
          Última atualização: dezembro de 2026 (versão 2026-12). Em conformidade
          com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018) e o
          Marco Civil da Internet (Lei nº 12.965/2014).
        </p>
      </div>

      <Section title="1. Quem somos e quem é o responsável">
        <p>
          O PedalMarket é uma plataforma de classificados de bikes, que conecta
          compradores e vendedores sem intermediar a transação financeira. O
          responsável pelo tratamento de dados pessoais é o operador da
          plataforma.
        </p>
        <p>
          <strong className="text-[#0F172A]">Encarregado de dados (DPO):</strong>{" "}
          Responsável pelo PedalMarket — contato via{" "}
          <a href="mailto:privacidade@pedalmarket.com.br" className="text-[#C2600A] hover:underline">
            privacidade@pedalmarket.com.br
          </a>
          .
        </p>
      </Section>

      <Section title="2. Dados que coletamos ativamente">
        <p>Ao publicar um anúncio, coletamos e armazenamos os seguintes dados:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong className="text-[#0F172A]">Número de WhatsApp</strong> —
            exibido publicamente no anúncio para contato do comprador
            (base legal: execução de contrato, LGPD art. 7, V);
          </li>
          <li>
            <strong className="text-[#0F172A]">Cidade e estado</strong> —
            exibidos publicamente no anúncio
            (base legal: execução de contrato, LGPD art. 7, V);
          </li>
          <li>
            <strong className="text-[#0F172A]">CPF do anunciante</strong> —
            coletado mas <em>nunca exibido publicamente</em>; armazenado
            exclusivamente para fins de prevenção à receptação e cooperação
            com autoridades mediante ordem judicial
            (base legal: legítimo interesse, LGPD art. 7, IX — prevenção
            à receptação, Art. 180 do Código Penal);
          </li>
          <li>
            <strong className="text-[#0F172A]">Número de série do item</strong> —
            exibido publicamente no anúncio como evidência de rastreabilidade;
          </li>
          <li>
            <strong className="text-[#0F172A]">Endereço IP do anunciante</strong> —
            registrado no momento da submissão do anúncio
            (base legal: obrigação legal, Marco Civil da Internet art. 15 —
            LGPD art. 7, II);
          </li>
          <li>
            <strong className="text-[#0F172A]">Timestamp de submissão e histórico
            de consentimento</strong> — data, hora e versão dos termos aceitos no
            momento do cadastro do anúncio
            (base legal: consentimento, LGPD art. 7, I).
          </li>
        </ul>
        <p>
          <strong className="text-[#0F172A]">Não coletamos dados de pagamento.</strong>{" "}
          Transações entre comprador e vendedor são realizadas fora da
          plataforma, sem nossa participação.
        </p>
      </Section>

      <Section title="3. Finalidade e base legal por dado">
        <ul className="list-disc pl-5 space-y-1">
          <li>
            WhatsApp, cidade, estado, fotos e dados do anúncio →
            <em> publicação e exibição do anúncio</em>
            (execução de contrato — art. 7, V);
          </li>
          <li>
            IP do anunciante e timestamp →
            <em> cumprimento da obrigação legal</em> de registro de acesso
            (MCI art. 15 — art. 7, II);
          </li>
          <li>
            CPF do anunciante →
            <em> prevenção à receptação e cooperação judicial</em>
            (legítimo interesse — art. 7, IX);
          </li>
          <li>
            Histórico de consentimento →
            <em> comprovação de aceite dos termos</em>
            (consentimento — art. 7, I; art. 8, §5).
          </li>
        </ul>
        <p>
          Não utilizamos dados para publicidade comportamental de terceiros
          nem os comercializamos.
        </p>
      </Section>

      <Section title="4. Compartilhamento de dados">
        <p>O PedalMarket não vende dados pessoais. Podemos compartilhá-los:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Por exigência legal ou ordem judicial (neste caso, CPF e IP podem
              ser fornecidos a autoridades competentes);</li>
          <li>Com provedores de serviço essenciais (hospedagem, infraestrutura),
              sob contrato de confidencialidade.</li>
        </ul>
        <p>
          O WhatsApp exibido nos anúncios é fornecido e autorizado pelo próprio
          vendedor e é visível publicamente a todos que acessam a plataforma.
        </p>
      </Section>

      <Section title="5. Cookies, dados de navegação e cache do Service Worker">
        <p>
          Utilizamos cookies essenciais para o funcionamento da plataforma
          (preferências de consentimento, sessão administrativa). Você pode
          desativar cookies nas configurações do navegador, o que pode afetar
          algumas funcionalidades.
        </p>
        <p>
          <strong className="text-[#0F172A]">5.1 Cache do Service Worker (PWA)</strong>
        </p>
        <p>
          O PedalMarket é distribuído como um Progressive Web App (PWA). Para
          possibilitar o uso offline e melhorar o desempenho, a plataforma
          registra um Service Worker no navegador do usuário, que armazena
          automaticamente em cache no próprio dispositivo os seguintes tipos
          de dados:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong className="text-[#0F172A]">Arquivos estáticos</strong> —
            arquivos JavaScript, CSS e imagens necessários para o
            funcionamento da interface;
          </li>
          <li>
            <strong className="text-[#0F172A]">Páginas previamente visitadas</strong> —
            respostas de páginas acessadas pelo usuário, armazenadas para
            exibição sem conexão com a internet.
          </li>
        </ul>
        <p>
          Esses dados residem exclusivamente no dispositivo do usuário e não
          são transmitidos a servidores do PedalMarket. O cache é utilizado
          para (i) permitir o acesso à plataforma em situações de conectividade
          reduzida ou ausente e (ii) reduzir o tempo de carregamento em visitas
          subsequentes.
        </p>
        <p>
          <strong className="text-[#0F172A]">Base legal:</strong> legítimo
          interesse do controlador na melhoria de desempenho (LGPD art. 7,
          IX), complementado pelo consentimento manifestado pelo usuário no
          momento da instalação do aplicativo (LGPD art. 7, I). O usuário
          pode limpar o cache a qualquer momento por meio das configurações
          do navegador ou do sistema operacional (Configurações → Aplicativos
          → PedalMarket → Limpar cache, ou equivalente).
        </p>
        <p>
          <strong className="text-[#0F172A]">5.2 Métricas de instalação do PWA</strong>
        </p>
        <p>
          A plataforma poderá coletar o registro anonimizado de eventos
          relacionados ao prompt de instalação do aplicativo — especificamente,
          se o usuário optou por instalar ou dispensar o instalador do PWA.
          Esse dado é utilizado exclusivamente para melhoria do produto, não
          está associado a qualquer identificador pessoal e será retido por
          prazo não superior a <strong>12 (doze) meses</strong>, após o qual
          será anonimizado ou descartado de forma segura.
          Base legal: legítimo interesse do controlador (LGPD art. 7, IX).
        </p>
      </Section>

      <Section title="6. Seus direitos (LGPD — art. 18)">
        <p>Você tem direito a:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Confirmação e acesso aos seus dados;</li>
          <li>Correção de dados incompletos ou incorretos;</li>
          <li>Exclusão dos dados tratados com base em consentimento;</li>
          <li>Portabilidade dos dados (quando aplicável);</li>
          <li>Revogação do consentimento a qualquer momento.</li>
        </ul>
        <p>
          Para exercer esses direitos, acesse{" "}
          <a href="/privacidade/direitos" className="text-[#C2600A] hover:underline">
            /privacidade/direitos
          </a>{" "}
          ou envie um e-mail para{" "}
          <a href="mailto:privacidade@pedalmarket.com.br" className="text-[#C2600A] hover:underline">
            privacidade@pedalmarket.com.br
          </a>
          . Responderemos em até <strong>15 dias úteis</strong>.
        </p>
      </Section>

      <Section title="7. Retenção de dados">
        <p>
          Mantemos os dados pelo tempo necessário para a finalidade do
          tratamento:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong className="text-[#0F172A]">Logs de IP e timestamp de submissão</strong>:
            mínimo de <strong>6 meses</strong>, conforme exigido pelo Marco
            Civil da Internet (art. 15, §1);
          </li>
          <li>
            <strong className="text-[#0F172A]">Dados do anúncio</strong>:
            pelo período de vigência do plano contratado e até 90 dias após
            o encerramento;
          </li>
          <li>
            <strong className="text-[#0F172A]">CPF do anunciante</strong>:
            pelo mesmo período do log de IP, para fins de cooperação judicial.
          </li>
        </ul>
      </Section>

      <Section title="8. Alterações nesta política">
        <p>
          Reservamo-nos o direito de atualizar esta política. Alterações
          significativas serão comunicadas via aviso na plataforma. A versão
          vigente é sempre identificada pela data abaixo do título.
        </p>
      </Section>

      <Section title="9. Contato">
        <p>
          Dúvidas sobre privacidade ou proteção de dados:{" "}
          <a href="mailto:privacidade@pedalmarket.com.br" className="text-[#C2600A] hover:underline">
            privacidade@pedalmarket.com.br
          </a>
        </p>
      </Section>
    </div>
  );
}
