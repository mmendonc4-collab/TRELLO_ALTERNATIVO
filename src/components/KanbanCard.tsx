import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckSquare,
  FileCheck2,
  FileText,
  MessageSquare,
} from 'lucide-react';
import type { Engineer, ProposalCard, ProposalStatus } from '../types/kanban';
import { getDueDateUrgency } from '../utils/dateUtils';
import { StatusBadge } from './StatusBadge';

interface KanbanCardProps {
  card: ProposalCard;
  assignee?: Engineer;
  onOpen: (cardId: string) => void;
  onStatusChange: (cardId: string, status: ProposalStatus) => void;
  isOverlay?: boolean;
}

export const KanbanCard: React.FC<KanbanCardProps> = ({
  card,
  assignee,
  onOpen,
  onStatusChange,
  isOverlay = false,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: 'card',
      card,
    },
    disabled: isOverlay,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const totalChecklistItems = card.checklists.reduce((acc, c) => acc + c.items.length, 0);
  const completedChecklistItems = card.checklists.reduce(
    (acc, c) => acc + c.items.filter((i) => i.completed).length,
    0
  );

  const urgency = getDueDateUrgency(card.dueDate, card.status === 'Finalizado');
  const hasEdital = Boolean(card.edital);
  const hasTr = Boolean(card.termoReferencia);

  const shortEngineerName = assignee
    ? assignee.name.replace(/^Eng\.\s*/i, '').split(' ').slice(0, 2).join(' ')
    : 'Sem responsável';

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(card.id)}
      className={`group relative rounded-xl bg-obsidian-800/95 border transition-all duration-150 select-none cursor-pointer pb-4 pt-3 px-3.5 ${
        isDragging
          ? 'opacity-35 border-cobalt-500/60 ring-2 ring-cobalt-500/30'
          : isOverlay
          ? 'border-cobalt-400/70 shadow-2xl shadow-black/70 rotate-[1.2deg] scale-[1.02] cursor-grabbing'
          : 'border-slate-700/70 hover:border-cobalt-500/60 shadow-card hover:shadow-card-hover'
      }`}
    >
      {/* Topo do Card: Badge da Proponente (Consórcio ou Empresa) + Status Controlável */}
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div
          title={`Proponente: ${card.consortium}`}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cobalt-600/15 border border-cobalt-400/30 text-cobalt-200 max-w-[66%] min-w-0"
        >
          <Building2 className="w-3.5 h-3.5 text-cobalt-400 shrink-0" />
          <span className="text-[11px] font-semibold tracking-tight truncate">
            {card.consortium}
          </span>
        </div>

        <StatusBadge
          status={card.status}
          onChange={isOverlay ? undefined : (next) => onStatusChange(card.id, next)}
          size="xs"
        />
      </div>

      {/* Código de referência + Título da Proposta Técnica */}
      <div className="mb-2.5">
        {card.code && (
          <span className="inline-block font-mono text-[10px] tracking-wider uppercase text-slate-400 mb-0.5">
            {card.code}
          </span>
        )}
        <h3 className="text-[13.5px] font-semibold text-slate-100 leading-snug group-hover:text-white transition-colors line-clamp-2">
          {card.title}
        </h3>
      </div>

      {/* Etiquetas de Disciplina */}
      {card.disciplines.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {card.disciplines.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-slate-800/90 text-slate-300 border border-slate-700/80"
            >
              {tag}
            </span>
          ))}
          {card.disciplines.length > 3 && (
            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-slate-800 text-slate-400">
              +{card.disciplines.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Indicadores Rápidos no Rodapé (Prazo, Checklist, Comentários, Edital/TR) */}
      <div className="pt-2.5 border-t border-slate-700/60 flex items-center justify-between gap-2 pr-14">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Prazo de entrega */}
          <span
            title={`Prazo de entrega: ${card.dueDate}`}
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10.5px] font-medium border ${
              urgency.state === 'overdue'
                ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                : urgency.state === 'soon'
                ? 'bg-rose-500/12 text-rose-300 border-rose-500/35'
                : urgency.state === 'completed'
                ? 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30'
                : 'bg-slate-800/80 text-slate-300 border-slate-700/70'
            }`}
          >
            {urgency.state === 'overdue' || urgency.state === 'soon' ? (
              <AlertTriangle className="w-3 h-3 shrink-0" />
            ) : (
              <Calendar className="w-3 h-3 shrink-0 opacity-80" />
            )}
            <span>{urgency.label}</span>
          </span>

          {/* Progresso do Checklist */}
          {totalChecklistItems > 0 && (
            <span
              title={`Checklist: ${completedChecklistItems} de ${totalChecklistItems} concluídos`}
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10.5px] font-mono border ${
                completedChecklistItems === totalChecklistItems
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700/70'
              }`}
            >
              <CheckSquare className="w-3 h-3" />
              {completedChecklistItems}/{totalChecklistItems}
            </span>
          )}

          {/* Contagem de Comentários */}
          {card.comments.length > 0 && (
            <span
              title={`${card.comments.length} comentário(s) técnico(s)`}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10.5px] font-mono bg-slate-800/80 text-slate-300 border border-slate-700/70"
            >
              <MessageSquare className="w-3 h-3 text-slate-400" />
              {card.comments.length}
            </span>
          )}

          {/* Indicadores de Edital & Termo de Referência anexados */}
          <span
            title={
              hasEdital
                ? `Edital anexado: ${card.edital?.fileName}`
                : 'Edital ainda não anexado'
            }
            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono border ${
              hasEdital
                ? 'bg-cobalt-500/15 text-cobalt-300 border-cobalt-500/35'
                : 'bg-slate-900/70 text-slate-500 border-slate-800'
            }`}
          >
            {hasEdital ? (
              <FileCheck2 className="w-3 h-3" />
            ) : (
              <FileText className="w-3 h-3 opacity-50" />
            )}
            ED
          </span>

          <span
            title={
              hasTr
                ? `Termo de Referência anexado: ${card.termoReferencia?.fileName}`
                : 'Termo de Referência ainda não anexado'
            }
            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono border ${
              hasTr
                ? 'bg-sky-500/15 text-sky-300 border-sky-500/35'
                : 'bg-slate-900/70 text-slate-500 border-slate-800'
            }`}
          >
            {hasTr ? (
              <FileCheck2 className="w-3 h-3" />
            ) : (
              <FileText className="w-3 h-3 opacity-50" />
            )}
            TR
          </span>
        </div>
      </div>

      {/* Nome do Engenheiro Responsável + Avatar Circular Sobreposto no Canto Inferior Direito */}
      <div className="mt-2.5 flex items-center justify-end pr-10">
        <span className="text-[11px] font-medium text-slate-300 truncate max-w-[175px]">
          {shortEngineerName}
        </span>
      </div>

      {assignee && (
        <div
          className="group/avatar absolute -bottom-2.5 right-3 z-10"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative">
            <img
              src={assignee.avatarUrl}
              alt={assignee.name}
              className="w-10 h-10 rounded-full object-cover bg-slate-900 ring-2 ring-obsidian-950 outline outline-2 outline-cobalt-500/70 shadow-lg shadow-black/60 transition-transform group-hover/avatar:scale-105"
            />
            <span
              style={{ backgroundColor: assignee.accentColor }}
              className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-obsidian-950"
            />
          </div>

          {/* Tooltip detalhado com Cargo e Especialidade */}
          <div className="pointer-events-none opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-150 absolute bottom-full right-0 mb-2 w-56 p-2.5 rounded-lg bg-slate-950 border border-slate-700/90 shadow-2xl z-40">
            <p className="text-xs font-semibold text-white leading-tight">
              {assignee.name}
            </p>
            <p className="text-[11px] text-cobalt-300 font-medium mt-0.5">
              {assignee.role}
            </p>
            <p className="text-[10.5px] text-slate-400 mt-1 leading-snug">
              {assignee.specialty}
            </p>
            {assignee.crea && (
              <p className="text-[10px] font-mono text-slate-500 mt-1">
                {assignee.crea}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
