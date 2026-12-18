# EngFlow Proposal

Plataforma SaaS visual (estilo Trello) focada em **propostas técnicas de engenharia, consórcios e licitações públicas**, pronta para deploy na **Cloudflare Pages / Workers** via GitHub.

## Stack Técnica
- **Frontend:** React 18 + TypeScript + Vite
- **Design System:** Tailwind CSS (tema escuro profissional *Slate & Cobalt*)
- **Ícones:** `lucide-react`
- **Drag and Drop:** `@dnd-kit/core` + `@dnd-kit/sortable` (colunas e cards)
- **Extração de PDF no navegador:** `pdfjs-dist` com worker empacotado localmente pelo Vite
- **IA (Serverless Edge):** Cloudflare Pages Function (`functions/api/analyze-edital.ts`) consumindo a API REST oficial do **Google Gemini (`gemini-2.5-flash`)** com chave protegida no servidor

## Desenvolvimento Local

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
```

A saída estática é gerada em `dist/`.

## Deploy na Cloudflare Pages (via GitHub)

1. Conecte o repositório no **Cloudflare Dashboard > Workers & Pages > Create > Pages**.
2. Configure o build:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Em **Settings > Variables and Secrets**, adicione a variável secreta de servidor:
   - `GEMINI_API_KEY` = sua chave do Google AI Studio
4. A função `functions/api/analyze-edital.ts` será publicada automaticamente em `/api/analyze-edital`.

> **Teste imediato sem chave:** Enquanto `GEMINI_API_KEY` não estiver configurada, o Assistente IA exibe instruções claras e executa um modo de simulação inteligente baseado em busca textual ponderada diretamente no Edital e no Termo de Referência anexados ao card.

## Persistência & Evolução para Supabase
- Todo o estado do quadro é persistido automaticamente em `localStorage`, com suporte a **Exportar Backup JSON** e **Importar JSON**.
- A camada abstraída em `src/services/storageRepository.ts` (`IBoardRepository` + `SupabaseBoardRepository`) já está estruturada para migração futura para **Supabase** (Auth, Postgres e Storage de PDFs) sem reescrever os componentes de interface.
