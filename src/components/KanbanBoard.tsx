import React, { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { Plus, X } from 'lucide-react';
import type {
  Engineer,
  KanbanColumn as KanbanColumnType,
  ProposalCard,
  ProposalStatus,
} from '../types/kanban';
import { KanbanCard } from './KanbanCard';
import { KanbanColumn } from './KanbanColumn';

interface KanbanBoardProps {
  columns: KanbanColumnType[];
  allCards: ProposalCard[];
  visibleCards: ProposalCard[];
  members: Engineer[];
  onReorderColumns: (columns: KanbanColumnType[]) => void;
  onUpdateCardsOrder: (cards: ProposalCard[]) => void;
  onOpenCard: (cardId: string) => void;
  onCardStatusChange: (cardId: string, status: ProposalStatus) => void;
  onRenameColumn: (columnId: string, title: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onCreateColumn: (title: string) => void;
  onCreateCard: (columnId: string, title: string, consortium: string) => void;
  showInlineNewColumn: boolean;
  setShowInlineNewColumn: (open: boolean) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  columns,
  allCards,
  visibleCards,
  members,
  onReorderColumns,
  onUpdateCardsOrder,
  onOpenCard,
  onCardStatusChange,
  onRenameColumn,
  onDeleteColumn,
  onCreateColumn,
  onCreateCard,
  showInlineNewColumn,
  setShowInlineNewColumn,
}) => {
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null);
  const [newColumnTitle, setNewColumnTitle] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const sortedColumns = useMemo(
    () => [...columns].sort((a, b) => a.order - b.order),
    [columns]
  );

  const membersById = useMemo(() => {
    const map: Record<string, Engineer> = {};
    for (const m of members) map[m.id] = m;
    return map;
  }, [members]);

  const activeCard = useMemo(
    () => (activeCardId ? allCards.find((c) => c.id === activeCardId) ?? null : null),
    [activeCardId, allCards]
  );

  const activeColumn = useMemo(
    () => (activeColumnId ? columns.find((c) => c.id === activeColumnId) ?? null : null),
    [activeColumnId, columns]
  );

  const getColumnCards = (colId: string, source: ProposalCard[] = visibleCards) =>
    source
      .filter((c) => c.columnId === colId)
      .sort((a, b) => a.order - b.order);

  const handleDragStart = (event: DragStartEvent) => {
    const type = event.active.data.current?.type;
    if (type === 'card') {
      setActiveCardId(String(event.active.id));
    } else if (type === 'column') {
      setActiveColumnId(String(event.active.id));
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeType = active.data.current?.type;
    if (activeType !== 'card') return;

    const draggedId = String(active.id);
    const overId = String(over.id);
    if (draggedId === overId) return;

    const draggedCard = allCards.find((c) => c.id === draggedId);
    if (!draggedCard) return;

    const overType = over.data.current?.type;
    let targetColumnId: string | null = null;

    if (overType === 'column') {
      targetColumnId = overId;
    } else if (overType === 'card') {
      const overCard = allCards.find((c) => c.id === overId);
      if (overCard) targetColumnId = overCard.columnId;
    }

    if (!targetColumnId || draggedCard.columnId === targetColumnId) return;

    // Move card entre colunas durante o drag para feedback fluido
    const updated = allCards.map((c) => ({ ...c }));
    const movingIdx = updated.findIndex((c) => c.id === draggedId);
    if (movingIdx === -1) return;

    const oldColId = updated[movingIdx].columnId;
    updated[movingIdx].columnId = targetColumnId;

    // Recalcula ordem na coluna antiga
    const oldColCards = updated
      .filter((c) => c.columnId === oldColId)
      .sort((a, b) => a.order - b.order);
    oldColCards.forEach((c, idx) => {
      c.order = idx;
    });

    // Insere na posição correta na coluna destino
    const destCards = updated
      .filter((c) => c.columnId === targetColumnId && c.id !== draggedId)
      .sort((a, b) => a.order - b.order);

    let insertIndex = destCards.length;
    if (overType === 'card') {
      const overIdxInDest = destCards.findIndex((c) => c.id === overId);
      if (overIdxInDest >= 0) insertIndex = overIdxInDest;
    }

    destCards.splice(insertIndex, 0, updated[movingIdx]);
    destCards.forEach((c, idx) => {
      c.order = idx;
    });

    onUpdateCardsOrder(updated);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCardId(null);
    setActiveColumnId(null);

    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);

    const activeType = active.data.current?.type;

    if (activeType === 'column') {
      if (activeId === overId) return;
      const oldIndex = sortedColumns.findIndex((c) => c.id === activeId);
      const newIndex = sortedColumns.findIndex((c) => c.id === overId);
      if (oldIndex === -1 || newIndex === -1) return;

      const reordered = arrayMove(sortedColumns, oldIndex, newIndex).map((col, idx) => ({
        ...col,
        order: idx,
      }));
      onReorderColumns(reordered);
      return;
    }

    if (activeType === 'card') {
      if (activeId === overId) return;
      const draggedCard = allCards.find((c) => c.id === activeId);
      const overCard = allCards.find((c) => c.id === overId);
      if (!draggedCard || !overCard) return;

      if (draggedCard.columnId === overCard.columnId) {
        const colCards = allCards
          .filter((c) => c.columnId === draggedCard.columnId)
          .sort((a, b) => a.order - b.order);
        const oldIdx = colCards.findIndex((c) => c.id === activeId);
        const newIdx = colCards.findIndex((c) => c.id === overId);
        if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;

        const reorderedColCards = arrayMove(colCards, oldIdx, newIdx);
        const orderMap = new Map(reorderedColCards.map((c, idx) => [c.id, idx]));

        const updated = allCards.map((c) =>
          orderMap.has(c.id) ? { ...c, order: orderMap.get(c.id)! } : c
        );
        onUpdateCardsOrder(updated);
      }
    }
  };

  const handleAddColumnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColumnTitle.trim()) return;
    onCreateColumn(newColumnTitle.trim());
    setNewColumnTitle('');
    setShowInlineNewColumn(false);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex-1 overflow-x-auto overflow-y-hidden px-4 lg:px-6 py-5">
        <div className="flex items-start gap-4 h-full min-h-[calc(100vh-170px)]">
          <SortableContext
            items={sortedColumns.map((c) => c.id)}
            strategy={horizontalListSortingStrategy}
          >
            {sortedColumns.map((col) => (
              <KanbanColumn
                key={col.id}
                column={col}
                cards={getColumnCards(col.id)}
                membersById={membersById}
                onOpenCard={onOpenCard}
                onCardStatusChange={onCardStatusChange}
                onRenameColumn={onRenameColumn}
                onDeleteColumn={onDeleteColumn}
                onCreateCard={onCreateCard}
              />
            ))}
          </SortableContext>

          {/* Nova Coluna / Lista */}
          <div className="w-[300px] shrink-0">
            {showInlineNewColumn ? (
              <form
                onSubmit={handleAddColumnSubmit}
                className="rounded-2xl bg-obsidian-900 border border-cobalt-500/50 p-3.5 space-y-2.5 shadow-xl"
              >
                <label className="block text-xs font-semibold text-slate-200">
                  Nome da Nova Lista
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={newColumnTitle}
                  onChange={(e) => setNewColumnTitle(e.target.value)}
                  placeholder="Ex.: Aguardando Esclarecimentos..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cobalt-500"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowInlineNewColumn(false);
                      setNewColumnTitle('');
                    }}
                    className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-cobalt-600 hover:bg-cobalt-500 text-white text-xs font-semibold"
                  >
                    Adicionar Lista
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowInlineNewColumn(true)}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl border border-dashed border-slate-700/90 bg-obsidian-900/45 hover:bg-obsidian-900/80 hover:border-cobalt-500/50 text-xs font-medium text-slate-400 hover:text-cobalt-300 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Adicionar outra lista
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Overlay fluido durante o Drag */}
      <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}>
        {activeCard ? (
          <div className="w-[308px]">
            <KanbanCard
              card={activeCard}
              assignee={membersById[activeCard.assigneeId]}
              onOpen={() => {}}
              onStatusChange={() => {}}
              isOverlay
            />
          </div>
        ) : activeColumn ? (
          <KanbanColumn
            column={activeColumn}
            cards={getColumnCards(activeColumn.id)}
            membersById={membersById}
            onOpenCard={() => {}}
            onCardStatusChange={() => {}}
            onRenameColumn={() => {}}
            onDeleteColumn={() => {}}
            onCreateCard={() => {}}
            isOverlay
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
