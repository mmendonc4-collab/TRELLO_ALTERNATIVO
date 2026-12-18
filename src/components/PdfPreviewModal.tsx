import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Search,
  X,
} from 'lucide-react';
import type { ProposalDocument } from '../types/kanban';
import { getPdfBlobUrl } from '../services/pdfService';
import { formatDateTimeBR, formatFileSize } from '../utils/dateUtils';

interface PdfPreviewModalProps {
  document: ProposalDocument;
  onClose: () => void;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({
  document,
  onClose,
}) => {
  const blobUrl = getPdfBlobUrl(document.id);
  const [viewMode, setViewMode] = useState<'pdf' | 'text'>(blobUrl ? 'pdf' : 'text');
  const [searchTerm, setSearchTerm] = useState('');
  const [copied, setCopied] = useState(false);

  const slotLabel =
    document.type === 'edital'
      ? 'Edital da Licitação'
      : document.type === 'tr'
      ? 'Termo de Referência'
      : 'Anexo Complementar';

  const highlightedParts = useMemo(() => {
    const query = searchTerm.trim();
    if (!query) return [document.extractedText];
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return document.extractedText.split(new RegExp(`(${escaped})`, 'gi'));
  }, [document.extractedText, searchTerm]);

  const matchCount = useMemo(() => {
    const query = searchTerm.trim();
    if (!query) return 0;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matches = document.extractedText.match(new RegExp(escaped, 'gi'));
    return matches ? matches.length : 0;
  }, [document.extractedText, searchTerm]);

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(document.extractedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignora erro de clipboard
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-md flex flex-col"
      onClick={onClose}
    >
      <div
        className="flex flex-col w-full h-full max-w-6xl mx-auto my-3 sm:my-5 bg-obsidian-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barra Superior do Visualizador */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-obsidian-950/90">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-cobalt-600/20 border border-cobalt-500/35 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-cobalt-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-cobalt-500/15 text-cobalt-300 border border-cobalt-500/30">
                  {slotLabel}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {document.pageCount} pág. • {formatFileSize(document.fileSize)}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-white truncate mt-0.5">
                {document.fileName}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Alternador PDF Visual vs Texto Extraído */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
              {blobUrl && (
                <button
                  type="button"
                  onClick={() => setViewMode('pdf')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    viewMode === 'pdf'
                      ? 'bg-cobalt-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Visualizar PDF
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewMode('text')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  viewMode === 'text'
                    ? 'bg-cobalt-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Texto Extraído (IA)
              </button>
            </div>

            {blobUrl && (
              <a
                href={blobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Nova aba
              </a>
            )}

            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copiar texto
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Corpo do Visualizador */}
        {viewMode === 'pdf' && blobUrl ? (
          <div className="flex-1 bg-slate-950">
            <iframe
              src={blobUrl}
              title={document.fileName}
              className="w-full h-full border-0"
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Barra de busca no texto extraído */}
            <div className="px-5 py-2.5 border-b border-slate-800 bg-slate-900/70 flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Localizar cláusula, pontuação, CAT, prazo no texto..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500"
                />
              </div>

              <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
                {searchTerm.trim() && (
                  <span className="text-cobalt-300">
                    {matchCount} {matchCount === 1 ? 'ocorrência' : 'ocorrências'}
                  </span>
                )}
                <span>{document.extractedText.length.toLocaleString('pt-BR')} caracteres</span>
                <span>Enviado em {formatDateTimeBR(document.uploadedAt)}</span>
              </div>
            </div>

            {!blobUrl && (
              <div className="px-5 py-2 bg-cobalt-600/10 border-b border-cobalt-500/20 text-[11px] text-cobalt-200">
                {document.isSample
                  ? 'Documento demonstrativo pré-carregado com texto técnico extraído. Faça upload de um PDF real no slot do card para habilitar a visualização PDF nativa.'
                  : 'Sessão recarregada: o texto extraído permanece salvo no card e disponível para o Assistente IA. Reenvie o PDF se desejar visualizar as páginas originais.'}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-6 bg-obsidian-950/60">
              <pre className="whitespace-pre-wrap font-mono text-xs leading-6 text-slate-200 max-w-4xl mx-auto">
                {highlightedParts.map((part, idx) =>
                  searchTerm.trim() &&
                  part.toLowerCase() === searchTerm.trim().toLowerCase() ? (
                    <mark
                      key={idx}
                      className="bg-amber-400/30 text-amber-200 rounded px-0.5"
                    >
                      {part}
                    </mark>
                  ) : (
                    <React.Fragment key={idx}>{part}</React.Fragment>
                  )
                )}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
