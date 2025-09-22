
# Detalhes da API do n8n

## Autenticação

Para instâncias self-hosted do n8n, a autenticação da API é realizada através de chaves de API (API Keys). Essas chaves são geradas dentro da própria interface do n8n, na seção `Settings > n8n API`.

### Geração da Chave de API:
1.  Fazer login no n8n.
2.  Navegar para `Settings > n8n API`.
3.  Selecionar `Create an API key`.
4.  Definir um `Label` (rótulo) e um `Expiration` (tempo de expiração) para a chave.
5.  Copiar a `My API Key` gerada. Esta chave será utilizada para autenticar as chamadas à API.

### Utilização da Chave de API:

A chave de API deve ser enviada em cada requisição à API do n8n através de um cabeçalho HTTP (`HTTP Header`) com o nome `X-N8N-API-KEY`.

**Exemplo de requisição (cURL):**

```bash
curl -X 'GET' \
  '<N8N_HOST>:<N8N_PORT>/<N8N_PATH>/api/v<version-number>/workflows?active=true' \
  -H 'accept: application/json' \
  -H 'X-N8N-API-KEY: sua_chave_api_aqui'
```

**Observações:**
*   Chaves de API não-empresariais (non-enterprise) têm acesso total a todos os recursos e capacidades da conta.
*   Para instâncias empresariais, é possível limitar o acesso da chave através de `Scopes`.





## Endpoints da API

A API do n8n oferece diversos endpoints para gerenciar diferentes aspectos da plataforma. Para esta solução, os principais endpoints de interesse são:

### Workflows

Os endpoints de `Workflow` permitem gerenciar os fluxos de trabalho do n8n. Isso inclui:
*   **GET /workflows**: Obter todos os fluxos de trabalho.
*   **GET /workflows/{id}**: Obter um fluxo de trabalho específico por ID.
*   **POST /workflows**: Criar um novo fluxo de trabalho.
*   **PUT /workflows/{id}**: Atualizar um fluxo de trabalho existente.
*   **DELETE /workflows/{id}**: Excluir um fluxo de trabalho.
*   **POST /workflows/{id}/activate**: Ativar um fluxo de trabalho.
*   **POST /workflows/{id}/deactivate**: Desativar um fluxo de trabalho.

### Credenciais

Os endpoints de `Credential` permitem gerenciar as credenciais utilizadas pelos fluxos de trabalho. Isso inclui:
*   **GET /credentials**: Obter todas as credenciais.
*   **GET /credentials/{id}**: Obter uma credencial específica por ID.
*   **POST /credentials**: Criar uma nova credencial.
*   **PUT /credentials/{id}**: Atualizar uma credencial existente.
*   **DELETE /credentials/{id}**: Excluir uma credencial.

### Execuções

Os endpoints de `Execution` permitem monitorar e gerenciar as execuções dos fluxos de trabalho. Isso inclui:
*   **GET /executions**: Obter todas as execuções.
*   **GET /executions/{id}**: Obter uma execução específica por ID.
*   **GET /executions?workflowId={workflowId}**: Obter execuções de um fluxo de trabalho específico.
*   **POST /executions/{id}/stop**: Parar uma execução em andamento.

Estes endpoints serão a base para a construção do painel administrativo, permitindo a gestão completa dos fluxos, variáveis de produção (através da atualização de fluxos ou credenciais) e o monitoramento das métricas de execução.




## Melhores Práticas para Painéis Administrativos e Dashboards de Métricas

Para garantir que a plataforma seja intuitiva e eficaz, é crucial seguir as melhores práticas de design para painéis administrativos e dashboards de métricas. As principais diretrizes incluem:

### 1. Foco no Usuário e Objetivos Claros
*   **Entender o Usuário:** Projetar a interface com base nas necessidades e objetivos dos usuários finais. Quem usará o painel? Quais informações são mais importantes para eles?
*   **Definir KPIs:** Antes de construir o dashboard, identificar os Indicadores Chave de Performance (KPIs) que realmente importam para o negócio. Isso evita a sobrecarga de informações.

### 2. Simplicidade e Clareza
*   **Menos é Mais:** Evitar a sobrecarga visual. Um dashboard eficaz geralmente não inclui mais de 5 ou 6 cartões na visualização inicial. Priorizar a exibição de dados essenciais.
*   **Layout Intuitivo:** Organizar os elementos de forma lógica e hierárquica. Agrupar informações relacionadas e usar espaços em branco para melhorar a legibilidade.
*   **Visualizações Apropriadas:** Escolher os tipos de gráficos e visualizações mais adequados para cada tipo de dado (e.g., gráficos de linha para tendências, barras para comparações).

### 3. Interatividade e Personalização
*   **Filtros e Drill-downs:** Permitir que os usuários filtrem dados e aprofundem-se em detalhes específicos. Isso oferece flexibilidade e controle sobre as informações exibidas.
*   **Personalização:** Se possível, oferecer opções para que os usuários personalizem o layout do dashboard ou os KPIs exibidos, adaptando-o às suas preferências.

### 4. Consistência e Feedback
*   **Consistência Visual:** Manter uma paleta de cores, tipografia e estilo visual consistentes em toda a plataforma para uma experiência coesa.
*   **Feedback Visual:** Fornecer feedback claro sobre as ações do usuário e o status dos fluxos (e.g., indicadores de sucesso/falha, progresso de execução).

### 5. Desempenho e Responsividade
*   **Carregamento Rápido:** Otimizar o desempenho para garantir que o painel e os dashboards carreguem rapidamente, mesmo com grandes volumes de dados.
*   **Responsividade:** Garantir que a interface seja totalmente responsiva e funcione bem em diferentes dispositivos (desktops, tablets, celulares).

Ao seguir essas práticas, a plataforma será não apenas funcional, mas também agradável e eficiente para o gerenciamento dos fluxos n8n.



## Escolha da Stack Tecnológica

Para o desenvolvimento da plataforma, a escolha da stack tecnológica é fundamental para garantir escalabilidade, manutenibilidade e uma boa experiência de desenvolvimento. Considerando os requisitos de um painel administrativo e dashboard de métricas, as seguintes opções são recomendadas:

### Backend: Flask (Python)

**Vantagens:**
*   **Simplicidade e Leveza:** Flask é um microframework Python, o que o torna ideal para aplicações de médio porte e APIs RESTful. É fácil de aprender e configurar.
*   **Ecossistema Python:** Acesso a uma vasta gama de bibliotecas Python para diversas finalidades, incluindo manipulação de dados, segurança e integração com outros serviços.
*   **Comunidade Ativa:** Possui uma comunidade grande e ativa, o que facilita a busca por suporte e recursos.
*   **Controle:** Oferece mais flexibilidade e controle sobre a estrutura do projeto, permitindo adaptar a solução às necessidades específicas.

**Considerações:**
*   Para cenários de altíssima concorrência e operações assíncronas intensivas, Node.js pode apresentar melhor desempenho. No entanto, para um painel administrativo, Flask é mais do que suficiente.

### Frontend: React (JavaScript)

**Vantagens:**
*   **Popularidade e Ecossistema:** React é um dos frameworks JavaScript mais populares, com uma comunidade enorme e um ecossistema rico em bibliotecas e ferramentas (e.g., React Admin, Ant Design, Material-UI) que aceleram o desenvolvimento de interfaces complexas como dashboards.
*   **Componentização:** Facilita a construção de interfaces de usuário complexas através de componentes reutilizáveis, o que melhora a manutenibilidade e escalabilidade do código.
*   **Desempenho:** Utiliza um Virtual DOM para otimizar as atualizações da interface, resultando em uma experiência de usuário fluida.
*   **Flexibilidade:** Permite a integração com diversas bibliotecas de visualização de dados (e.g., D3.js, Recharts) para a criação de dashboards interativos.

**Considerações:**
*   A curva de aprendizado pode ser um pouco mais acentuada para iniciantes em comparação com Vue.js, mas a vasta quantidade de recursos e a demanda do mercado compensam.

### Banco de Dados: PostgreSQL

**Vantagens:**
*   **Robustez e Confiabilidade:** PostgreSQL é um sistema de gerenciamento de banco de dados relacional (RDBMS) maduro, conhecido por sua confiabilidade, integridade de dados e recursos avançados.
*   **Suporte a JSON:** Oferece excelente suporte a dados JSON, o que pode ser útil para armazenar configurações de fluxos ou variáveis de forma flexível.
*   **Extensibilidade:** Possui uma arquitetura extensível, permitindo a adição de funcionalidades através de extensões.
*   **Open Source:** É um software de código aberto, o que reduz custos e oferece flexibilidade.

**Considerações:**
*   A escolha de um banco de dados NoSQL (como MongoDB) poderia ser considerada para maior flexibilidade em esquemas de dados, mas para a estrutura de gerenciamento de fluxos e credenciais, um banco de dados relacional oferece maior consistência e integridade.

Esta combinação de tecnologias oferece um equilíbrio entre simplicidade de desenvolvimento, desempenho e flexibilidade para construir uma plataforma robusta e intuitiva.



## Arquitetura Inicial da Plataforma

Com base nas análises realizadas, a arquitetura inicial da plataforma será composta pelos seguintes componentes:

### 1. Frontend (React)

*   **Tecnologia:** React.js
*   **Função:** Interface do usuário para o painel administrativo, dashboard de métricas, gerenciamento de variáveis e credenciais.
*   **Comunicação:** Interagirá com o Backend (Flask) via requisições HTTP (RESTful API).
*   **Bibliotecas:** Utilizará bibliotecas de componentes UI (e.g., Ant Design, Material-UI) e bibliotecas de visualização de dados (e.g., Recharts, D3.js) para os dashboards.

### 2. Backend (Flask)

*   **Tecnologia:** Flask (Python)
*   **Função:** Servirá como a API central da plataforma, gerenciando a lógica de negócios, autenticação de usuários, persistência de dados e comunicação com o n8n e serviços externos.
*   **Endpoints:** Exporá endpoints RESTful para o Frontend para:
    *   Gerenciamento de usuários e permissões.
    *   Gerenciamento de fluxos (listar, ativar/desativar, atualizar variáveis).
    *   Gerenciamento de credenciais (armazenamento seguro e integração com n8n).
    *   Coleta e agregação de métricas de execução do n8n.
*   **Comunicação com n8n:** Fará requisições HTTP para a API do n8n (self-hosted) utilizando a chave de API.

### 3. Banco de Dados (PostgreSQL)

*   **Tecnologia:** PostgreSQL
*   **Função:** Armazenará dados da plataforma, incluindo:
    *   Informações de usuários e suas permissões.
    *   Configurações de variáveis de produção para os fluxos.
    *   Dados de métricas de execução dos fluxos do n8n.
    *   Informações sobre as credenciais (metadados, referências, mas não as credenciais sensíveis diretamente, que serão gerenciadas pelo n8n ou um sistema de segredos).
*   **Acesso:** O Backend (Flask) acessará o banco de dados através de um ORM (Object-Relational Mapper) como SQLAlchemy.

### 4. n8n (Instância Existente)

*   **Tecnologia:** n8n (self-hosted via Docker)
*   **Função:** Execução dos fluxos de automação.
*   **Integração:** A plataforma se comunicará com a API do n8n para:
    *   Listar e obter detalhes de fluxos.
    *   Ativar/desativar fluxos.
    *   Atualizar variáveis dentro dos fluxos (via atualização do fluxo ou credenciais).
    *   Obter dados de execução para o dashboard de métricas.

### Fluxo de Dados e Interações:

1.  O usuário interage com o **Frontend (React)**.
2.  O Frontend faz requisições para o **Backend (Flask)**.
3.  O Backend:
    *   Acessa o **Banco de Dados (PostgreSQL)** para persistir/recuperar dados da plataforma.
    *   Faz requisições para a **API do n8n** para gerenciar fluxos, credenciais e obter métricas.
4.  O n8n executa os fluxos e, quando necessário, interage com **Serviços Externos** (Google, Evolution, etc.) utilizando as credenciais configuradas.

Esta arquitetura modular permitirá o desenvolvimento independente do frontend e backend, facilitando a manutenção e a escalabilidade futura da plataforma.



## Requisitos Funcionais e Não Funcionais

Para garantir o sucesso da plataforma, é fundamental definir claramente os requisitos funcionais (o que a plataforma deve fazer) e não funcionais (como a plataforma deve funcionar).

### Requisitos Funcionais

1.  **Gerenciamento de Fluxos:**
    *   Listar todos os fluxos do n8n (ativos e inativos).
    *   Visualizar detalhes de cada fluxo (nome, status, descrição, variáveis configuradas).
    *   Ativar e desativar fluxos.
    *   Atualizar variáveis de produção associadas a fluxos (e.g., tipo, tempo de follow-up).
    *   Pesquisar e filtrar fluxos por nome, status ou tags.

2.  **Gerenciamento de Credenciais:**
    *   Listar todas as credenciais configuradas no n8n.
    *   Visualizar detalhes das credenciais (tipo, nome).
    *   Associar credenciais a fluxos específicos.
    *   Permitir a configuração de novas credenciais (Google, Evolution, etc.) de forma simplificada, enviando-as para o n8n.

3.  **Dashboard de Métricas:**
    *   Exibir métricas de execução dos fluxos (número de execuções, sucesso/falha, tempo médio de execução).
    *   Visualizar gráficos de tendências de execução ao longo do tempo.
    *   Filtrar métricas por fluxo, período de tempo e status de execução.
    *   Exibir fluxos ativos e seu status atual.

4.  **Painel Administrativo:**
    *   Interface intuitiva e fácil de usar.
    *   Sistema de autenticação e autorização de usuários.
    *   Gerenciamento de usuários (criação, edição, exclusão).
    *   Notificações sobre o status dos fluxos (e.g., falhas de execução).

### Requisitos Não Funcionais

1.  **Desempenho:**
    *   A plataforma deve carregar rapidamente (tempo de resposta inferior a 2 segundos para a maioria das operações).
    *   O dashboard de métricas deve ser atualizado em tempo real ou com um atraso mínimo.

2.  **Segurança:**
    *   Todas as comunicações entre frontend, backend e n8n devem ser criptografadas (HTTPS).
    *   As credenciais do n8n e de serviços externos devem ser armazenadas de forma segura.
    *   A plataforma deve ser resistente a ataques comuns (SQL Injection, XSS, CSRF).
    *   Controle de acesso baseado em função (RBAC) para diferentes níveis de usuário.

3.  **Usabilidade:**
    *   Interface de usuário limpa, moderna e intuitiva.
    *   Navegação clara e consistente.
    *   Mensagens de erro e feedback claros para o usuário.

4.  **Escalabilidade:**
    *   A arquitetura deve permitir o crescimento futuro em termos de número de fluxos, usuários e volume de dados.
    *   Capacidade de lidar com um aumento no número de execuções de fluxos.

5.  **Manutenibilidade:**
    *   Código bem documentado e organizado.
    *   Fácil de depurar e estender.
    *   Utilização de padrões de design e boas práticas de desenvolvimento.

6.  **Confiabilidade:**
    *   Alta disponibilidade da plataforma.
    *   Mecanismos de tratamento de erros e recuperação.

7.  **Compatibilidade:**
    *   Compatível com os navegadores modernos.
    *   Responsivo para diferentes tamanhos de tela (desktop e mobile).

Estes requisitos servirão como guia para o desenvolvimento da plataforma, garantindo que ela atenda às expectativas do usuário e ofereça uma solução robusta e eficiente para a automação de fluxos n8n.

