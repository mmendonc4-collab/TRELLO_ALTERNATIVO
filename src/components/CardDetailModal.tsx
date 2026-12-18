import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Building2,
  Calendar,
  Check,
  CheckSquare,
  Copy,
  Eye,
  FileCheck2,
  FileText,
  FileUp,
  Layers,
  Loader2,
  MessageSquare,
  Paperclip,
  Plus,
  Send,
  Tag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  DISCIPLINE_SUGGESTIONS,
  PROPOSAL_STATUSES,
  type AIChatMessage,
  type Checklist,
  type DocumentSlotType,
  type Engineer,
  type KanbanColumn,
  type ProposalCard,
  type ProposalDocument,
} from '../types/kanban';
import {
  extractTextFromPdf,
  registerPdfBlobUrl,
  revokePdfBlobUrl,
} from '../services/pdfService';
import {
  formatDateTimeBR,
  formatFileSize,
  getDueDateUrgency,
} from '../utils/dateUtils';
import { EditalAiAssistant } from './EditalAiAssistant';
import { PdfPreviewModal } from './PdfPreviewModal';
import { SimpleMarkdown } from './SimpleMarkdown';
import { STATUS_STYLES, StatusBadge } from './StatusBadge';

interface CardDetailModalProps {
  card: ProposalCard;
  columns: KanbanColumn[];
  members: Engineer[];
  onClose: () => void;
  onUpdateCard: (updated: ProposalCard) => void;
  onDeleteCard: (cardId: string) => void;
  onDuplicateCard: (card: ProposalCard) => void;
}

const CHECKLIST_PRESETS = [
  'Equipe Chave',
  'Plano de Trabalho',
  'Metodologia Executiva',
  'Cronograma Físico',
];

export const CardDetailModal: React.FC<CardDetailModalProps> = ({
  card,
  columns,
  members,
  onClose,
  onUpdateCard,
  onDeleteCard,
  onDuplicateCard,
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'ai'>('details');
  const [editingDescription, setEditingDescription] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<ProposalDocument | null>(null);
  const [uploadingSlot, setUploadingSlot] = useState<DocumentSlotType | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Checklists
  const [newChecklistTitle, setNewChecklistTitle] = useState('');
  const [showNewChecklist, setShowNewChecklist] = useState(false);
  const [newItemDrafts, setNewItemDrafts] = useState<Record<string, string>>({});

  // Disciplinas
  const [newDiscipline, setNewDiscipline] = useState('');

  // Comentários
  const [commentText, setCommentText] = useState('');
  const [commentAuthorId, setCommentAuthorId] = useState(
    card.assigneeId || members[0]?.id || ''
  );

  const editalInputRef = useRef<HTMLInputElement>(null);
  const trInputRef = useRef<HTMLInputElement>(null);
  const anexoInputRef = useRef<HTMLInputElement>(null);

  const assignee = members.find((m) => m.id === card.assigneeId) ?? members[0];
  const urgency = getDueDateUrgency(card.dueDate, card.status === 'Finalizado');
  const indexedDocsCount = (card.edital ? 1 : 0) + (card.termoReferencia ? 1 : 0);

  const patchCard = (partial: Partial<ProposalCard>) => {
    onUpdateCard({
      ...card,
      ...partial,
      updatedAt: new Date().toISOString(),
    });
  };

  const handlePdfUpload = async (slot: DocumentSlotType, file: File) => {
    setUploadError(null);
    setUploadingSlot(slot);
    setUploadProgress('Lendo arquivo PDF...');

    try {
      let extractedText = '';
      let pageCount = 1;

      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        const result = await extractTextFromPdf(file, (curr, total) => {
          setUploadProgress(`Extraindo texto: página ${curr} de ${total}...`);
        });
        extractedText = result.text;
        pageCount = result.pageCount;
      } else {
        extractedText = await file.text();
      }

      const docId = `doc-${slot}-${Date.now()}`;
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        registerPdfBlobUrl(docId, file);
      }

      const newDoc: ProposalDocument = {
        id: docId,
        type: slot,
        fileName: file.name,
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
        pageCount,
        extractedText,
        isSample: false,
      };

      if (slot === 'edital') {
        if (card.edital) revokePdfBlobUrl(card.edital.id);
        patchCard({ edital: newDoc });
      } else if (slot === 'tr') {
        if (card.termoReferencia) revokePdfBlobUrl(card.termoReferencia.id);
        patchCard({ termoReferencia: newDoc });
      } else {
        patchCard({ attachments: [...card.attachments, newDoc] });
      }
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? `Não foi possível extrair texto do PDF: ${err.message}`
          : 'Erro ao processar arquivo PDF.'
      );
    } finally {
      setUploadingSlot(null);
      setUploadProgress('');
    }
  };

  const handleRemoveDocument = (slot: DocumentSlotType, docId: string) => {
    revokePdfBlobUrl(docId);
    if (slot === 'edital') {
      patchCard({ edital: null });
    } else if (slot === 'tr') {
      patchCard({ termoReferencia: null });
    } else {
      patchCard({ attachments: card.attachments.filter((d) => d.id !== docId) });
    }
  };

  // Checklists handlers
  const handleAddChecklist = (titleInput?: string) => {
    const title = (titleInput ?? newChecklistTitle).trim();
    if (!title) return;
    const next: Checklist = {
      id: `chk-${Date.now()}`,
      title,
      items: [],
    };
    patchCard({ checklists: [...card.checklists, next] });
    setNewChecklistTitle('');
    setShowNewChecklist(false);
  };

  const handleDeleteChecklist = (checklistId: string) => {
    patchCard({
      checklists: card.checklists.filter((c) => c.id !== checklistId),
    });
  };

  const handleAddChecklistItem = (checklistId: string) => {
    const text = (newItemDrafts[checklistId] || '').trim();
    if (!text) return;
    patchCard({
      checklists: card.checklists.map((c) =>
        c.id === checklistId
          ? {
              ...c,
              items: [
                ...c.items,
                { id: `item-${Date.now()}`, text, completed: false },
              ],
            }
          : c
      ),
    });
    setNewItemDrafts((prev) => ({ ...prev, [checklistId]: '' }));
  };

  const handleToggleChecklistItem = (checklistId: string, itemId: string) => {
    patchCard({
      checklists: card.checklists.map((c) =>
        c.id === checklistId
          ? {
              ...c,
              items: c.items.map((item) =>
                item.id === itemId ? { ...item, completed: !item.completed } : item
              ),
            }
          : c
      ),
    });
  };

  const handleDeleteChecklistItem = (checklistId: string, itemId: string) => {
    patchCard({
      checklists: card.checklists.map((c) =>
        c.id === checklistId
          ? { ...c, items: c.items.filter((i) => i.id !== itemId) }
          : c
      ),
    });
  };

  // Disciplines
  const handleAddDiscipline = (value: string) => {
    const cleaned = value.trim();
    if (!cleaned || card.disciplines.includes(cleaned)) return;
    patchCard({ disciplines: [...card.disciplines, cleaned] });
    setNewDiscipline('');
  };

  const handleRemoveDiscipline = (tag: string) => {
    patchCard({ disciplines: card.disciplines.filter((d) => d !== tag) });
  };

  // Comments
  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const authorId = commentAuthorId || assignee?.id || members[0]?.id || '';
    patchCard({
      comments: [
        {
          id: `cmt-${Date.now()}`,
          authorId,
          text: commentText.trim(),
          createdAt: new Date().toISOString(),
        },
        ...card.comments,
      ],
    });
    setCommentText('');
  };

  const handleDeleteComment = (commentId: string) => {
    patchCard({
      comments: card.comments.filter((c) => c.id !== commentId),
    });
  };

  const handleAppendAiMessages = (messages: AIChatMessage[]) => {
    patchCard({
      aiChat: [...card.aiChat, ...messages],
    });
  };

  const renderDocumentSlot = (
    slot: 'edital' | 'tr',
    title: string,
    subtitle: string,
    doc: ProposalDocument | null,
    inputRef: React.RefObject<HTMLInputElement>
  ) => {
    const isUploadingThis = uploadingSlot === slot;
    const accentClasses =
      slot === 'edital'
        ? 'border-cobalt-500/35 bg-cobalt-500/5'
        : 'border-sky-500/35 bg-sky-500/5';

    return (
      <div
        className={`rounded-xl border p-3.5 transition-colors ${
          doc ? accentClasses : 'border-dashed border-slate-700 bg-slate-900/60'
        }`}
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <span className="text-xs font-semibold text-white flex items-center gap-1.5">
              {doc ? (
                <FileCheck2
                  className={`w-4 h-4 ${
                    slot === 'edital' ? 'text-cobalt-400' : 'text-sky-400'
                  }`}
                />
              ) : (
                <FileText className="w-4 h-4 text-slate-400" />
              )}
              {title}
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                handlePdfUpload(slot, file);
                e.target.value = '';
              }
            }}
          />

          <button
            type="button"
            disabled={uploadingSlot !== null}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 disabled:opacity-50 shrink-0"
          >
            {isUploadingThis ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cobalt-400" />
            ) : (
              <FileUp className="w-3.5 h-3.5 text-cobalt-400" />
            )}
            {doc ? 'Substituir PDF' : 'Anexar PDF'}
          </button>
        </div>

        {isUploadingThis && (
          <div className="mt-2 flex items-center gap-2 text-xs text-cobalt-300 bg-cobalt-500/10 border border-cobalt-500/25 rounded-lg px-3 py-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            <span>{uploadProgress}</span>
          </div>
        )}

        {doc && !isUploadingThis && (
          <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-100 truncate" title={doc.fileName}>
                {doc.fileName}
              </p>
              <p className="text-[10.5px] font-mono text-slate-400 mt-0.5">
                {doc.pageCount} pág. • {formatFileSize(doc.fileSize)} •{' '}
                {doc.extractedText.length.toLocaleString('pt-BR')} chars extraídos
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setPreviewDoc(doc)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-cobalt-600/20 hover:bg-cobalt-600/35 text-cobalt-200 border border-cobalt-500/35 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                Visualizar
              </button>
              <button
                type="button"
                onClick={() => handleRemoveDocument(slot, doc.id)}
                title="Remover documento"
                className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-800"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2 sm:p-4"
        onClick={onClose}
      >
        <div
          className="w-full max-w-6xl max-h-[92vh] bg-obsidian-900 border border-slate-700/85 rounded-2xl shadow-modal flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* CABEÇALHO DO MODAL */}
          <div className="px-5 sm:px-6 pt-4 pb-3.5 border-b border-slate-800 bg-obsidian-950/75 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0 space-y-2">
                {/* Linha Proponente (Destaque) + Código + Status */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cobalt-600/15 border border-cobalt-400/35 focus-within:border-cobalt-400">
                    <Building2 className="w-3.5 h-3.5 text-cobalt-400 shrink-0" />
                    <input
                      type="text"
                      value={card.consortium}
                      onChange={(e) => patchCard({ consortium: e.target.value })}
                      placeholder="Consórcio ou Empresa Proponente"
                      aria-label="Consórcio ou Empresa Proponente"
                      className="bg-transparent text-xs font-semibold text-cobalt-100 placeholder:text-cobalt-300/50 focus:outline-none min-w-[200px] sm:min-w-[260px]"
                    />
                  </div>

                  <input
                    type="text"
                    value={card.code}
                    onChange={(e) => patchCard({ code: e.target.value })}
                    placeholder="ED-2026-000"
                    aria-label="Código da licitação"
                    className="w-28 px-2 py-1 rounded-md bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-300 focus:outline-none focus:border-cobalt-500"
                  />

                  <StatusBadge
                    status={card.status}
                    onChange={(next) => patchCard({ status: next })}
                    size="sm"
                    align="left"
                  />
                </div>

                {/* Título Editável da Tarefa */}
                <input
                  type="text"
                  value={card.title}
                  onChange={(e) => patchCard({ title: e.target.value })}
                  placeholder="Título da proposta técnica..."
                  aria-label="Título da proposta técnica"
                  className="w-full bg-transparent text-base sm:text-lg font-bold text-white focus:outline-none focus:bg-slate-900/70 focus:px-2.5 py-1 -mx-0.5 rounded-lg transition-all"
                />
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
                title="Fechar modal (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navegação de Abas */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setActiveTab('details')}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === 'details'
                    ? 'bg-cobalt-600 text-white shadow-sm shadow-cobalt-600/30'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Detalhes, Documentos & Execução
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('ai')}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === 'ai'
                    ? 'bg-cobalt-600 text-white shadow-sm shadow-cobalt-600/30'
                    : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                Assistente IA (Edital & TR)
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                    activeTab === 'ai'
                      ? 'bg-white/20 text-white'
                      : indexedDocsCount > 0
                      ? 'bg-cobalt-500/20 text-cobalt-300'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {indexedDocsCount}/2 PDFs
                </span>
              </button>
            </div>
          </div>

          {/* CORPO EM DUAS ÁREAS: COLUNA PRINCIPAL À ESQUERDA + PAINEL LATERAL À DIREITA */}
          <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
            {/* COLUNA PRINCIPAL (ESQUERDA) */}
            <div className="lg:col-span-8 p-5 sm:p-6 space-y-6">
              {activeTab === 'ai' ? (
                <EditalAiAssistant
                  card={card}
                  onAppendMessages={handleAppendAiMessages}
                  onClearChat={() => patchCard({ aiChat: [] })}
                  onGoToDocuments={() => setActiveTab('details')}
                />
              ) : (
                <>
                  {/* SEÇÃO OBRIGATÓRIA: DOCUMENTOS DA LICITAÇÃO */}
                  <section className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-cobalt-400" />
                        Documentos da Licitação (Extração Automática via PDF.js)
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('ai')}
                        className="text-[11px] font-medium text-cobalt-400 hover:text-cobalt-300 inline-flex items-center gap-1"
                      >
                        <Bot className="w-3.5 h-3.5" />
                        Consultar com IA →
                      </button>
                    </div>

                    {uploadError && (
                      <div className="rounded-lg bg-rose-500/10 border border-rose-500/35 px-3 py-2 text-xs text-rose-300 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{uploadError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {renderDocumentSlot(
                        'edital',
                        'Edital da Licitação (PDF)',
                        'Critérios de julgamento, habilitação, prazos e garantias',
                        card.edital,
                        editalInputRef
                      )}
                      {renderDocumentSlot(
                        'tr',
                        'Termo de Referência (PDF)',
                        'Escopo técnico, equipe chave mínima e entregáveis',
                        card.termoReferencia,
                        trInputRef
                      )}
                    </div>

                    {/* Anexos Complementares */}
                    <div className="rounded-xl bg-slate-900/55 border border-slate-800 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                          <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                          Anexos Complementares ({card.attachments.length})
                        </span>
                        <input
                          ref={anexoInputRef}
                          type="file"
                          accept="application/pdf,.pdf,.txt,.md"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handlePdfUpload('anexo', file);
                              e.target.value = '';
                            }
                          }}
                        />
                        <button
                          type="button"
                          disabled={uploadingSlot !== null}
                          onClick={() => anexoInputRef.current?.click()}
                          className="inline-flex items-center gap-1 text-[11px] text-cobalt-400 hover:text-cobalt-300 font-medium"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Adicionar anexo
                        </button>
                      </div>

                      {card.attachments.length === 0 ? (
                        <p className="text-[11px] text-slate-500">
                          Planilhas orçamentárias, matriz de riscos, atas de esclarecimento ou anexos de visita técnica.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {card.attachments.map((doc) => (
                            <div
                              key={doc.id}
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800 text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="text-slate-200 truncate">{doc.fileName}</span>
                                <span className="text-[10px] font-mono text-slate-500 shrink-0">
                                  {formatFileSize(doc.fileSize)}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setPreviewDoc(doc)}
                                  className="px-2 py-0.5 rounded text-[11px] text-cobalt-300 hover:bg-slate-800"
                                >
                                  Abrir
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDocument('anexo', doc.id)}
                                  className="p-1 rounded text-slate-500 hover:text-rose-400"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>

                  {/* DESCRIÇÃO TÉCNICA (MARKDOWN) */}
                  <section className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                        Descrição Técnica & Escopo da Proposta
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingDescription((prev) => !prev)}
                        className="text-xs font-medium text-cobalt-400 hover:text-cobalt-300"
                      >
                        {editingDescription ? 'Visualizar Markdown' : 'Editar texto'}
                      </button>
                    </div>

                    {editingDescription ? (
                      <div className="space-y-2">
                        <textarea
                          rows={6}
                          value={card.description}
                          onChange={(e) => patchCard({ description: e.target.value })}
                          placeholder="Descreva o escopo técnico, diferenciais da metodologia, exigências críticas de CAT e estratégia do consórcio... (suporta Markdown)"
                          className="w-full p-3.5 rounded-xl bg-slate-950 border border-cobalt-500/50 text-xs font-mono leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => setEditingDescription(false)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cobalt-600 hover:bg-cobalt-500 text-white text-xs font-semibold"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Concluir edição
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => setEditingDescription(true)}
                        className="rounded-xl bg-slate-900/65 border border-slate-800 hover:border-slate-700 p-4 cursor-text transition-colors min-h-[84px]"
                      >
                        {card.description.trim() ? (
                          <SimpleMarkdown content={card.description} />
                        ) : (
                          <p className="text-xs text-slate-500">
                            Clique para adicionar o escopo técnico e notas estratégicas da proposta...
                          </p>
                        )}
                      </div>
                    )}
                  </section>

                  {/* CHECKLISTS TÉCNICOS */}
                  <section className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                        <CheckSquare className="w-4 h-4 text-cobalt-400" />
                        Checklists Técnicos
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowNewChecklist((prev) => !prev)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                      >
                        <Plus className="w-3.5 h-3.5 text-cobalt-400" />
                        Novo Checklist
                      </button>
                    </div>

                    {showNewChecklist && (
                      <div className="rounded-xl bg-slate-900 border border-cobalt-500/40 p-3.5 space-y-2.5">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            autoFocus
                            value={newChecklistTitle}
                            onChange={(e) => setNewChecklistTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddChecklist();
                              }
                            }}
                            placeholder="Nome do checklist (ex.: Equipe Chave, Cronograma Físico)..."
                            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cobalt-500"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddChecklist()}
                            className="px-3 py-1.5 rounded-lg bg-cobalt-600 hover:bg-cobalt-500 text-white text-xs font-semibold"
                          >
                            Criar
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10.5px] text-slate-500">Modelos rápidos:</span>
                          {CHECKLIST_PRESETS.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => handleAddChecklist(preset)}
                              className="px-2 py-0.5 rounded-md text-[10.5px] bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                            >
                              + {preset}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {card.checklists.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
                        Nenhum checklist criado. Adicione etapas como <em>Equipe Chave</em>,{' '}
                        <em>Plano de Trabalho</em> ou <em>Metodologia Executiva</em>.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {card.checklists.map((chk) => {
                          const total = chk.items.length;
                          const done = chk.items.filter((i) => i.completed).length;
                          const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                          return (
                            <div
                              key={chk.id}
                              className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 space-y-3"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <h4 className="text-xs font-semibold text-white">
                                    {chk.title}
                                  </h4>
                                  <span className="text-[10.5px] font-mono text-slate-400">
                                    {done}/{total} ({pct}%)
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteChecklist(chk.id)}
                                  className="p-1 rounded text-slate-500 hover:text-rose-400"
                                  title="Excluir checklist"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* Barra de progresso */}
                              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    pct === 100 ? 'bg-emerald-500' : 'bg-cobalt-500'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>

                              {/* Itens */}
                              <div className="space-y-1.5">
                                {chk.items.map((item) => (
                                  <div
                                    key={item.id}
                                    className="group/item flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-800/60 transition-colors"
                                  >
                                    <label className="flex items-center gap-2.5 flex-1 cursor-pointer min-w-0">
                                      <input
                                        type="checkbox"
                                        checked={item.completed}
                                        onChange={() =>
                                          handleToggleChecklistItem(chk.id, item.id)
                                        }
                                        className="w-4 h-4 rounded border-slate-600 bg-slate-950 text-cobalt-500 focus:ring-cobalt-500/40 cursor-pointer"
                                      />
                                      <span
                                        className={`text-xs leading-snug ${
                                          item.completed
                                            ? 'line-through text-slate-500'
                                            : 'text-slate-200'
                                        }`}
                                      >
                                        {item.text}
                                      </span>
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteChecklistItem(chk.id, item.id)}
                                      className="opacity-0 group-hover/item:opacity-100 p-1 rounded text-slate-500 hover:text-rose-400 transition-opacity"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>

                              {/* Adicionar Item */}
                              <div className="flex items-center gap-2 pt-1">
                                <input
                                  type="text"
                                  value={newItemDrafts[chk.id] || ''}
                                  onChange={(e) =>
                                    setNewItemDrafts((prev) => ({
                                      ...prev,
                                      [chk.id]: e.target.value,
                                    }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleAddChecklistItem(chk.id);
                                    }
                                  }}
                                  placeholder="Adicionar item técnico..."
                                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleAddChecklistItem(chk.id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700"
                                >
                                  Adicionar
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>

                  {/* ATIVIDADE E COMENTÁRIOS TÉCNICOS */}
                  <section className="space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-cobalt-400" />
                      Atividade & Notas Técnicas ({card.comments.length})
                    </h3>

                    <form
                      onSubmit={handlePostComment}
                      className="rounded-xl bg-slate-900/75 border border-slate-800 p-3 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">Publicar como:</span>
                        <select
                          value={commentAuthorId}
                          onChange={(e) => setCommentAuthorId(e.target.value)}
                          className="px-2.5 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cobalt-500"
                        >
                          {members.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex gap-2">
                        <textarea
                          rows={2}
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="Registrar parecer técnico, apontamento de edital ou alinhamento do consórcio..."
                          className="flex-1 resize-none px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500"
                        />
                        <button
                          type="submit"
                          disabled={!commentText.trim()}
                          className="px-3.5 rounded-lg bg-cobalt-600 hover:bg-cobalt-500 disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Registrar
                        </button>
                      </div>
                    </form>

                    {card.comments.length > 0 && (
                      <div className="space-y-2.5">
                        {card.comments.map((cmt) => {
                          const author = members.find((m) => m.id === cmt.authorId);
                          return (
                            <div
                              key={cmt.id}
                              className="group/cmt flex items-start gap-3 p-3 rounded-xl bg-slate-900/50 border border-slate-800/80"
                            >
                              {author ? (
                                <img
                                  src={author.avatarUrl}
                                  alt={author.name}
                                  className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-700 shrink-0"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
                                  <User className="w-4 h-4 text-slate-400" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="text-xs font-semibold text-slate-100 truncate">
                                      {author?.name || 'Engenheiro'}
                                    </span>
                                    <span className="text-[10.5px] text-slate-500">
                                      {formatDateTimeBR(cmt.createdAt)}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteComment(cmt.id)}
                                    className="opacity-0 group-hover/cmt:opacity-100 p-1 rounded text-slate-500 hover:text-rose-400 transition-opacity"
                                    title="Excluir nota"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed mt-1 whitespace-pre-wrap">
                                  {cmt.text}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>

            {/* PAINEL LATERAL DIREITO (PROPRIEDADES & CONTROLES RÁPIDOS) */}
            <aside className="lg:col-span-4 p-5 space-y-5 bg-obsidian-950/50">
              {/* Engenheiro Responsável */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-cobalt-400" />
                  Engenheiro Responsável
                </label>

                {assignee && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                    <img
                      src={assignee.avatarUrl}
                      alt={assignee.name}
                      className="w-11 h-11 rounded-full object-cover ring-2 ring-cobalt-500/50 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        {assignee.name}
                      </p>
                      <p className="text-[11px] text-cobalt-300 truncate">{assignee.role}</p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {assignee.specialty}
                      </p>
                    </div>
                  </div>
                )}

                <select
                  value={card.assigneeId}
                  onChange={(e) => patchCard({ assigneeId: e.target.value })}
                  aria-label="Selecionar engenheiro responsável"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cobalt-500"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — {m.role}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status da Proposta */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Status da Proposta
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {PROPOSAL_STATUSES.map((st) => {
                    const selected = card.status === st;
                    const stStyle = STATUS_STYLES[st];
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => patchCard({ status: st })}
                        className={`flex flex-col items-center justify-center gap-1 py-2 px-1.5 rounded-lg border text-[11px] font-medium transition-all ${
                          selected
                            ? stStyle.badge + ' ring-1 ring-white/15'
                            : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${stStyle.dot}`} />
                        <span className="truncate max-w-full">{st}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Coluna / Fase do Pipeline */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Etapa do Quadro (Lista)
                </label>
                <select
                  value={card.columnId}
                  onChange={(e) => patchCard({ columnId: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cobalt-500"
                >
                  {[...columns]
                    .sort((a, b) => a.order - b.order)
                    .map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.title}
                      </option>
                    ))}
                </select>
              </div>

              {/* Data de Entrega da Proposta */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-cobalt-400" />
                    Prazo de Entrega
                  </span>
                  {(urgency.state === 'overdue' || urgency.state === 'soon') && (
                    <span className="text-[10px] font-mono text-rose-300">
                      {urgency.label}
                    </span>
                  )}
                </label>
                <input
                  type="date"
                  value={card.dueDate}
                  onChange={(e) => patchCard({ dueDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-slate-100 focus:outline-none focus:border-cobalt-500"
                />
              </div>

              {/* Etiquetas de Disciplina */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-cobalt-400" />
                  Disciplinas de Engenharia
                </label>

                <div className="flex flex-wrap gap-1.5">
                  {card.disciplines.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-800 text-slate-200 border border-slate-700"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveDiscipline(tag)}
                        className="text-slate-400 hover:text-rose-300"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newDiscipline}
                    onChange={(e) => setNewDiscipline(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddDiscipline(newDiscipline);
                      }
                    }}
                    placeholder="Nova disciplina..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddDiscipline(newDiscipline)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1 pt-0.5">
                  {DISCIPLINE_SUGGESTIONS.filter((s) => !card.disciplines.includes(s))
                    .slice(0, 6)
                    .map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => handleAddDiscipline(sug)}
                        className="px-2 py-0.5 rounded text-[10px] bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800"
                      >
                        + {sug}
                      </button>
                    ))}
                </div>
              </div>

              {/* Ações da Proposta */}
              <div className="pt-4 border-t border-slate-800 space-y-2">
                <button
                  type="button"
                  onClick={() => onDuplicateCard(card)}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  Duplicar proposta
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Excluir permanentemente a proposta "${card.title}"?`
                      )
                    ) {
                      onDeleteCard(card.id);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir proposta
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* Modal Fullscreen de Visualização do PDF / Texto Extraído */}
      {previewDoc && (
        <PdfPreviewModal
          document={previewDoc}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </>
  );
};
