import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import type { AIChatMessage, ProposalCard } from '../types/kanban';
import {
  analyzeEditalWithGemini,
  buildChatHistoryPayload,
} from '../services/geminiService';
import { formatDateTimeBR } from '../utils/dateUtils';
import { SimpleMarkdown } from './SimpleMarkdown';

interface EditalAiAssistantProps {
  card: ProposalCard;
  onAppendMessages: (messages: AIChatMessage[]) => void;
  onClearChat: () => void;
  onGoToDocuments: () => void;
}

const SUGGESTED_QUESTIONS: string[] = [
  'Quais os critérios de pontuação técnica?',
  'Qual a equipe mínima exigida no TR?',
  'Quais os prazos e entregáveis obrigatórios?',
  'Quais atestados de capacidade técnica (CAT/acervo) são exigidos?',
];

export const EditalAiAssistant: React.FC<EditalAiAssistantProps> = ({
  card,
  onAppendMessages,
  onClearChat,
  onGoToDocuments,
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastNotice, setLastNotice] = useState<string | null>(null);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const hasEdital = Boolean(card.edital?.extractedText);
  const hasTr = Boolean(card.termoReferencia?.extractedText);
  const hasAnyDoc = hasEdital || hasTr;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [card.aiChat.length, isLoading]);

  const handleSend = async (questionText?: string) => {
    const question = (questionText ?? input).trim();
    if (!question || isLoading) return;

    const userMsg: AIChatMessage = {
      id: `ai-u-${Date.now()}`,
      role: 'user',
      content: question,
      createdAt: new Date().toISOString(),
    };

    setInput('');
    onAppendMessages([userMsg]);
    setIsLoading(true);

    try {
      const result = await analyzeEditalWithGemini({
        question,
        editalText: card.edital?.extractedText || '',
        trText: card.termoReferencia?.extractedText || '',
        editalFileName: card.edital?.fileName,
        trFileName: card.termoReferencia?.fileName,
        consortiumName: card.consortium,
        cardTitle: card.title,
        history: buildChatHistoryPayload(card.aiChat),
      });

      if (result.notice) {
        setLastNotice(result.notice);
      } else {
        setLastNotice(null);
      }

      const assistantMsg: AIChatMessage = {
        id: `ai-a-${Date.now()}`,
        role: 'assistant',
        content: result.answer,
        createdAt: new Date().toISOString(),
        mode: result.mode,
        sources: result.sources,
      };

      onAppendMessages([assistantMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[560px]">
      {/* Barra de Contexto dos Documentos Indexados */}
      <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 mb-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-cobalt-600/20 border border-cobalt-500/35 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-cobalt-400" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-white">
                Assistente IA do Edital e Termo de Referência (Gemini 2.5 Flash)
              </h4>
              <p className="text-[11px] text-slate-400">
                Consultas isoladas exclusivamente aos documentos anexados a esta proposta.
              </p>
            </div>
          </div>

          {card.aiChat.length > 0 && (
            <button
              type="button"
              onClick={onClearChat}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] text-slate-400 hover:text-rose-300 hover:bg-slate-800 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              Limpar conversa
            </button>
          )}
        </div>

        {/* Status dos PDFs anexados */}
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${
              hasEdital
                ? 'bg-cobalt-500/12 border-cobalt-500/30 text-cobalt-200'
                : 'bg-slate-950/70 border-slate-800 text-slate-500'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            Edital:{' '}
            {hasEdital
              ? `${card.edital!.fileName} (${card.edital!.extractedText.length.toLocaleString('pt-BR')} chars)`
              : 'Não anexado'}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${
              hasTr
                ? 'bg-sky-500/12 border-sky-500/30 text-sky-200'
                : 'bg-slate-950/70 border-slate-800 text-slate-500'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            Termo de Referência:{' '}
            {hasTr
              ? `${card.termoReferencia!.fileName} (${card.termoReferencia!.extractedText.length.toLocaleString('pt-BR')} chars)`
              : 'Não anexado'}
          </span>

          {!hasAnyDoc && (
            <button
              type="button"
              onClick={onGoToDocuments}
              className="text-cobalt-400 hover:text-cobalt-300 font-medium underline underline-offset-2"
            >
              Anexar PDFs agora →
            </button>
          )}
        </div>

        {/* Aviso de Integração Cloudflare + Gemini API Key */}
        <div className="rounded-lg bg-amber-500/8 border border-amber-500/25 px-3 py-2 text-[11px] text-amber-200/90">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                {lastNotice ||
                  'Pronto para Cloudflare Pages Function (/api/analyze-edital). Sem GEMINI_API_KEY ativa no servidor, utiliza automaticamente busca inteligente local nos documentos anexados.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowSetupGuide((prev) => !prev)}
              className="inline-flex items-center gap-0.5 text-amber-300 hover:text-white font-medium shrink-0"
            >
              Ativar Gemini
              {showSetupGuide ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {showSetupGuide && (
            <div className="mt-2 pt-2 border-t border-amber-500/20 text-slate-300 space-y-1 font-mono text-[10.5px]">
              <p>1. Faça deploy na Cloudflare Pages conectando seu repositório GitHub.</p>
              <p>
                2. Em <span className="text-white">Settings &gt; Variables and Secrets</span>, crie{' '}
                <span className="text-amber-300">GEMINI_API_KEY</span> com sua chave do Google AI Studio.
              </p>
              <p>
                3. Para testar localmente com a Function real: crie{' '}
                <span className="text-white">.dev.vars</span> com{' '}
                <span className="text-amber-300">GEMINI_API_KEY=sua_chave</span> e rode{' '}
                <span className="text-white">npx wrangler pages dev dist</span>.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Perguntas Rápidas Sugeridas */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={isLoading}
            onClick={() => handleSend(q)}
            className="text-left px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-slate-900 hover:bg-cobalt-600/20 text-slate-300 hover:text-cobalt-200 border border-slate-700/80 hover:border-cobalt-500/40 transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Histórico do Chat */}
      <div className="flex-1 overflow-y-auto rounded-xl bg-obsidian-950/75 border border-slate-800/90 p-4 space-y-4">
        {card.aiChat.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 py-8">
            <div className="w-12 h-12 rounded-2xl bg-cobalt-600/15 border border-cobalt-500/30 flex items-center justify-center mb-3">
              <Bot className="w-6 h-6 text-cobalt-400" />
            </div>
            <h5 className="text-sm font-semibold text-slate-200">
              Consulte o Edital e o Termo de Referência desta proposta
            </h5>
            <p className="text-xs text-slate-400 mt-1 max-w-md leading-relaxed">
              Selecione uma pergunta sugerida acima ou digite sua dúvida técnica sobre critérios de pontuação, equipe mínima, CATs, prazos ou entregáveis para{' '}
              <span className="text-cobalt-300 font-medium">{card.consortium}</span>.
            </p>
          </div>
        )}

        {card.aiChat.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-7 h-7 rounded-lg bg-cobalt-600/20 border border-cobalt-500/35 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-cobalt-400" />
                </div>
              )}

              <div
                className={`max-w-[86%] rounded-xl px-3.5 py-2.5 ${
                  isUser
                    ? 'bg-cobalt-600 text-white rounded-br-sm'
                    : 'bg-slate-900/95 border border-slate-800 text-slate-200 rounded-bl-sm'
                }`}
              >
                {!isUser && (
                  <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                        msg.mode === 'gemini'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {msg.mode === 'gemini'
                        ? 'Gemini 2.5 Flash (Cloudflare)'
                        : 'Simulação Inteligente Local'}
                    </span>
                    {msg.sources?.map((src) => (
                      <span
                        key={src}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/80"
                      >
                        {src}
                      </span>
                    ))}
                  </div>
                )}

                {isUser ? (
                  <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  <SimpleMarkdown content={msg.content} className="text-xs" />
                )}

                <div
                  className={`mt-1.5 text-[10px] ${
                    isUser ? 'text-cobalt-200/80 text-right' : 'text-slate-500'
                  }`}
                >
                  {formatDateTimeBR(msg.createdAt)}
                </div>
              </div>

              {isUser && (
                <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4 text-slate-300" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2.5 text-xs text-slate-400">
            <div className="w-7 h-7 rounded-lg bg-cobalt-600/20 border border-cobalt-500/35 flex items-center justify-center">
              <Loader2 className="w-4 h-4 text-cobalt-400 animate-spin" />
            </div>
            <span>Analisando Edital e Termo de Referência...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Campo de Envio */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="mt-3 flex items-end gap-2"
      >
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Pergunte sobre pontuação técnica, equipe mínima, CATs, garantias ou entregáveis..."
          className="flex-1 resize-none px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700/90 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500 focus:ring-1 focus:ring-cobalt-500/40"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="h-[54px] px-4 rounded-xl bg-cobalt-600 hover:bg-cobalt-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-sm shadow-cobalt-600/30"
        >
          <Send className="w-4 h-4" />
          Enviar
        </button>
      </form>
    </div>
  );
};
