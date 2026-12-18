import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { createInitialBoardState } from './data/initialData';
import { getBoardRepository } from './services/storageRepository';
import type {
  BoardFilters,
  BoardState,
  Engineer,
  KanbanColumn,
  ProposalCard,
  ProposalStatus,
} from './types/kanban';
import { getRelativeIsoDate } from './utils/dateUtils';
import { CardDetailModal } from './components/CardDetailModal';
import { Header } from './components/Header';
import { KanbanBoard } from './components/KanbanBoard';
import { TeamManagerModal } from './components/TeamManagerModal';

const COLUMN_ACCENTS = ['#38BDF8', '#3B82F6', '#F59E0B', '#10B981', '#8B5CF6', '#EC4899'];

interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

export const App: React.FC = () => {
  const repository = useMemo(() => getBoardRepository(), []);
  const [board, setBoard] = useState<BoardState>(() => createInitialBoardState());
  const [hydrated, setHydrated] = useState(false);

  const [filters, setFilters] = useState<BoardFilters>({
    search: '',
    assigneeId: null,
    status: 'Todos',
    consortium: '',
  });

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [showInlineNewColumn, setShowInlineNewColumn] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  };

  // Carrega estado inicial da camada de repositório (localStorage / futuro Supabase)
  useEffect(() => {
    let mounted = true;
    repository.loadBoard().then((loaded) => {
      if (mounted) {
        setBoard(loaded);
        setHydrated(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, [repository]);

  // Salva automaticamente qualquer alteração após hidratação
  useEffect(() => {
    if (!hydrated) return;
    const handle = window.setTimeout(() => {
      repository.saveBoard(board);
    }, 150);
    return () => window.clearTimeout(handle);
  }, [board, hydrated, repository]);

  // Fecha modais com Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (teamModalOpen) setTeamModalOpen(false);
        else if (selectedCardId) setSelectedCardId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [teamModalOpen, selectedCardId]);

  const consortiums = useMemo(() => {
    const unique = new Set<string>();
    for (const c of board.cards) {
      if (c.consortium.trim()) unique.add(c.consortium.trim());
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [board.cards]);

  const visibleCards = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return board.cards.filter((card) => {
      if (filters.assigneeId && card.assigneeId !== filters.assigneeId) return false;
      if (filters.status !== 'Todos' && card.status !== filters.status) return false;
      if (filters.consortium && card.consortium !== filters.consortium) return false;

      if (q) {
        const haystack = [
          card.title,
          card.consortium,
          card.code,
          card.description,
          ...card.disciplines,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [board.cards, filters]);

  const selectedCard = useMemo(
    () => (selectedCardId ? board.cards.find((c) => c.id === selectedCardId) ?? null : null),
    [board.cards, selectedCardId]
  );

  // Handlers de Board / Colunas
  const handleBoardTitleChange = (boardTitle: string) => {
    setBoard((prev) => ({ ...prev, boardTitle }));
  };

  const handleReorderColumns = (columns: KanbanColumn[]) => {
    setBoard((prev) => ({ ...prev, columns }));
  };

  const handleCreateColumn = (title: string) => {
    const newCol: KanbanColumn = {
      id: `col-${Date.now()}`,
      title,
      order: board.columns.length,
      accentColor: COLUMN_ACCENTS[board.columns.length % COLUMN_ACCENTS.length],
    };
    setBoard((prev) => ({
      ...prev,
      columns: [...prev.columns, newCol],
    }));
    showToast(`Lista "${title}" criada.`);
  };

  const handleRenameColumn = (columnId: string, title: string) => {
    setBoard((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === columnId ? { ...col, title } : col
      ),
    }));
  };

  const handleDeleteColumn = (columnId: string) => {
    const col = board.columns.find((c) => c.id === columnId);
    if (!col) return;
    if (board.columns.length <= 1) {
      showToast('Mantenha pelo menos uma lista no quadro.', 'error');
      return;
    }

    const cardsInCol = board.cards.filter((c) => c.columnId === columnId);
    if (cardsInCol.length > 0) {
      const confirmed = window.confirm(
        `A lista "${col.title}" possui ${cardsInCol.length} proposta(s). Deseja excluir a lista e seus cards?`
      );
      if (!confirmed) return;
    }

    setBoard((prev) => ({
      ...prev,
      columns: prev.columns
        .filter((c) => c.id !== columnId)
        .map((c, idx) => ({ ...c, order: idx })),
      cards: prev.cards.filter((c) => c.columnId !== columnId),
    }));
    showToast(`Lista "${col.title}" removida.`);
  };

  // Handlers de Cards
  const handleCreateCard = (columnId: string, title: string, consortium: string) => {
    const colCards = board.cards.filter((c) => c.columnId === columnId);
    const nextNum = String(board.cards.length + 101).padStart(3, '0');
    const now = new Date().toISOString();

    const newCard: ProposalCard = {
      id: `card-${Date.now()}`,
      columnId,
      order: colCards.length,
      code: `ED-2026-${nextNum}`,
      title,
      consortium,
      status: 'Recebido',
      assigneeId: filters.assigneeId || board.members[0]?.id || '',
      dueDate: getRelativeIsoDate(10),
      disciplines: ['Projeto Executivo'],
      description: '',
      edital: null,
      termoReferencia: null,
      attachments: [],
      checklists: [],
      comments: [],
      aiChat: [],
      createdAt: now,
      updatedAt: now,
    };

    setBoard((prev) => ({
      ...prev,
      cards: [...prev.cards, newCard],
    }));
    setSelectedCardId(newCard.id);
    showToast('Nova proposta técnica adicionada.');
  };

  const handleUpdateCardsOrder = (cards: ProposalCard[]) => {
    setBoard((prev) => ({ ...prev, cards }));
  };

  const handleCardStatusChange = (cardId: string, status: ProposalStatus) => {
    setBoard((prev) => ({
      ...prev,
      cards: prev.cards.map((c) =>
        c.id === cardId ? { ...c, status, updatedAt: new Date().toISOString() } : c
      ),
    }));
  };

  const handleUpdateCard = (updated: ProposalCard) => {
    setBoard((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => (c.id === updated.id ? updated : c)),
    }));
  };

  const handleDeleteCard = (cardId: string) => {
    setSelectedCardId(null);
    setBoard((prev) => ({
      ...prev,
      cards: prev.cards.filter((c) => c.id !== cardId),
    }));
    showToast('Proposta removida do quadro.');
  };

  const handleDuplicateCard = (source: ProposalCard) => {
    const colCount = board.cards.filter((c) => c.columnId === source.columnId).length;
    const now = new Date().toISOString();
    const copy: ProposalCard = {
      ...source,
      id: `card-${Date.now()}`,
      title: `${source.title} (Cópia)`,
      order: colCount,
      comments: [],
      aiChat: [],
      createdAt: now,
      updatedAt: now,
    };
    setBoard((prev) => ({
      ...prev,
      cards: [...prev.cards, copy],
    }));
    setSelectedCardId(copy.id);
    showToast('Proposta duplicada com sucesso.');
  };

  // Handlers de Equipe
  const handleAddMember = (memberData: Omit<Engineer, 'id'>) => {
    const newMember: Engineer = {
      ...memberData,
      id: `eng-${Date.now()}`,
    };
    setBoard((prev) => ({
      ...prev,
      members: [...prev.members, newMember],
    }));
    showToast(`${newMember.name} adicionado à equipe.`);
  };

  const handleUpdateMember = (member: Engineer) => {
    setBoard((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === member.id ? member : m)),
    }));
    showToast(`Dados de ${member.name} atualizados.`);
  };

  const handleDeleteMember = (memberId: string) => {
    if (board.members.length <= 1) return;
    const remaining = board.members.filter((m) => m.id !== memberId);
    const fallbackAssigneeId = remaining[0].id;

    setBoard((prev) => ({
      ...prev,
      members: remaining,
      cards: prev.cards.map((c) =>
        c.assigneeId === memberId ? { ...c, assigneeId: fallbackAssigneeId } : c
      ),
    }));

    if (filters.assigneeId === memberId) {
      setFilters((prev) => ({ ...prev, assigneeId: null }));
    }
    showToast('Membro removido da equipe.');
  };

  // Backup JSON Export / Import & Reset
  const handleExportJson = () => {
    const json = repository.exportBackupJson(board);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.download = `engflow-proposal-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exportado com sucesso.');
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const imported = repository.parseBackupJson(text);
      setBoard(imported);
      setSelectedCardId(null);
      setFilters({ search: '', assigneeId: null, status: 'Todos', consortium: '' });
      showToast('Backup JSON importado e aplicado ao quadro.');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Arquivo JSON inválido.',
        'error'
      );
    }
  };

  const handleResetDemo = async () => {
    if (
      !window.confirm(
        'Restaurar o quadro para os dados iniciais de demonstração? Alterações locais não exportadas serão substituídas.'
      )
    ) {
      return;
    }
    const fresh = await repository.resetToDemo();
    setBoard(fresh);
    setSelectedCardId(null);
    setFilters({ search: '', assigneeId: null, status: 'Todos', consortium: '' });
    showToast('Dados iniciais de demonstração restaurados.');
  };

  return (
    <div className="min-h-screen flex flex-col eng-grid-bg text-slate-100">
      <Header
        boardTitle={board.boardTitle}
        onBoardTitleChange={handleBoardTitleChange}
        members={board.members}
        consortiums={consortiums}
        filters={filters}
        onFiltersChange={setFilters}
        totalCards={board.cards.length}
        filteredCardsCount={visibleCards.length}
        onAddColumnClick={() => setShowInlineNewColumn(true)}
        onOpenTeamModal={() => setTeamModalOpen(true)}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onResetDemo={handleResetDemo}
      />

      <main className="flex-1 flex flex-col min-h-0">
        <KanbanBoard
          columns={board.columns}
          allCards={board.cards}
          visibleCards={visibleCards}
          members={board.members}
          onReorderColumns={handleReorderColumns}
          onUpdateCardsOrder={handleUpdateCardsOrder}
          onOpenCard={setSelectedCardId}
          onCardStatusChange={handleCardStatusChange}
          onRenameColumn={handleRenameColumn}
          onDeleteColumn={handleDeleteColumn}
          onCreateColumn={handleCreateColumn}
          onCreateCard={handleCreateCard}
          showInlineNewColumn={showInlineNewColumn}
          setShowInlineNewColumn={setShowInlineNewColumn}
        />
      </main>

      {/* Modal Completo de Detalhes do Card */}
      {selectedCard && (
        <CardDetailModal
          card={selectedCard}
          columns={board.columns}
          members={board.members}
          onClose={() => setSelectedCardId(null)}
          onUpdateCard={handleUpdateCard}
          onDeleteCard={handleDeleteCard}
          onDuplicateCard={handleDuplicateCard}
        />
      )}

      {/* Modal de Gerenciamento de Equipe */}
      {teamModalOpen && (
        <TeamManagerModal
          members={board.members}
          cards={board.cards}
          onClose={() => setTeamModalOpen(false)}
          onAddMember={handleAddMember}
          onUpdateMember={handleUpdateMember}
          onDeleteMember={handleDeleteMember}
        />
      )}

      {/* Toast discreto */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[80] flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl text-xs font-medium text-slate-100">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
};

export default App;
