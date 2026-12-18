/**
 * Cloudflare Pages Function — POST /api/analyze-edital
 *
 * Recebe a pergunta do engenheiro + texto extraído do Edital e do Termo de Referência
 * e consulta a API REST oficial do Google Gemini (gemini-2.5-flash) no servidor,
 * mantendo a variável de ambiente `GEMINI_API_KEY` 100% protegida fora do frontend.
 *
 * Configuração na Cloudflare Pages:
 * Dashboard > Workers & Pages > engflow-proposal > Settings > Variables and Secrets
 * Adicione o segredo: GEMINI_API_KEY = sua_chave_google_ai_studio
 */

interface Env {
  GEMINI_API_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

interface AnalyzePayload {
  question?: string;
  editalText?: string;
  trText?: string;
  consortiumName?: string;
  cardTitle?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

interface GeminiCandidatePart {
  text?: string;
}

interface GeminiApiResponse {
  candidates?: Array<{
    content?: {
      parts?: GeminiCandidatePart[];
    };
  }>;
  error?: {
    message?: string;
  };
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const apiKey = context.env?.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return jsonResponse(
      {
        code: 'MISSING_GEMINI_API_KEY',
        error: 'GEMINI_API_KEY não configurada no ambiente Cloudflare.',
        message:
          'Configure a variável secreta GEMINI_API_KEY em Cloudflare Pages > Settings > Environment Variables (ou em .dev.vars com Wrangler) para ativar o Gemini 2.5 Flash.',
      },
      503
    );
  }

  let payload: AnalyzePayload;
  try {
    payload = (await context.request.json()) as AnalyzePayload;
  } catch {
    return jsonResponse({ error: 'Corpo JSON inválido na requisição.' }, 400);
  }

  const question = (payload.question || '').trim();
  const editalText = (payload.editalText || '').trim().slice(0, 140_000);
  const trText = (payload.trText || '').trim().slice(0, 140_000);
  const consortiumName = (payload.consortiumName || 'Proponente não informada').trim();
  const cardTitle = (payload.cardTitle || 'Proposta Técnica').trim();

  if (!question) {
    return jsonResponse({ error: 'O campo "question" é obrigatório.' }, 400);
  }

  if (!editalText && !trText) {
    return jsonResponse(
      {
        error:
          'Nenhum texto de Edital ou Termo de Referência foi enviado. Anexe ao menos um PDF antes de consultar a IA.',
      },
      400
    );
  }

  const systemInstruction = [
    'Você é o Assistente Técnico de Licitações e Engenharia do EngFlow Proposal.',
    'Responda em Português (Brasil) com rigor técnico, clareza executiva e formatação em Markdown (listas, negritos e tabelas quando útil).',
    'REGRA OBRIGATÓRIA DE GROUNDING: Baseie sua resposta EXCLUSIVAMENTE no conteúdo do EDITAL e do TERMO DE REFERÊNCIA fornecidos no contexto abaixo.',
    'Sempre cite explicitamente se a informação veio do [Edital] ou do [Termo de Referência], indicando itens/cláusulas quando disponíveis.',
    'Se a informação solicitada NÃO constar nos documentos fornecidos, declare claramente que não consta nos documentos anexados e não invente dados, valores, prazos ou exigências.',
  ].join('\n');

  const documentContext = [
    `PROPOSTA TÉCNICA: ${cardTitle}`,
    `CONSÓRCIO / EMPRESA PROPONENTE: ${consortiumName}`,
    '',
    '================ INÍCIO DO EDITAL ================',
    editalText || '[Edital não anexado a esta tarefa]',
    '================= FIM DO EDITAL ==================',
    '',
    '========= INÍCIO DO TERMO DE REFERÊNCIA ==========',
    trText || '[Termo de Referência não anexado a esta tarefa]',
    '========== FIM DO TERMO DE REFERÊNCIA ============',
  ].join('\n');

  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [
    {
      role: 'user',
      parts: [
        {
          text: `Use exclusivamente os documentos oficiais abaixo para responder às perguntas desta proposta:\n\n${documentContext}`,
        },
      ],
    },
    {
      role: 'model',
      parts: [
        {
          text: 'Entendido. Analisarei exclusivamente o Edital e o Termo de Referência fornecidos para responder com precisão técnica e citação das fontes.',
        },
      ],
    },
  ];

  if (Array.isArray(payload.history)) {
    for (const msg of payload.history.slice(-6)) {
      if (!msg?.content) continue;
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(msg.content).slice(0, 4000) }],
      });
    }
  }

  contents.push({
    role: 'user',
    parts: [{ text: question }],
  });

  const model = 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  try {
    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemInstruction }],
        },
        contents,
        generationConfig: {
          temperature: 0.2,
          topP: 0.85,
          maxOutputTokens: 2048,
        },
      }),
    });

    const data = (await geminiRes.json()) as GeminiApiResponse;

    if (!geminiRes.ok) {
      return jsonResponse(
        {
          error: 'Falha ao consultar a API do Google Gemini.',
          message: data.error?.message || `HTTP ${geminiRes.status}`,
        },
        geminiRes.status
      );
    }

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || 'Não foi possível gerar uma resposta com os documentos fornecidos.';

    const sources: string[] = [];
    if (editalText) sources.push('Edital');
    if (trText) sources.push('Termo de Referência');

    return jsonResponse({
      answer,
      model,
      sources,
    });
  } catch (err) {
    return jsonResponse(
      {
        error: 'Erro de comunicação com o servidor Gemini.',
        message: err instanceof Error ? err.message : 'Erro desconhecido',
      },
      502
    );
  }
}
