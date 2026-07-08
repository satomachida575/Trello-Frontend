import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCorners,
} from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import Navbar from '../../components/navbar/Navbar';
import ListColumn from '../../components/list/List';
import CardItem from '../../components/card/Card';
import CardDetail from '../../components/card/CardDetail';
import { boardApi } from '../../api/board.api';
import { listApi } from '../../api/list.api';
import { cardApi } from '../../api/card.api';
import { labelApi } from '../../api/label.api';
import { useBoardStore } from '../../store/board.store';
import { useSocket } from '../../hooks/useSocket';
import { useBoardSocket } from '../../hooks/useBoardSocket';

export default function BoardPage() {
  const { boardId } = useParams();
  const { board, setBoard, addList } = useBoardStore();
  const [activeCard, setActiveCard] = useState(null);
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [showAddList, setShowAddList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [filterLabels, setFilterLabels] = useState(new Set());

  useSocket();
  useBoardSocket(boardId);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const { data: boardData, isLoading } = useQuery({
    queryKey: ['board', boardId],
    queryFn: () => boardApi.getOne(boardId),
  });

  const { data: labels = [] } = useQuery({
    queryKey: ['labels', boardId],
    queryFn: () => labelApi.getAll(boardId),
  });

  const toggleFilter = (id) =>
    setFilterLabels((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  useEffect(() => {
    if (boardData) setBoard(boardData);
  }, [boardData]);

  const createList = useMutation({
    mutationFn: () => listApi.create({ name: newListName, boardId }),
    onSuccess: (list) => {
      addList(list);
      setNewListName('');
      setShowAddList(false);
    },
  });

  const moveCardMutation = useMutation({
    mutationFn: ({ id, listId, position }) => cardApi.move(id, { listId, position }),
  });

  const handleDragStart = ({ active }) => {
    const card = board?.lists.flatMap((l) => l.cards || []).find((c) => c.id === active.id);
    if (card) setActiveCard(card);
  };

  const handleDragEnd = ({ active, over }) => {
    setActiveCard(null);
    if (!over || active.id === over.id) return;

    const srcList = board.lists.find((l) => l.cards?.some((c) => c.id === active.id));
    if (!srcList) return;

    const destList = board.lists.find(
      (l) => l.id === over.id || l.cards?.some((c) => c.id === over.id)
    );
    if (!destList) return;

    const destCards = destList.cards || [];
    const overIdx = destCards.findIndex((c) => c.id === over.id);
    const position =
      overIdx >= 0
        ? ((destCards[overIdx - 1]?.position ?? 0) + destCards[overIdx].position) / 2
        : (destCards[destCards.length - 1]?.position ?? 0) + 65536;

    useBoardStore.getState().moveCard(active.id, srcList.id, destList.id, position);
    moveCardMutation.mutate({ id: active.id, listId: destList.id, position });
  };

  if (isLoading || !board) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-white">Loading board...</div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: board.background || 'linear-gradient(135deg,#0052cc,#0065ff)' }}
    >
      <Navbar />
      <div className="flex items-center gap-3 px-4 py-2 flex-wrap">
        <h1 className="text-white font-bold text-xl">{board.name}</h1>
        {labels.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-white/70 text-xs">Filter:</span>
            {labels.map((l) => {
              const active = filterLabels.has(l.id);
              return (
                <button
                  key={l.id}
                  onClick={() => toggleFilter(l.id)}
                  className={`px-2 py-0.5 rounded text-xs text-white font-medium ${active ? 'ring-2 ring-white' : 'opacity-70 hover:opacity-100'}`}
                  style={{ background: l.color }}
                  title={l.name}
                >
                  {l.name || '  '}
                </button>
              );
            })}
            {filterLabels.size > 0 && (
              <button onClick={() => setFilterLabels(new Set())} className="text-white/80 text-xs underline">
                Clear
              </button>
            )}
          </div>
        )}
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-3 px-4 pb-4 overflow-x-auto flex-1 items-start">
          <SortableContext
            items={board.lists.map((l) => l.id)}
            strategy={horizontalListSortingStrategy}
          >
            {board.lists.map((list) => (
              <ListColumn
                key={list.id}
                list={list}
                onCardClick={setSelectedCardId}
                boardId={boardId}
                filterLabels={filterLabels}
              />
            ))}
          </SortableContext>

          {showAddList ? (
            <div className="bg-gray-100 rounded-xl p-2 w-72 flex-shrink-0">
              <input
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="Enter list title..."
                className="w-full rounded px-2 py-1.5 text-sm border focus:outline-none focus:ring-2 focus:ring-primary mb-2"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && newListName && createList.mutate()}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => newListName && createList.mutate()}
                  className="btn-primary text-xs px-3 py-1.5"
                >
                  Add list
                </button>
                <button onClick={() => setShowAddList(false)} className="btn-ghost text-xs">
                  x
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddList(true)}
              className="w-72 flex-shrink-0 h-10 bg-white/20 hover:bg-white/30 text-white rounded-xl text-sm font-medium"
            >
              + Add a list
            </button>
          )}
        </div>

        <DragOverlay>{activeCard && <CardItem card={activeCard} isDragging />}</DragOverlay>
      </DndContext>

      {selectedCardId && (
        <CardDetail cardId={selectedCardId} boardId={boardId} onClose={() => setSelectedCardId(null)} />
      )}
    </div>
  );
}
