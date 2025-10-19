# 🌍 Plataforma SaaS de Gestão Estratégica ESG

## 📋 Visão Geral

Plataforma completa para gestão estratégica ESG (Environmental, Social, Governance) nas empresas, contemplando diagnóstico, indicadores, ações, comitês, treinamentos, regulações e relatórios de sustentabilidade.

---

## 🎯 Módulos Principais

### 1. **Organizações**
Gerenciamento de empresas/clientes da plataforma.

**Endpoints:**
- `GET /api/organizations` - Listar organizações
- `GET /api/organizations/:id` - Detalhes da organização
- `POST /api/organizations` - Criar organização
- `PUT /api/organizations/:id` - Atualizar organização
- `DELETE /api/organizations/:id` - Deletar organização
- `GET /api/organizations/:id/dashboard` - Dashboard ESG completo

**Campos:**
- Nome, setor, porte (MICRO/SMALL/MEDIUM/LARGE/ENTERPRISE)
- País, website, descrição

---

### 2. **Diagnóstico ESG** 🔍

Módulo para levantamento de práticas ambientais, sociais e de governança.

**Endpoints:**
- `GET /api/esg-diagnostics` - Listar diagnósticos
- `GET /api/esg-diagnostics/:id` - Detalhes do diagnóstico
- `POST /api/esg-diagnostics` - Criar diagnóstico
- `PUT /api/esg-diagnostics/:id` - Atualizar diagnóstico
- `GET /api/esg-diagnostics/summary/:orgId` - Resumo por organização

**Funcionalidades:**
- ✅ Mapeamento por pilar (Ambiental, Social, Governança)
- ✅ Questões e respostas estruturadas
- ✅ Score de maturidade (0-100)
- ✅ Identificação de gaps
- ✅ Recomendações automáticas

**Status:** PENDING → IN_PROGRESS → COMPLETED → REVIEWED

---

### 3. **Indicadores ESG** 📈

Cadastro e acompanhamento de indicadores com frameworks globais.

**Endpoints:**
- `GET /api/esg-indicators` - Listar indicadores
- `GET /api/esg-indicators/:id` - Detalhes do indicador
- `POST /api/esg-indicators` - Criar indicador
- `PUT /api/esg-indicators/:id` - Atualizar indicador
- `POST /api/esg-indicators/:id/measurements` - Adicionar medição

**Frameworks Suportados:**
- **GRI** (Global Reporting Initiative)
- **SASB** (Sustainability Accounting Standards Board)
- **ODS** (Objetivos de Desenvolvimento Sustentável)
- **CDP** (Carbon Disclosure Project)
- **TCFD** (Task Force on Climate-related Financial Disclosures)
- **ISO** (ISO 14001, 26000, etc)
- **UNGC** (UN Global Compact)

**Funcionalidades:**
- ✅ Tracking de métricas por pilar ESG
- ✅ Metas e valores atuais
- ✅ Histórico de medições
- ✅ Priorização (LOW/MEDIUM/HIGH/CRITICAL)
- ✅ Frequência de monitoramento
- ✅ Responsável pelo indicador

**Exemplo de Indicadores:**
```
🌱 Ambiental:
- Emissões de CO2 (GRI 305-1)
- Consumo de energia renovável (SASB)
- Gestão de resíduos

👥 Social:
- Diversidade de gênero (GRI 405-1)
- Horas de treinamento
- Turnover
- Satisfação dos colaboradores

⚖️ Governança:
- Independência do conselho
- Transparência financeira
- Código de conduta
```

---

### 4. **Ações e Projetos ESG** 🎯

Gestão de iniciativas, projetos e ações de sustentabilidade.

**Endpoints:**
- `GET /api/esg-actions` - Listar ações
- `GET /api/esg-actions/:id` - Detalhes da ação
- `POST /api/esg-actions` - Criar ação
- `PUT /api/esg-actions/:id` - Atualizar ação
- `POST /api/esg-actions/:id/tasks` - Adicionar tarefa
- `PUT /api/esg-actions/:actionId/tasks/:taskId` - Atualizar tarefa

**Funcionalidades:**
- ✅ Vinculação com ODS (Objetivos de Desenvolvimento Sustentável)
- ✅ Gestão de tarefas e subtarefas
- ✅ Orçamento e tracking financeiro
- ✅ Mensuração de impacto
- ✅ Responsável e departamento
- ✅ Datas de início e término
- ✅ Status e prioridade

**Status:** PLANNED → IN_PROGRESS → ON_HOLD → COMPLETED → CANCELLED

**Exemplos de Ações:**
- 🌱 Programa de Energia Solar
- 👥 Programa de Diversidade & Inclusão
- ⚖️ Código de Conduta Empresarial
- 🌱 Gestão de Resíduos Zero

---

### 5. **Comitês ESG** 👥

Gestão de comitês interdepartamentais de ESG.

**Endpoints:**
- `GET /api/esg-committees` - Listar comitês
- `GET /api/esg-committees/:id` - Detalhes do comitê
- `POST /api/esg-committees` - Criar comitê
- `PUT /api/esg-committees/:id` - Atualizar comitê
- `POST /api/esg-committees/:id/meetings` - Adicionar reunião

**Funcionalidades:**
- ✅ Composição interdepartamental
- ✅ Liderança e membros
- ✅ Frequência de reuniões
- ✅ Atas de reuniões
- ✅ Decisões e próximos passos
- ✅ Agenda e pauta

**Exemplos:**
- Comitê de Sustentabilidade
- Comitê de Diversidade
- Comitê de Ética e Compliance

---

### 6. **Treinamentos ESG** 📚

Gestão de treinamentos e capacitação em ESG.

**Endpoints:**
- `GET /api/esg-trainings` - Listar treinamentos
- `GET /api/esg-trainings/:id` - Detalhes do treinamento
- `POST /api/esg-trainings` - Criar treinamento
- `PUT /api/esg-trainings/:id` - Atualizar treinamento
- `POST /api/esg-trainings/:id/enroll` - Inscrever participantes

**Tipos de Treinamento:**
- WORKSHOP (Presencial)
- ONLINE (EAD)
- SEMINAR (Seminário)
- CONFERENCE (Conferência)
- CERTIFICATION (Certificação)
- AWARENESS (Sensibilização)

**Funcionalidades:**
- ✅ Capacidade máxima
- ✅ Controle de inscrições
- ✅ Materiais didáticos
- ✅ Instrutor e duração
- ✅ Status (SCHEDULED/ONGOING/COMPLETED/CANCELLED)

---

### 7. **Regulações e Alertas** ⚖️

Monitoramento de leis, normas e certificações ESG.

**Endpoints:**
- `GET /api/esg-regulations` - Listar regulações
- `GET /api/esg-regulations/:id` - Detalhes da regulação
- `POST /api/esg-regulations` - Criar regulação
- `PUT /api/esg-regulations/:id` - Atualizar regulação
- `GET /api/esg-regulations/upcoming/:orgId` - Próximas regulações

**Tipos:**
- LAW (Lei)
- REGULATION (Regulamentação)
- STANDARD (Norma)
- CERTIFICATION (Certificação)
- GUIDELINE (Diretriz)
- BEST_PRACTICE (Boa Prática)

**Regiões:** BR, EU, US, Global

**Status:** PENDING → IN_ANALYSIS → IN_PROGRESS → COMPLIANT → NON_COMPLIANT

**Exemplos:**
- 🇪🇺 CSRD - Corporate Sustainability Reporting Directive
- 🇧🇷 Lei 14.611/2023 - Igualdade Salarial
- 🌍 ISO 14001:2015 - Gestão Ambiental

---

### 8. **Relatórios ESG** 📑

Geração e publicação de relatórios de sustentabilidade.

**Endpoints:**
- `GET /api/esg-reports` - Listar relatórios
- `GET /api/esg-reports/:id` - Detalhes do relatório
- `POST /api/esg-reports` - Criar relatório
- `PUT /api/esg-reports/:id` - Atualizar relatório
- `POST /api/esg-reports/:id/publish` - Publicar relatório
- `GET /api/esg-reports/generate/:orgId` - Gerar relatório automático

**Tipos:**
- MONTHLY (Mensal)
- QUARTERLY (Trimestral)
- SEMIANNUAL (Semestral)
- ANNUAL (Anual)
- SUSTAINABILITY (Sustentabilidade)
- IMPACT (Impacto)

**Status:** DRAFT → REVIEW → APPROVED → PUBLISHED

**Funcionalidades:**
- ✅ Geração automática com dados agregados
- ✅ Versionamento
- ✅ Export em PDF
- ✅ Frameworks (GRI, SASB, etc)
- ✅ Data de publicação

---

## 🚀 Como Usar

### 1. **Iniciar o Backend (API)**

```bash
# Certifique-se de que o Prisma Dev está rodando
npx prisma dev

# Em outro terminal, inicie a API
npm run dev:api
```

A API estará disponível em: `http://localhost:4000`

### 2. **Iniciar o Frontend**

```bash
npm run dev
```

O frontend estará disponível em: `http://localhost:3000`

### 3. **Popular Dados de Exemplo**

```bash
# Criar dados ESG de exemplo
npx tsx scripts/seed-esg-data.ts
```

---

## 🌐 Navegação

### **Dashboard Principal**
`http://localhost:3000/dashboard`

Clique em **🌍 ESG Dashboard** nas Ações Rápidas.

### **Dashboard ESG**
`http://localhost:3000/esg`

Visão geral com:
- Estatísticas por pilar (Ambiental, Social, Governança)
- Resumo de diagnósticos, indicadores, ações
- Regulações pendentes
- Links rápidos para todos os módulos

### **Módulos Específicos**

| Módulo | URL |
|--------|-----|
| Indicadores | `/esg/indicators` |
| Ações ESG | `/esg/actions` |
| Diagnósticos | `/esg/diagnostics` |
| Comitês | `/esg/committees` |
| Treinamentos | `/esg/trainings` |
| Regulações | `/esg/regulations` |
| Relatórios | `/esg/reports` |

---

## 📊 Dados de Exemplo

Após executar o seed, você terá:

- ✅ **1 Organização:** TRAe Tecnologia Sustentável LTDA
- ✅ **3 Diagnósticos** (1 por pilar ESG)
- ✅ **5 Indicadores** com metas e medições
- ✅ **4 Ações ESG** (2 em andamento, 1 planejada, 1 concluída)
- ✅ **2 Comitês** com reuniões
- ✅ **3 Treinamentos**
- ✅ **3 Regulações** (Brasil e Europa)
- ✅ **2 Relatórios**

---

## 🔧 Tecnologias Utilizadas

### **Backend**
- Node.js + Express + TypeScript
- PostgreSQL via Prisma ORM
- Zod (validação de dados)
- CORS habilitado
- Swagger UI (documentação automática)

### **Frontend**
- Next.js 15 + React 19
- TypeScript
- Tailwind CSS
- Client-side rendering (use client)

### **Banco de Dados**
- PostgreSQL (via Prisma Dev)
- 13 tabelas ESG
- Relações robustas
- Enums tipados

---

## 📦 Estrutura do Projeto

```
hr-portal-linkedin/
├── prisma/
│   └── schema.prisma          # Schema completo com modelos ESG
├── src/
│   ├── app/
│   │   ├── esg/               # Páginas ESG
│   │   │   ├── page.tsx       # Dashboard principal
│   │   │   ├── indicators/    # Indicadores
│   │   │   ├── actions/       # Ações ESG
│   │   │   ├── diagnostics/   # Diagnósticos (futuro)
│   │   │   ├── committees/    # Comitês (futuro)
│   │   │   ├── trainings/     # Treinamentos (futuro)
│   │   │   ├── regulations/   # Regulações (futuro)
│   │   │   └── reports/       # Relatórios (futuro)
│   │   └── dashboard/         # Dashboard RH
│   ├── models/
│   │   └── esg.ts             # Interfaces e schemas Zod
│   ├── routes/
│   │   ├── organizations.ts
│   │   ├── esg-diagnostics.ts
│   │   ├── esg-indicators.ts
│   │   ├── esg-actions.ts
│   │   ├── esg-committees.ts
│   │   ├── esg-trainings.ts
│   │   ├── esg-regulations.ts
│   │   └── esg-reports.ts
│   ├── server.ts              # Servidor Express
│   └── db/
│       └── prisma.ts          # Cliente Prisma
├── scripts/
│   └── seed-esg-data.ts       # Seed de dados exemplo
└── ESG-PLATFORM-GUIDE.md      # Este arquivo
```

---

## 🎨 Design e UX

### **Cores por Pilar**

| Pilar | Cor | Ícone |
|-------|-----|-------|
| Ambiental | Verde (emerald) | 🌱 |
| Social | Azul (blue) | 👥 |
| Governança | Roxo (purple) | ⚖️ |
| Integrado | Gradiente | 🌍 |

### **Status Colors**

| Status | Cor |
|--------|-----|
| COMPLETED | Verde |
| IN_PROGRESS | Azul |
| PLANNED | Amarelo |
| ON_HOLD | Laranja |
| CANCELLED | Vermelho |
| PENDING | Cinza |

### **Priority Colors**

| Prioridade | Cor |
|------------|-----|
| CRITICAL | Vermelho |
| HIGH | Laranja |
| MEDIUM | Amarelo |
| LOW | Verde |

---

## 🔐 Autenticação

A plataforma usa autenticação simplificada (sem senha):
- Login com qualquer nome
- Armazenamento em `localStorage`
- Sem expiração de sessão

---

## 📈 Benchmarking e Frameworks

### **GRI (Global Reporting Initiative)**
Padrão internacional de relatórios de sustentabilidade.

**Principais Indicadores:**
- GRI 305-1: Emissões diretas de GEE (Scope 1)
- GRI 405-1: Diversidade de gênero
- GRI 404-1: Horas médias de treinamento

### **SASB (Sustainability Accounting Standards Board)**
Foco em materialidade setorial financeira.

**Por Setor:**
- Tecnologia: SASB-TC-SI
- Finanças: SASB-FN-IB
- Energia: SASB-IF-LB

### **ODS (Objetivos de Desenvolvimento Sustentável)**
17 objetivos globais da ONU até 2030.

**Principais ODS:**
- ODS 7: Energia Limpa e Acessível
- ODS 8: Trabalho Decente e Crescimento Econômico
- ODS 12: Consumo e Produção Responsáveis
- ODS 13: Ação Contra a Mudança Global do Clima
- ODS 16: Paz, Justiça e Instituições Eficazes

---

## 🤖 Recursos Avançados (Futuro)

### **IA e Automação**
- 🤖 Recomendações inteligentes de melhorias
- 📊 Análise preditiva de indicadores
- 🔍 Detecção automática de gaps
- 📝 Geração automática de relatórios
- 🎯 Priorização baseada em impacto

### **Integrações**
- 📧 Notificações por email
- 📱 App mobile
- 📊 Power BI / Tableau
- 🔗 APIs de terceiros (GHG Protocol, CDP)

### **Gamificação**
- 🏆 Pontos e badges por ações concluídas
- 🎯 Desafios mensais
- 📈 Ranking de departamentos

---

## 🐛 Troubleshooting

### **Erro: Can't reach database server**
```bash
# Certifique-se de que o Prisma Dev está rodando
npx prisma dev
```

### **Erro: Failed to fetch**
```bash
# Verifique se a API está rodando
npm run dev:api

# Verifique se está em http://localhost:4000
curl http://localhost:4000/health
```

### **Página em branco**
- Abra o Console do navegador (F12)
- Verifique se há erros CORS
- Confirme que o backend está rodando

---

## 📞 Suporte e Contato

Para dúvidas, sugestões ou reportar bugs:

📧 Email: suporte@trae.tech  
🌐 Website: https://trae.tech  
📱 WhatsApp: +55 11 9xxxx-xxxx

---

## 🎉 Próximos Passos

1. ✅ Explorar o Dashboard ESG
2. ✅ Visualizar Indicadores e Ações
3. 🔜 Criar novos indicadores
4. 🔜 Cadastrar ações ESG personalizadas
5. 🔜 Gerar relatórios automáticos
6. 🔜 Configurar alertas de regulações

---

## 📜 Licença

Propriedade de **TRAe Tecnologia Sustentável LTDA**  
Todos os direitos reservados © 2024

---

**Desenvolvido com 💚 para um futuro mais sustentável**


