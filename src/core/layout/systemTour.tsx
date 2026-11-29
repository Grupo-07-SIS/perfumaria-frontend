import type { Step } from "react-joyride";
import { environment } from "../../environment";

export interface SystemTourStep extends Step {
  route: string;
  beforeTargetSelector?: string;
  compactTargetSelector?: string;
}

export interface SystemTourSection {
  id: string;
  title: string;
  description: string;
  steps: SystemTourStep[];
  subsections?: SystemTourSection[];
}

function tourStep(route: string, target: string, title: string, content: string, beforeTargetSelector?: string): SystemTourStep {
  return {
    route,
    target: `[data-tour="${target}"]`,
    title,
    content,
    beforeTargetSelector,
    disableBeacon: true,
    placement: "bottom",
  };
}

export function getSystemTourSections(isAdmin: boolean): SystemTourSection[] {
  const sections: SystemTourSection[] = [
    {
      id: "home",
      title: "Painel",
      description: "Visão geral e atalhos do seu perfil.",
      steps: [
        tourStep("/", "tour-home-heading", "Painel", "Este é o ponto de partida. A navegação lateral permite acessar as áreas liberadas para seu perfil."),
        {
          ...tourStep("/", "tour-sidebar-navigation", "Navegação lateral", "Estoque reúne os itens do catálogo e Vendas reúne o registro e o acompanhamento de pedidos. Em telas menores, use Abrir menu; com a barra recolhida, expanda-a para ver os submenus."),
          compactTargetSelector: '[data-tour="tour-mobile-navigation"]',
          placement: "right",
        },
        ...(isAdmin ? [
          tourStep("/", "tour-home-period", "Período", "Escolha um período ou use Personalizado para informar as datas e aplicar o filtro."),
          tourStep("/", "tour-home-kpis", "Indicadores", "Acompanhe vendas, faturamento, margem e vendas finalizadas por canal no período selecionado."),
          tourStep("/", "tour-home-charts", "Evolução do período", "Compare a quantidade de vendas e o faturamento por hora, dia ou mês."),
          tourStep("/", "tour-home-products", "Desempenho de produtos", "Veja os produtos mais vendidos e a distribuição da receita por categoria."),
          tourStep("/", "tour-home-operations", "Operação diária", "Acompanhe alertas de estoque e as vendas recentes; os atalhos levam às ações relacionadas."),
        ] : [tourStep("/", "tour-home-employee-actions", "Atalhos de trabalho", "Use estes atalhos para registrar uma venda ou acompanhar pedidos online.")]),
      ],
    },
    ...(isAdmin ? [
      {
        id: "products",
        title: "Estoque · Perfumes",
        description: "Catálogo, filtros e manutenção dos produtos.",
        steps: [
          tourStep("/estoque/produtos", "tour-products-header", "Perfumes", "Consulte os frascos inteiros e use a aba Fracionados para acessar os decants.", "[data-tour='tour-perfume-whole-tab']"),
          tourStep("/estoque/produtos", "tour-products-filters", "Filtros do estoque", "Pesquise por nome ou marca e refine a lista por categoria e status do estoque.", "[data-tour='tour-perfume-whole-tab']"),
          tourStep("/estoque/produtos", "tour-products-table", "Lista de perfumes", "Ordene as colunas, navegue pelas páginas e use as ações de edição ou inativação.", "[data-tour='tour-perfume-whole-tab']"),
        ],
      },
      {
        id: "categories",
        title: "Estoque · Categorias",
        description: "Organização e vínculos das categorias.",
        steps: [
          tourStep("/estoque/categorias", "tour-categories-header", "Categorias", "Cadastre e mantenha as categorias usadas para organizar os produtos."),
          tourStep("/estoque/categorias", "tour-categories-list", "Categorias cadastradas", "Confira os produtos vinculados e gerencie cada categoria pela tabela."),
        ],
      },
      {
        id: "price-export",
        title: "Estoque · Exportação de preços",
        description: "Fichas de preços em PDF e Excel.",
        steps: [
          tourStep("/estoque/exportacao", "tour-price-export-selection", "Selecionar preços", "Escolha perfumes e Body Splash com preços fracionados cadastrados."),
          tourStep("/estoque/exportacao", "tour-price-export-order", "Organizar as fichas", "Use as setas para definir a ordem dos produtos."),
          tourStep("/estoque/exportacao", "tour-price-export-preview", "Exportar preços", "Confira a prévia, escolha tabelas juntas ou separadas e exporte em PDF ou Excel."),
        ],
      },
    ] : []),
    {
      id: "decants",
      title: "Estoque · Perfumes fracionados",
      description: isAdmin ? "Preços e volumes dos frascos de decant." : "Consulte preços e volumes dos frascos de decant.",
      steps: [
        tourStep("/decants", "tour-decants-header", "Decants", isAdmin ? "Cadastre a tabela de preços dos frascos de decant vinculados a perfumes." : "Consulte os preços cadastrados dos frascos de decant vinculados a perfumes.", "[data-tour='tour-perfume-fractionated-tab']"),
        tourStep("/decants", "tour-decants-search", "Buscar decants", "Localize rapidamente um perfume vinculado à tabela de frascos.", "[data-tour='tour-perfume-fractionated-tab']"),
        tourStep("/decants", "tour-decants-table", "Preços por volume", isAdmin ? "Consulte e mantenha os preços de 2 ml, 3 ml, 5 ml e 10 ml." : "Consulte os preços de 2 ml, 3 ml, 5 ml e 10 ml para orientar a venda.", "[data-tour='tour-perfume-fractionated-tab']"),
      ],
    },
    {
      id: "body-splash",
      title: "Estoque · Body Splash",
      description: isAdmin ? "Frascos inteiros e preços fracionados." : "Consulte frascos inteiros e preços fracionados.",
      steps: [
        tourStep("/bodysplash", "tour-body-splash-tabs", "Body Splash", "Use as abas para alternar entre frascos inteiros e preços fracionados."),
        tourStep("/bodysplash", isAdmin ? "tour-products-filters" : "tour-body-splash-search", "Buscar frascos inteiros", isAdmin ? "Pesquise e filtre os Body Splash inteiros por categoria e status do estoque." : "Pesquise os Body Splash vendidos no frasco original.", "[data-tour='tour-body-splash-whole-tab']"),
        tourStep("/bodysplash", isAdmin ? "tour-products-table" : "tour-body-splash-stock", "Frascos inteiros", isAdmin ? "Consulte estoque, preços, custos e margem; use as ações para manter os cadastros." : "Consulte o estoque e o preço de venda dos Body Splash inteiros.", "[data-tour='tour-body-splash-whole-tab']"),
        tourStep("/bodysplash", "tour-body-splash-header", "Body Splash fracionado", isAdmin ? "Cadastre preços dos frascos fracionados." : "Consulte os preços dos frascos fracionados.", "[data-tour='tour-body-splash-fractionated-tab']"),
        tourStep("/bodysplash", "tour-body-splash-search", "Buscar Body Splash", "Filtre a lista pelo nome do produto vinculado.", "[data-tour='tour-body-splash-fractionated-tab']"),
        tourStep("/bodysplash", "tour-body-splash-table", "Preços por volumetria", "Consulte os preços de 10 ml, 15 ml, 20 ml, 25 ml e 30 ml.", "[data-tour='tour-body-splash-fractionated-tab']"),
      ],
    },
    {
      id: "sale",
      title: "Vendas · Registrar Venda",
      description: "Monte e confirme uma venda presencial ou online.",
      steps: [
        tourStep("/vendas/registrar", "tour-sales-header", "Registrar venda", "Monte uma venda presencial ou online. O formulário recalcula os valores conforme os itens e condições escolhidos."),
        tourStep("/vendas/registrar", "tour-sales-channel", "Canal da venda", "Escolha presencial ou online; para venda online, selecione WhatsApp ou Site."),
        tourStep("/vendas/registrar", "tour-sales-customer", "Cliente", "Vincule a venda a um cliente existente ou cadastre um novo cliente com CPF obrigatório."),
        tourStep("/vendas/registrar", "tour-sales-items", "Itens", "Pesquise produtos ou itens fracionados, escolha a apresentação e adicione ao carrinho."),
        tourStep("/vendas/registrar", "tour-sales-cart", "Carrinho", "Revise quantidades, preços e itens antes de concluir o registro."),
        tourStep("/vendas/registrar", "tour-sales-summary", "Resumo e confirmação", "Confira frete, desconto, pagamento e total antes de confirmar a venda."),
      ],
    },
    {
      id: "sales-history",
      title: "Vendas · Histórico de Vendas",
      description: "Consulta, filtros e detalhes de vendas.",
      steps: [
        tourStep("/vendas/historico", "tour-history-heading", "Histórico de vendas", "Consulte vendas registradas e acompanhe os totais do histórico."),
        tourStep("/vendas/historico", "tour-history-filters", "Filtros do histórico", "Pesquise por venda ou cliente e filtre por pagamento, tipo e status."),
        tourStep("/vendas/historico", "tour-history-results", "Resultados", "Revise os registros. Quando permitido, abra o recibo ou edite uma venda."),
      ],
    },
    {
      id: "online-orders",
      title: "Vendas · Pedidos Online",
      description: "Acompanhamento e ações dos pedidos digitais.",
      steps: [
        tourStep("/vendas/pedidos", "tour-orders-heading", "Pedidos online", "Acompanhe pedidos dos canais digitais, incluindo pendências e finalizações."),
        tourStep("/vendas/pedidos", "tour-orders-filters", "Filtros de pedidos", "Pesquise e filtre por status ou canal para localizar um pedido."),
        tourStep("/vendas/pedidos", "tour-orders-results", "Ações dos pedidos", isAdmin ? "Abra os detalhes, finalize ou desfaça pedidos e cancele quando necessário." : "Abra os detalhes e finalize pedidos pendentes. Desfazer ou cancelar pedidos é uma ação do administrador."),
      ],
    },
    ...(isAdmin ? [
      {
        id: "people-clients",
        title: "Gerenciamento · Clientes",
        description: "Busca, status e manutenção de clientes.",
        steps: [
          tourStep("/clientes", "tour-people-heading", "Gerenciamento", "Administre clientes, fornecedores e funcionários da organização."),
          tourStep("/clientes", "tour-people-tabs", "Abas de cadastro", "As abas separam os tipos de cadastro; o contador mostra a quantidade de cada grupo."),
          tourStep("/clientes", "tour-people-search", "Busca e status", "Pesquise clientes e filtre registros ativos, inativos ou todos.", "[data-tour='tour-people-tab-clients']"),
          tourStep("/clientes", "tour-people-results", "Clientes", "Consulte CPF, contatos, pedidos e status; as ações permitem editar, inativar ou reativar.", "[data-tour='tour-people-tab-clients']"),
        ],
      },
      {
        id: "people-suppliers",
        title: "Gerenciamento · Fornecedores",
        description: "Dados de contato e cadastro de fornecedores.",
        steps: [
          tourStep("/clientes", "tour-people-heading", "Fornecedores", "Use a aba Fornecedores para manter os dados das empresas fornecedoras."),
          tourStep("/clientes", "tour-people-tabs", "Abas de cadastro", "Alterne entre Clientes, Fornecedores e Funcionários."),
          tourStep("/clientes", "tour-people-search", "Busca de fornecedores", "Pesquise por razão social, CNPJ ou e-mail.", "[data-tour='tour-people-tab-suppliers']"),
          tourStep("/clientes", "tour-people-supplier-results", "Lista de fornecedores", "Consulte contato e endereço; as ações permitem editar ou remover um cadastro.", "[data-tour='tour-people-tab-suppliers']"),
        ],
      },
      {
        id: "people-employees",
        title: "Gerenciamento · Funcionários",
        description: "Acesso, perfil e manutenção da equipe.",
        steps: [
          tourStep("/clientes", "tour-people-heading", "Funcionários", "Use a aba Funcionários para administrar as contas de acesso da equipe."),
          tourStep("/clientes", "tour-people-tabs", "Abas de cadastro", "Alterne entre Clientes, Fornecedores e Funcionários."),
          tourStep("/clientes", "tour-people-search", "Busca da equipe", "Localize funcionários pelo nome ou e-mail.", "[data-tour='tour-people-tab-employees']"),
          tourStep("/clientes", "tour-people-employee-results", "Lista de funcionários", "Confira cargo e e-mail. Senhas nunca são exibidas; as ações permitem editar ou remover contas.", "[data-tour='tour-people-tab-employees']"),
        ],
      },
      {
        id: "settings-stock",
        title: "Configurações · Estoque",
        description: "Limite que define quando um produto fica crítico.",
        steps: [
          tourStep("/configuracoes", "tour-settings-heading", "Configurações", "Ajuste parâmetros operacionais e opções de segurança da conta."),
          tourStep("/configuracoes", "tour-settings-sections", "Seções", "Escolha entre configurações de estoque e segurança."),
          tourStep("/configuracoes", "tour-settings-stock", "Limite de estoque", "Produtos com quantidade positiva menor ou igual ao limite são considerados críticos.", "[data-tour='tour-settings-stock-tab']"),
        ],
      },
    ] : []),
    {
      id: "settings-security",
      title: "Configurações · Segurança",
      description: environment.features.securityQuestionsEnabled ? "Perguntas de segurança e dados de acesso da conta." : "Senha e e-mail de acesso da conta.",
      steps: [
        ...(environment.features.securityQuestionsEnabled ? [
          tourStep("/configuracoes", "tour-settings-questions", "Perguntas de segurança", "Cadastre três perguntas diferentes para recuperar sua senha. A senha atual confirma o cadastro.", "[data-tour='tour-settings-security-tab']"),
        ] : []),
        tourStep("/configuracoes", "tour-settings-password", "Alterar senha", "Confirme sua senha atual e defina uma nova senha com pelo menos seis caracteres.", "[data-tour='tour-settings-security-tab']"),
        tourStep("/configuracoes", "tour-settings-email", "Alterar e-mail", "Informe e confirme o novo e-mail; ao salvar, a sessão autenticada será renovada.", "[data-tour='tour-settings-security-tab']"),
      ],
    },
  ];

  const findSection = (id: string) => sections.find(section => section.id === id);
  const groupSections = (id: string, title: string, description: string, subsectionIds: string[]): SystemTourSection => {
    const subsections = subsectionIds.map(findSection).filter((section): section is SystemTourSection => Boolean(section));
    return {
      id,
      title,
      description,
      subsections,
      steps: subsections.flatMap(section => section.steps),
    };
  };

  const home = findSection("home");
  const groupedSections: SystemTourSection[] = home ? [home] : [];
  groupedSections.push(groupSections(
    "stock",
    "Estoque",
    isAdmin ? "Perfumes, Body Splash, categorias e exportação de preços." : "Consulte perfumes fracionados e Body Splash.",
    isAdmin ? ["products", "decants", "body-splash", "categories", "price-export"] : ["decants", "body-splash"],
  ));

  groupedSections.push(groupSections(
    "sales",
    "Vendas",
    isAdmin ? "Registro, histórico e pedidos online." : "Registro de vendas e pedidos online.",
    isAdmin ? ["sale", "sales-history", "online-orders"] : ["sale", "online-orders"],
  ));

  if (isAdmin) {
    groupedSections.push(groupSections("people", "Gerenciamento", "Clientes, fornecedores e funcionários.", ["people-clients", "people-suppliers", "people-employees"]));
  }
  groupedSections.push(groupSections(
    "settings",
    "Configurações",
    isAdmin ? "Parâmetros de estoque e segurança da conta." : "Segurança e dados de acesso da conta.",
    isAdmin ? ["settings-stock", "settings-security"] : ["settings-security"],
  ));

  return groupedSections;
}

export function getSystemTourSteps(isAdmin: boolean): SystemTourStep[] {
  return getSystemTourSections(isAdmin).flatMap(section => section.steps);
}
