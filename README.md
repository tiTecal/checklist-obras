# Sistema de Checklists de Obras e Empreitadas (Engenharia)

Monorepo da plataforma corporativa de **Checklists de Atividades em Obras e Empreitadas (TECAL Engenharia)**, composta por:

- `api/` — API REST Node.js (CommonJS) + Express 5 + Prisma ORM (SQL Server) na porta `4568`
- `web/` — Painel Administrativo Next.js 16 (App Router) + React 19 + Tailwind v4 na porta `4445`
- `Android/` — Aplicativo Mobile Offline-First Kotlin + Jetpack Compose + Room + WorkManager (`com.tecal.engenhariaapp`)
- `web.config` — Configuração de Reverse Proxy do IIS (`engenharia.tecal.com.br`)

## Início Rápido — API (`api/`)

```powershell
cd api
npm install
npx prisma generate
npm run dev      # Inicia o servidor Express na porta 4568
npm test         # Executa os testes unitários e de integração (Jest)
```
