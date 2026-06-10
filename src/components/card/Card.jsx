import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format } from 'date-fns';

export default function CardItem({ card, onCardClick, isDragging }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isSorting } = useSortable({
    id: card.id,
    disabled: isDragging,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSorting ? 0.4 : 1,
  };

  const overdue = card.dueDate && !card.isCompleted && new Date(card.dueDate) < new Date();

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="card-item group"
      onClick={() => onCardClick?.(card.id)}
    >
      {card.coverImage && (
        <div className="h-8 rounded mb-2 -mx-0 -mt-0 rounded-t" style={{ background: card.coverImage }} />
      )}

      {card.labels?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-1.5">
          {card.labels.map(({ label }) => (
            <span
              key={label.id}
              className="h-2 w-8 rounded-full"
              style={{ background: label.color }}
              title={label.name}
            />
          ))}
        </div>
      )}

      <p className="text-sm text-gray-800 font-medium leading-snug">{card.title}</p>

      <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
        {card.dueDate && (
          <span className={`px-1.5 py-0.5 rounded flex items-center gap-1 ${card.isCompleted ? 'bg-green-100 text-green-700' : overdue ? 'bg-red-100 text-red-700' : 'bg-yellow-50 text-yellow-700'}`}>
            {format(new Date(card.dueDate), 'MMM d')}
          </span>
        )}
        {card._count?.comments > 0 && (
          <span className="flex items-center gap-0.5">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            {card._count.comments}
          </span>
        )}
        {card._count?.checklists > 0 && (
          <span className="flex items-center gap-0.5">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </span>
        )}
        {card.members?.length > 0 && (
          <div className="flex -space-x-1 ml-auto">
            {card.members.slice(0, 3).map(({ user }) => (
              <div key={user.id} title={user.name} className="w-5 h-5 rounded-full bg-blue-500 border border-white flex items-center justify-center text-white text-[10px] font-semibold">
                {user.name[0]}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
