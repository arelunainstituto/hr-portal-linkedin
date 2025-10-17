# Portal de RH (SaaS)

Projeto inicial de um SaaS de Recursos Humanos dentro desta pasta, para manter separado de projetos anteriores.

## Stack
- Next.js (App Router) + TypeScript
- Tailwind CSS
- ESLint
- (Opcional) Autenticação: Supabase / Clerk / NextAuth
- (Opcional) Banco de dados: Postgres + Prisma

## Estrutura
```
src/app/
  ├─ page.tsx            # Home com navegação inicial
  ├─ layout.tsx          # Layout base
  ├─ login/page.tsx      # Placeholder de login
  ├─ dashboard/page.tsx  # Página inicial do dashboard
  └─ funcionarios/page.tsx # Gestão de colaboradores (placeholder)
```

## Executar em desenvolvimento
```bash
npm install
npm run dev
```
Abra http://localhost:3000 no navegador.

## Variáveis de ambiente
Crie um arquivo `.env` baseado em `.env.example`.

- `AUTH_PROVIDER`: supabase | clerk | nextauth
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`: caso use Supabase
- `DATABASE_URL`: caso use Prisma com Postgres

## Próximos passos
- Definir provedor de autenticação
- Implementar modelo de multi-tenant (empresas/organizações)
- Configurar base de dados e migrations
- Páginas: Funcionários, Vagas, Processos (folha/férias/avaliações), Documentos
- Billing e assinaturas

## Deploy
Inicialmente desenvolvimento local. Futuro: Vercel (Web) + Base de dados gerenciada (Supabase/Neon/Railway).
