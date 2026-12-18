import type { AIChatMessage } from '../types/kanban';

export interface AnalyzeEditalRequest {
  question: string;
  editalText: string;
  trText: string;
  consortiumName: string;
  cardTitle: string;
  editalFileName?: string;
  trFileName?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface AnalyzeEditalResponse {
  answer: string;
  mode: 'gemini' | 'simulation';
  model?: string;
  notice?: string;
  sources: string[];
}

interface WorkerSuccessPayload {
  answer: string;
  model?: string;
  sources?: string[];
}

interface WorkerErrorPayload {
  error?: string;
  code?: string;
  message?: string;
}

const API_ENDPOINT = import.meta.env.VITE_API_URL?.trim() || '/api/analyze-edital';

const STOP_WORDS = new Set([
  'a', 'o', 'as', 'os', 'um', 'uma', 'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos', 'nas',
  'por', 'para', 'com', 'sem', 'sobre', 'entre', 'que', 'qual', 'quais', 'como', 'onde', 'quando',
  'quanto', 'quantos', 'e', 'ou', 'mas', 'se', 'sao', 'ser', 'esta', 'este', 'essa', 'esse', 'ha',
  'tem', 'ter', 'foi', 'pelo', 'pela', 'ao', 'aos', 'naquela', 'neste', 'nesta', 'mais', 'menos',
]);

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s/.-]/g, ' ');
}

function expandDomainSynonyms(tokens: string[]): string[] {
  const expanded = new Set(tokens);
  const synonymMap: Record<string, string[]> = {
    pontuacao: ['pontos', 'pts', 'nota', 'criterios', 'tecnica', 'classificacao', 'peso'],
    criterios: ['pontuacao', 'pontos', 'nota', 'tecnica', 'peso'],
    equipe: ['profissionais', 'coordenador', 'engenheiro', 'especialista', 'minima', 'chave', 'dedicacao', 'anos'],
    prazo: ['prazos', 'meses', 'dias', 'cronograma', 'entrega', 'marcos', 'protocolo', 'execucao'],
    entregaveis: ['relatorio', 'relatorios', 'projeto', 'modelo', 'bim', 'boletins', 'laudos', 'entregavel'],
    atestado: ['atestados', 'cat', 'acervo', 'habilitacao', 'qualificacao', 'crea', 'comprovacao'],
    consorcio: ['consorcios', 'lider', 'participacao', 'empresas'],
    orcamento: ['valor', 'garantia', 'preco', 'referencia', 'bdi', 'sinapi', 'sicro'],
  };

  for (const token of tokens) {
    const extra = synonymMap[token];
    if (extra) {
      for (const word of extra) expanded.add(word);
    }
  }
  return Array.from(expanded);
}

interface ScoredPassage {
  sourceLabel: string;
  text: string;
  score: number;
}

/**
 * Modo de simulação inteligente local baseado em busca lexical ponderada sobre
 * o Edital e o Termo de Referência anexados ao card, para teste imediato
 * enquanto GEMINI_API_KEY não estiver ativa na Cloudflare Pages Function.
 */
function runLocalDocumentSimulation(
  req: AnalyzeEditalRequest,
  reasonNotice: string
): AnalyzeEditalResponse {
  const docs: Array<{ label: string; text: string }> = [];
  if (req.editalText.trim()) {
    docs.push({
      label: req.editalFileName ? `Edital (${req.editalFileName})` : 'Edital',
      text: req.editalText,
    });
  }
  if (req.trText.trim()) {
    docs.push({
      label: req.trFileName ? `Termo de Referência (${req.trFileName})` : 'Termo de Referência',
      text: req.trText,
    });
  }

  if (docs.length === 0) {
    return {
      mode: 'simulation',
      notice: reasonNotice,
      sources: [],
      answer:
        'Nenhum documento (**Edital** ou **Termo de Referência**) está anexado a esta tarefa no momento.\n\nVolte à aba **Detalhes & Documentos**, faça upload dos PDFs da licitação e pergunte novamente para consultar os trechos exatos.',
    };
  }

  const baseTokens = normalizeText(req.question)
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  const queryTokens = expandDomainSynonyms(baseTokens);

  const scoredPassages: ScoredPassage[] = [];

  for (const doc of docs) {
    const rawBlocks = doc.text
      .split(/\n{2,}|(?=^\d+\.\s)/m)
      .map((b) => b.trim())
      .filter((b) => b.length > 25);

    for (const block of rawBlocks) {
      const normalizedBlock = normalizeText(block);
      let score = 0;

      for (const token of baseTokens) {
        if (normalizedBlock.includes(token)) {
          score += 3;
        }
      }
      for (const token of queryTokens) {
        if (normalizedBlock.includes(token)) {
          score += 1;
        }
      }

      if (score > 0) {
        scoredPassages.push({
          sourceLabel: doc.label,
          text: block,
          score,
        });
      }
    }
  }

  scoredPassages.sort((a, b) => b.score - a.score);
  const topPassages = scoredPassages.slice(0, 3);
  const sources = Array.from(new Set(topPassages.map((p) => p.sourceLabel)));

  if (topPassages.length === 0) {
    return {
      mode: 'simulation',
      notice: reasonNotice,
      sources: docs.map((d) => d.label),
      answer: `Não encontrei menção direta aos termos da sua pergunta nos documentos anexados para **${req.consortiumName}**.\n\nTente perguntar usando termos técnicos presentes no Edital ou no TR (como *pontuação técnica*, *equipe mínima*, *CAT/acervo*, *prazos* ou *entregáveis*).`,
    };
  }

  const excerpts = topPassages
    .map((p, idx) => {
      const clipped = p.text.length > 720 ? `${p.text.slice(0, 720).trim()}…` : p.text;
      return `**${idx + 1}. Fonte: ${p.sourceLabel}**\n> ${clipped.replace(/\n/g, '\n> ')}`;
    })
    .join('\n\n');

  const answer = `### Análise baseada nos documentos anexados (${req.consortiumName})\n\nLocalizei os trechos mais relevantes no **Edital** e/ou **Termo de Referência** desta proposta:\n\n${excerpts}\n\n---\n*Dica: Ative a variável \`GEMINI_API_KEY\` na Cloudflare Pages Function (\`functions/api/analyze-edital.ts\`) para síntese generativa completa com **Gemini 2.5 Flash**.*`;

  return {
    mode: 'simulation',
    notice: reasonNotice,
    sources,
    answer,
  };
}

/**
 * Envia a consulta do engenheiro junto aos textos extraídos do Edital e Termo de Referência
 * para a Cloudflare Pages Function (/api/analyze-edital) que consome GEMINI_API_KEY no servidor.
 * Em ambiente local sem chave configurada, ativa automaticamente o modo de simulação inteligente.
 */
export async function analyzeEditalWithGemini(
  req: AnalyzeEditalRequest
): Promise<AnalyzeEditalResponse> {
  const trimmedEdital = req.editalText.slice(0, 120_000);
  const trimmedTr = req.trText.slice(0, 120_000);

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question: req.question,
        editalText: trimmedEdital,
        trText: trimmedTr,
        consortiumName: req.consortiumName,
        cardTitle: req.cardTitle,
        history: (req.history || []).slice(-6),
      }),
    });

    const contentType = response.headers.get('content-type') || '';

    if (response.ok && contentType.includes('application/json')) {
      const data = (await response.json()) as WorkerSuccessPayload;
      if (data.answer) {
        return {
          answer: data.answer,
          mode: 'gemini',
          model: data.model || 'gemini-2.5-flash',
          sources: data.sources || [
            ...(trimmedEdital ? ['Edital'] : []),
            ...(trimmedTr ? ['Termo de Referência'] : []),
          ],
        };
      }
    }

    if (contentType.includes('application/json')) {
      const errData = (await response.json()) as WorkerErrorPayload;
      if (response.status === 503 || errData.code === 'MISSING_GEMINI_API_KEY') {
        return runLocalDocumentSimulation(
          req,
          'GEMINI_API_KEY não configurada no servidor Cloudflare. Executando modo de simulação local sobre os documentos anexados.'
        );
      }
      return runLocalDocumentSimulation(
        req,
        errData.message ||
          `API retornou status ${response.status}. Alternando para busca inteligente local nos documentos.`
      );
    }

    return runLocalDocumentSimulation(
      req,
      'Endpoint /api/analyze-edital indisponível neste servidor estático local (npm run dev). Para ativar o Gemini 2.5 Flash real, faça deploy na Cloudflare Pages com GEMINI_API_KEY ou execute com Wrangler.'
    );
  } catch {
    return runLocalDocumentSimulation(
      req,
      'Cloudflare Function não detectada localmente. Modo de simulação inteligente ativado sobre o texto extraído do Edital e do Termo de Referência.'
    );
  }
}

export function buildChatHistoryPayload(
  messages: AIChatMessage[]
): Array<{ role: 'user' | 'assistant'; content: string }> {
  return messages.slice(-6).map((m) => ({
    role: m.role,
    content: m.content,
  }));
}
