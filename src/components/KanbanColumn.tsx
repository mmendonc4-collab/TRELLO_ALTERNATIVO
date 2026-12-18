import React, { useEffect, useRef, useState } from 'react';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  Engineer,
  KanbanColumn as KanbanColumnType,
  ProposalCard,
  ProposalStatus,
} from '../types/kanban';
import { KanbanCard } from './KanbanCard';

interface KanbanColumnProps {
  column: KanbanColumnType;
  cards: ProposalCard[];
  membersById: Record<string, Engineer>;
  onOpenCard: (cardId: string) => void;
  onCardStatusChange: (cardId: string, status: ProposalStatus) => void;
  onRenameColumn: (columnId: string, title: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onCreateCard: (columnId: string, title: string, consortium: string) => void;
  isOverlay?: boolean;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  column,
  cards,
  membersById,
  onOpenCard,
  onCardStatusChange,
  onRenameColumn,
  onDeleteColumn,
  onCreateCard,
  isOverlay = false,
}) => {
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const [menuOpen, setMenuOpen] = useState(false);
  const [addingCard, setAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardConsortium, setNewCardConsortium] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: {
      type: 'column',
      column,
    },
    disabled: isOverlay,
  });

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const commitTitle = () => {
    const cleaned = draftTitle.trim();
    if (cleaned && cleaned !== column.title) {
      onRenameColumn(column.id, cleaned);
    } else {
      setDraftTitle(column.title);
    }
    setEditingTitle(false);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardTitle.trim()) return;
    onCreateCard(
      column.id,
      newCardTitle.trim(),
      newCardConsortium.trim() || 'Consórcio / Empresa a Definir'
    );
    setNewCardTitle('');
    setNewCardConsortium('');
    setAddingCard(false);
  };

  return (
    <section
      ref={setNodeRef}
      style={style}
      className={`w-[332px] shrink-0 flex flex-col max-h-full rounded-2xl bg-obsidian-900/90 border transition-colors ${
        isDragging
          ? 'opacity-40 border-cobalt-500/60 ring-2 ring-cobalt-500/30'
          : isOverlay
          ? 'border-cobalt-400/70 shadow-2xl shadow-black/75'
          : 'border-slate-800/90'
      }`}
    >
      {/* Barra de acento superior */}
      <div
        className="h-1 rounded-t-2xl w-full opacity-90"
        style={{ backgroundColor: column.accentColor || '#3B82F6' }}
      />

      {/* Cabeçalho da Lista */}
      <div className="px-3.5 py-3 flex items-center justify-between gap-2 border-b border-slate-800/80">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <button
            type="button"
            {...attributes}
            {...listeners}
            title="Arraste para reordenar coluna"
            className="p-1 -ml-1 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-800/80 cursor-grab active:cursor-grabbing shrink-0"
          >
            <GripVertical className="w-4 h-4" />
          </button>

          {editingTitle ? (
            <input
              type="text"
              autoFocus
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle();
                if (e.key === 'Escape') {
                  setDraftTitle(column.title);
                  setEditingTitle(false);
                }
              }}
              className="flex-1 min-w-0 bg-slate-950 border border-cobalt-500 rounded px-2 py-0.5 text-xs font-semibold text-white focus:outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftTitle(column.title);
                setEditingTitle(true);
              }}
              title="Clique para renomear a coluna"
              className="text-left min-w-0 flex-1"
            >
              <h2 className="text-[13px] font-semibold text-slate-100 truncate hover:text-white">
                {column.title}
              </h2>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-2 py-0.5 rounded-full bg-slate-800/90 border border-slate-700/80 text-[11px] font-mono text-slate-300">
            {cards.length}
          </span>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Opções da coluna"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-1 w-44 rounded-lg bg-slate-900 border border-slate-700/90 shadow-xl py-1 z-40">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setAddingCard(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                >
                  <Plus className="w-3.5 h-3.5 text-cobalt-400" />
                  Adicionar proposta
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setDraftTitle(column.title);
                    setEditingTitle(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                >
                  <Pencil className="w-3.5 h-3.5 text-slate-400" />
                  Renomear coluna
                </button>
                <div className="my-1 border-t border-slate-800" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDeleteColumn(column.id);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir coluna
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lista de Cards (Área Soltável) */}
      <div className="flex-1 overflow-y-auto px-3 pt-3 pb-5 space-y-5 min-h-[120px]">
        <SortableContext
          items={cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              assignee={membersById[card.assigneeId]}
              onOpen={onOpenCard}
              onStatusChange={onCardStatusChange}
            />
          ))}
        </SortableContext>

        {cards.length === 0 && !addingCard && (
          <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/35 py-8 px-4 text-center">
            <p className="text-xs text-slate-500">
              Arraste uma proposta para cá ou crie uma nova abaixo.
            </p>
          </div>
        )}

        {/* Formulário Rápido de Novo Card */}
        {addingCard && (
          <form
            onSubmit={handleCreateSubmit}
            className="rounded-xl bg-slate-900 border border-cobalt-500/50 p-3 space-y-2.5 shadow-lg"
          >
            <input
              type="text"
              autoFocus
              required
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="Título da proposta técnica ou edital..."
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500"
            />
            <input
              type="text"
              value={newCardConsortium}
              onChange={(e) => setNewCardConsortium(e.target.value)}
              placeholder="Consórcio ou Empresa Proponente"
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500"
            />
            <div className="flex items-center justify-end gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setAddingCard(false);
                  setNewCardTitle('');
                  setNewCardConsortium('');
                }}
                className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-md bg-cobalt-600 hover:bg-cobalt-500 text-white text-xs font-semibold transition-colors"
              >
                Criar Proposta
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Rodapé da Coluna: Botão Adicionar Proposta */}
      {!addingCard && (
        <div className="p-2.5 border-t border-slate-800/70">
          <button
            type="button"
            onClick={() => setAddingCard(true)}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-cobalt-300 hover:bg-slate-800/70 border border-transparent hover:border-slate-700/80 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar proposta técnica
          </button>
        </div>
      )}
    </section>
  );
};
