import { useState } from 'react';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMutation } from '@tanstack/react-query';
import CardItem from '../card/Card';
import { cardApi } from '../../api/card.api';
import { listApi } from '../../api/list.api';
import { useBoardStore } from '../../store/board.store';

export default function ListColumn({ list, onCardClick, boardId, filterLabels }) {
  const [showAddCard, setShowAddCard] = useState(false);
  const [cardTitle, setCardTitle] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [listName, setListName] = useState(list.name);
  const { addCard, updateList } = useBoardStore();

  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: list.id });

  const createCard = useMutation({
    mutationFn: () => cardApi.create({ title: cardTitle, listId: list.id }),
    onSuccess: (card) => {
      addCard(list.id, card);
      setCardTitle('');
      setShowAddCard(false);
    },
  });

  const renameList = useMutation({
    mutationFn: () => listApi.update(list.id, { name: listName }),
    onSuccess: (updated) => { updateList(updated); setEditingName(false); },
  });

  const archiveList = useMutation({
    mutationFn: () => listApi.archive(list.id),
    onSuccess: () => useBoardStore.getState().removeList(list.id),
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const allCards = list.cards || [];
  const cards = filterLabels?.size
    ? allCards.filter((c) => c.labels?.some(({ label }) => filterLabels.has(label.id)))
    : allCards;

  return (
    <div ref={setNodeRef} style={style} className="list-column w-72 flex-shrink-0">
      <div className="flex items-center justify-between mb-2 px-1">
        {editingName ? (
          <input
            value={listName}
            onChange={(e) => setListName(e.target.value)}
            onBlur={() => listName.trim() && renameList.mutate()}
            onKeyDown={(e) => { if (e.key === 'Enter') renameList.mutate(); }}
            className="font-semibold text-sm bg-white rounded px-1 focus:outline-none border w-full"
            autoFocus
          />
        ) : (
          <h3
            className="font-semibold text-sm text-gray-800 cursor-pointer flex-1"
            {...attributes}
            {...listeners}
            onDoubleClick={() => setEditingName(true)}
          >
            {list.name}
            <span className="text-gray-400 font-normal ml-1">{cards.length}</span>
          </h3>
        )}
        <button
          onClick={() => archiveList.mutate()}
          className="text-gray-400 hover:text-gray-600 text-xs ml-2 opacity-0 group-hover:opacity-100"
          title="Archive list"
        >
          ...
        </button>
      </div>

      <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2 min-h-[4px]">
          {cards.map((card) => (
            <CardItem key={card.id} card={card} onCardClick={onCardClick} />
          ))}
        </div>
      </SortableContext>

      {showAddCard ? (
        <div className="mt-2">
          <textarea
            value={cardTitle}
            onChange={(e) => setCardTitle(e.target.value)}
            placeholder="Enter a title for this card..."
            className="w-full rounded px-2 py-1.5 text-sm border focus:outline-none focus:ring-2 focus:ring-primary resize-none mb-2"
            rows={2}
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={() => cardTitle.trim() && createCard.mutate()}
              className="btn-primary text-xs px-3 py-1.5"
            >
              Add card
            </button>
            <button onClick={() => { setShowAddCard(false); setCardTitle(''); }} className="btn-ghost text-xs">
              x
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowAddCard(true)}
          className="w-full text-left text-sm text-gray-600 hover:bg-gray-200 rounded px-2 py-1 mt-2"
        >
          + Add a card
        </button>
      )}
    </div>
  );
}
