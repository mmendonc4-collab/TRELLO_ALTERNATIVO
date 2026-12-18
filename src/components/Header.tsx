import React, { useRef, useState } from 'react';
import {
  Building2,
  Download,
  FilterX,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Upload,
  Users,
  Check,
} from 'lucide-react';
import {
  PROPOSAL_STATUSES,
  type BoardFilters,
  type Engineer,
  type ProposalStatus,
} from '../types/kanban';

interface HeaderProps {
  boardTitle: string;
  onBoardTitleChange: (title: string) => void;
  members: Engineer[];
  consortiums: string[];
  filters: BoardFilters;
  onFiltersChange: (next: BoardFilters) => void;
  totalCards: number;
  filteredCardsCount: number;
  onAddColumnClick: () => void;
  onOpenTeamModal: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onResetDemo: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  boardTitle,
  onBoardTitleChange,
  members,
  consortiums,
  filters,
  onFiltersChange,
  totalCards,
  filteredCardsCount,
  onAddColumnClick,
  onOpenTeamModal,
  onExportJson,
  onImportJson,
  onResetDemo,
}) => {
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(boardTitle);
  const importInputRef = useRef<HTMLInputElement>(null);

  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    Boolean(filters.assigneeId) ||
    filters.status !== 'Todos' ||
    Boolean(filters.consortium);

  const commitTitle = () => {
    const cleaned = draftTitle.trim();
    if (cleaned) {
      onBoardTitleChange(cleaned);
    } else {
      setDraftTitle(boardTitle);
    }
    setEditingTitle(false);
  };

  const handleStatusSelect = (status: ProposalStatus | 'Todos') => {
    onFiltersChange({ ...filters, status });
  };

  const handleToggleMemberFilter = (memberId: string) => {
    onFiltersChange({
      ...filters,
      assigneeId: filters.assigneeId === memberId ? null : memberId,
    });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-obsidian-950/90 backdrop-blur-md">
      {/* Linha Superior: Marca, Nome Editável do Quadro e Ações Globais */}
      <div className="px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          {/* Logo EngFlow Proposal */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cobalt-500 to-cobalt-700 flex items-center justify-center shadow-lg shadow-cobalt-600/25 ring-1 ring-cobalt-400/30">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                EngFlow
                <span className="text-cobalt-400 font-semibold">Proposal</span>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                Engenharia & Licitações
              </span>
            </div>
          </div>

          <div className="h-6 w-px bg-slate-800 hidden sm:block shrink-0" />

          {/* Nome Editável do Quadro */}
          <div className="min-w-0">
            {editingTitle ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  autoFocus
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  onBlur={commitTitle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitTitle();
                    if (e.key === 'Escape') {
                      setDraftTitle(boardTitle);
                      setEditingTitle(false);
                    }
                  }}
                  className="bg-slate-900 border border-cobalt-500/70 rounded-md px-2.5 py-1 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-cobalt-500/40 w-64 sm:w-80"
                />
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commitTitle();
                  }}
                  className="p-1.5 rounded-md bg-cobalt-600 text-white hover:bg-cobalt-500"
                  title="Salvar título"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraftTitle(boardTitle);
                  setEditingTitle(true);
                }}
                title="Clique para renomear o quadro"
                className="group flex items-center gap-2 max-w-full px-2 py-1 -ml-2 rounded-md hover:bg-slate-800/70 transition-colors text-left"
              >
                <h1 className="text-sm sm:text-base font-semibold text-slate-100 truncate">
                  {boardTitle}
                </h1>
                <Pencil className="w-3.5 h-3.5 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </button>
            )}
          </div>
        </div>

        {/* Ações da Barra Superior */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenTeamModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-slate-200 border border-slate-700/80 hover:border-slate-600 hover:bg-slate-800 transition-colors"
            title="Gerenciar equipe de engenheiros"
          >
            <Users className="w-3.5 h-3.5 text-cobalt-400" />
            <span className="hidden md:inline">Equipe</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-[10px] font-mono text-slate-300">
              {members.length}
            </span>
          </button>

          <div className="hidden sm:flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
            <button
              type="button"
              onClick={onExportJson}
              title="Exportar Backup JSON"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden lg:inline">Exportar</span>
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              title="Importar Backup JSON"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden lg:inline">Importar</span>
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              title="Restaurar dados iniciais de demonstração"
              className="inline-flex items-center px-2 py-1 rounded-md text-xs text-slate-400 hover:text-amber-300 hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportJson(file);
                e.target.value = '';
              }
            }}
          />

          <button
            type="button"
            onClick={onAddColumnClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-cobalt-600 hover:bg-cobalt-500 text-white shadow-sm shadow-cobalt-600/30 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Lista</span>
          </button>
        </div>
      </div>

      {/* Segunda Linha: Busca e Filtros Instantâneos */}
      <div className="px-4 lg:px-6 py-2.5 border-t border-slate-800/70 bg-obsidian-900/75 flex flex-wrap items-center gap-3">
        {/* Busca Instantânea */}
        <div className="relative flex-1 min-w-[210px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            placeholder="Buscar proposta, código, disciplina..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700/80 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500 focus:ring-1 focus:ring-cobalt-500/40 transition-colors"
          />
        </div>

        {/* Filtro por Engenheiro Responsável (Avatares Circulares) */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-slate-400 hidden xl:inline">
            Responsável:
          </span>
          <div className="flex items-center -space-x-1.5 hover:space-x-0.5 transition-all">
            {members.map((member) => {
              const isSelected = filters.assigneeId === member.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => handleToggleMemberFilter(member.id)}
                  title={`${member.name} — ${member.role} (${member.specialty})`}
                  className={`relative group rounded-full transition-transform focus:outline-none ${
                    isSelected
                      ? 'z-20 scale-110 ring-2 ring-cobalt-400 ring-offset-2 ring-offset-obsidian-900'
                      : 'hover:z-10 hover:scale-105 ring-2 ring-obsidian-900 opacity-85 hover:opacity-100'
                  }`}
                >
                  <img
                    src={member.avatarUrl}
                    alt={member.name}
                    className="w-7 h-7 rounded-full object-cover bg-slate-800"
                  />
                  {isSelected && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-cobalt-400 border-2 border-obsidian-900" />
                  )}
                </button>
              );
            })}
          </div>
          {filters.assigneeId && (
            <span className="text-[11px] text-cobalt-300 font-medium bg-cobalt-500/15 border border-cobalt-500/30 rounded-full px-2 py-0.5 max-w-[140px] truncate">
              {members.find((m) => m.id === filters.assigneeId)?.name}
            </span>
          )}
        </div>

        <div className="h-5 w-px bg-slate-800 hidden md:block" />

        {/* Filtro por Status da Proposta */}
        <div className="flex items-center bg-slate-900/90 border border-slate-800 rounded-lg p-0.5">
          {(['Todos', ...PROPOSAL_STATUSES] as const).map((st) => {
            const active = filters.status === st;
            const dotClass =
              st === 'Recebido'
                ? 'bg-sky-400'
                : st === 'Em Produção'
                ? 'bg-amber-400'
                : st === 'Finalizado'
                ? 'bg-emerald-400'
                : '';

            return (
              <button
                key={st}
                type="button"
                onClick={() => handleStatusSelect(st)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  active
                    ? 'bg-cobalt-600/25 text-white border border-cobalt-500/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {dotClass && <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />}
                {st}
              </button>
            );
          })}
        </div>

        {/* Filtro por Consórcio ou Empresa */}
        <div className="relative flex items-center">
          <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
          <select
            value={filters.consortium}
            onChange={(e) => onFiltersChange({ ...filters, consortium: e.target.value })}
            aria-label="Filtrar por Consórcio ou Empresa"
            className="pl-8 pr-7 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-cobalt-500 cursor-pointer max-w-[220px] truncate"
          >
            <option value="">Todos os Consórcios / Empresas</option>
            {consortiums.map((cons) => (
              <option key={cons} value={cons}>
                {cons}
              </option>
            ))}
          </select>
        </div>

        {/* Limpar Filtros e Contagem */}
        <div className="ml-auto flex items-center gap-2.5">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() =>
                onFiltersChange({
                  search: '',
                  assigneeId: null,
                  status: 'Todos',
                  consortium: '',
                })
              }
              className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-300 hover:text-rose-200 bg-rose-500/10 border border-rose-500/25 px-2.5 py-1 rounded-md transition-colors"
            >
              <FilterX className="w-3.5 h-3.5" />
              Limpar filtros
            </button>
          )}
          <span className="text-[11px] font-mono text-slate-400">
            {filteredCardsCount === totalCards
              ? `${totalCards} propostas`
              : `${filteredCardsCount} de ${totalCards} propostas`}
          </span>
        </div>
      </div>
    </header>
  );
};
