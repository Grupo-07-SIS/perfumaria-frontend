# Modelo ArchiMate da perfumaria

## Visão e objetivo

A [visão em camadas](modelo-archimate.svg) relaciona responsabilidades de
negócio, processos apoiados pelo sistema, serviços e componentes de aplicação,
e o ambiente tecnológico conhecido. É uma visão resumida da arquitetura, não
um fluxo sequencial de atividades nem uma matriz completa de autorização.

O diagrama usa os elementos e relacionamentos da biblioteca ArchiMate para
PlantUML, com cores e ícones por camada. Para editar ou exportar novamente, abra
o [arquivo `.puml`](modelo-archimate.puml) em uma instalação com a biblioteca padrão
`archimate/Archimate`; a renderização não exige incluir arquivos remotos.

## Negócio

Os papéis são **Funcionário** e **Administrador**:

| Processo de negócio | Responsabilidade representada |
| --- | --- |
| Acessar e gerenciar conta pessoal | Ambos: acesso e configurações de segurança da própria conta. |
| Registrar venda | Ambos: registro de vendas presenciais ou online. |
| Tratar pedidos online | Ambos: consulta e tratamento de pedidos. |
| Gerenciar decants e body splash | Ambos: manutenção dos itens fracionados. |
| Gerenciar produtos, categorias e estoque | Administrador. |
| Gerenciar pessoas e configurações de estoque | Administrador: clientes, fornecedores, funcionários e limite de estoque. |
| Analisar histórico e indicadores | Administrador. O funcionário **não** acompanha os indicadores. |

O agrupamento da última linha é intencional: a rota do histórico e os
indicadores da tela inicial são administrativos no frontend atual. A tela
inicial continua acessível ao funcionário, mas mostra ações operacionais em
vez dos indicadores administrativos. As permissões de cada operação dependem
dos controles da aplicação e do backend e não são definidas pelo diagrama.

## Aplicação

Os serviços de aplicação são comportamentos disponibilizados aos processos de
negócio; sua realização pela **aplicação web** não significa que sejam sistemas
ou implantações independentes. O frontend utiliza o serviço de operações da API,
realizado pelo **backend da perfumaria**, para autenticação e operações de
negócio. A busca de endereço por CEP utiliza o serviço externo **ViaCEP**.

O serviço de acesso e conta reúne autenticação, recuperação de senha e
configurações pessoais, enquanto as configurações de estoque estão agrupadas
com a gestão administrativa. A comunicação com o backend usa HTTP ou HTTPS,
conforme a URL configurada; a consulta ao ViaCEP usa HTTPS.

## Tecnologia

O **navegador web**, modelado como *System Software*, realiza o serviço
tecnológico de execução usado pela aplicação web. React e TypeScript compõem o
frontend; Vite é utilizado na construção, e Axios em chamadas HTTP. O diagrama
não os apresenta como servidores ou nós de implantação.

O frontend configura uma URL de produção para o backend no Railway, mas isso,
por si só, não comprova a implantação atual. Banco de dados, servidores,
hospedagem do frontend e infraestrutura interna do backend não são detalhados
por falta de evidência suficiente neste repositório. O modelo não garante
persistência de todas as funcionalidades.

## Como ler os relacionamentos

- **Atribuição:** papel de negócio → processo sob sua responsabilidade.
- **Atendimento (serving):** serviço → processo ou componente que ele apoia.
- **Realização:** componente ou software de sistema → serviço que realiza.

As caixas que identificam as camadas são apenas agrupamentos visuais. As setas
não descrevem sequência de execução nem transferência de dados. O PlantUML é
uma representação gráfica: não é um arquivo ArchiMate Model Exchange para
importação de elementos e relações no Archi.

## Referências

- The Open Group, *ArchiMate 3.1 Reference Cards* (N190), PDF fornecido:
  páginas 4 e 8–12, para relacionamentos e elementos das três camadas.
- [Visão geral do ArchiMate — The Open Group](https://www.opengroup.org/archimate-forum/archimate-overview).
- [Documentação de diagramas ArchiMate — PlantUML](https://plantuml.com/archimate-diagram)
  e [biblioteca de macros Archimate-PlantUML](https://github.com/plantuml-stdlib/Archimate-PlantUML).
- [Rotas](../src/app/routes.ts), [painel inicial](../src/features/home/components/HomeView.tsx)
  e [configurações pessoais e de estoque](../src/features/settings/facade/useSettingsFacade.ts).
- Repositórios de [produtos](../src/features/products/repository/products.repository.ts),
  [decants](../src/features/decants/repository/decants.repository.ts),
  [vendas](../src/features/sales/repository/sales.repository.ts),
  [histórico](../src/features/sales-history/repository/sales-history.repository.ts),
  [pedidos online](../src/features/online-orders/repository/online-orders.repository.ts),
  [indicadores](../src/features/home/repository/dashboard.repository.ts) e
  [consulta de CEP](../src/features/people/repository/cep.repository.ts).
- [Cliente HTTP](../src/core/services/http-client.ts),
  [ambiente](../src/environment/index.ts) e [dependências](../package.json).
