# Sistema de Design - Plataforma de Gerenciamento n8n

## Paleta de Cores

### Cores Primárias
- **Azul Principal**: #2563EB (para elementos principais e CTAs)
- **Azul Escuro**: #1E40AF (para navegação e headers)
- **Azul Claro**: #DBEAFE (para backgrounds e estados hover)

### Cores Secundárias
- **Verde Sucesso**: #10B981 (para status ativos e confirmações)
- **Vermelho Erro**: #EF4444 (para status inativos e erros)
- **Amarelo Aviso**: #F59E0B (para alertas e notificações)
- **Cinza Neutro**: #6B7280 (para textos secundários)

### Cores de Background
- **Branco**: #FFFFFF (background principal)
- **Cinza Claro**: #F9FAFB (background secundário)
- **Cinza Médio**: #F3F4F6 (divisores e bordas)

## Tipografia

### Fonte Principal
- **Família**: Inter, system-ui, sans-serif
- **Pesos**: 400 (Regular), 500 (Medium), 600 (Semibold), 700 (Bold)

### Hierarquia de Tamanhos
- **H1 (Título Principal)**: 32px, peso 700
- **H2 (Título de Seção)**: 24px, peso 600
- **H3 (Subtítulo)**: 20px, peso 600
- **Body Large**: 16px, peso 400
- **Body Regular**: 14px, peso 400
- **Body Small**: 12px, peso 400
- **Caption**: 11px, peso 500

## Componentes de Interface

### Botões
- **Primário**: Background azul principal, texto branco, border-radius 8px
- **Secundário**: Background transparente, borda azul principal, texto azul
- **Sucesso**: Background verde, texto branco
- **Perigo**: Background vermelho, texto branco

### Cards
- **Background**: Branco
- **Borda**: 1px solid #E5E7EB
- **Border-radius**: 12px
- **Shadow**: 0 1px 3px rgba(0, 0, 0, 0.1)
- **Padding**: 24px

### Status Indicators
- **Ativo**: Badge verde com texto "ACTIVE"
- **Inativo**: Badge cinza com texto "INACTIVE"
- **Em Execução**: Badge azul com texto "RUNNING"
- **Erro**: Badge vermelho com texto "ERROR"

### Navegação
- **Sidebar**: Background azul escuro, largura 240px
- **Itens de Menu**: Padding 12px 16px, border-radius 8px
- **Estado Ativo**: Background azul claro, texto azul escuro
- **Estado Hover**: Background azul médio

## Layout e Espaçamento

### Grid System
- **Container**: Max-width 1200px, margin auto
- **Gutter**: 24px entre colunas
- **Breakpoints**: 
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px

### Espaçamento
- **XS**: 4px
- **SM**: 8px
- **MD**: 16px
- **LG**: 24px
- **XL**: 32px
- **2XL**: 48px

## Iconografia

### Estilo
- **Tipo**: Outline icons (Heroicons ou Lucide)
- **Tamanho Padrão**: 20px
- **Tamanho Pequeno**: 16px
- **Tamanho Grande**: 24px
- **Cor**: Herda do elemento pai ou cinza neutro

### Ícones Principais
- Dashboard: 📊
- Workflows: ⚡
- Credenciais: 🔐
- Métricas: 📈
- Configurações: ⚙️
- Usuários: 👤

## Estados Interativos

### Hover
- **Botões**: Escurecer 10% da cor base
- **Cards**: Elevar shadow para 0 4px 6px rgba(0, 0, 0, 0.1)
- **Links**: Sublinhado e mudança de cor

### Focus
- **Outline**: 2px solid azul principal
- **Offset**: 2px

### Disabled
- **Opacidade**: 50%
- **Cursor**: not-allowed

## Responsividade

### Mobile (< 768px)
- Sidebar colapsada em menu hambúrguer
- Cards em coluna única
- Padding reduzido para 16px
- Fonte ligeiramente menor

### Tablet (768px - 1024px)
- Sidebar visível mas mais estreita (200px)
- Cards em 2 colunas
- Manter hierarquia de fontes

### Desktop (> 1024px)
- Layout completo
- Sidebar fixa de 240px
- Cards em 3-4 colunas conforme necessário
- Máximo aproveitamento do espaço

