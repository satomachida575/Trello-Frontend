import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cardApi } from '../../api/card.api';
import { commentApi } from '../../api/comment.api';
import { checklistApi } from '../../api/checklist.api';
import { format } from 'date-fns';
import LabelPicker from './LabelPicker';

export default function CardDetail({ cardId, boardId, onClose }) {
  const qc = useQueryClient();
  const [comment, setComment] = useState('');
  const [editingDesc, setEditingDesc] = useState(false);
  const [desc, setDesc] = useState('');
  const [showLabels, setShowLabels] = useState(false);

  const { data: card } = useQuery({
    queryKey: ['card', cardId],
    queryFn: () => cardApi.getOne(cardId),
  });

  useEffect(() => {
    if (card) setDesc(card.description || '');
  }, [card?.id]);

  const updateCard = useMutation({
    mutationFn: (data) => cardApi.update(cardId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['card', cardId] }),
  });

  const addComment = useMutation({
    mutationFn: () => commentApi.create(cardId, comment),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['card', cardId] });
      setComment('');
    },
  });

  const deleteComment = useMutation({
    mutationFn: (id) => commentApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['card', cardId] }),
  });

  const addChecklist = useMutation({
    mutationFn: () => checklistApi.create(cardId, { title: 'Checklist' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['card', cardId] }),
  });

  const toggleItem = useMutation({
    mutationFn: ({ checklistId, itemId, isCompleted }) =>
      checklistApi.updateItem(checklistId, itemId, { isCompleted }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['card', cardId] }),
  });

  if (!card) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8 text-gray-500">Loading...</div>
      </div>
    );
  }

  const totalItems = card.checklists?.reduce((a, cl) => a + cl.items.length, 0) ?? 0;
  const doneItems = card.checklists?.reduce((a, cl) => a + cl.items.filter((i) => i.isCompleted).length, 0) ?? 0;
  const overdue = card.dueDate && !card.isCompleted && new Date(card.dueDate) < new Date();

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 overflow-y-auto py-8"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 relative">
        {card.coverImage && (
          <div className="h-32 rounded-t-xl" style={{ background: card.coverImage }} />
        )}

        <div className="p-6">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700 text-lg font-bold"
          >
            x
          </button>

          <h2 className="text-xl font-semibold mb-4 pr-8">{card.title}</h2>

          {/* Labels */}
          <div className="mb-4 relative">
            <div className="flex items-center gap-2 flex-wrap">
              {card.labels?.map(({ label }) => (
                <span
                  key={label.id}
                  className="px-2 py-0.5 rounded text-xs text-white font-medium"
                  style={{ background: label.color }}
                >
                  {label.name || ''}
                </span>
              ))}
              <button
                onClick={() => setShowLabels((v) => !v)}
                className="text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded px-2 py-1"
              >
                + Labels
              </button>
            </div>
            {showLabels && boardId && (
              <LabelPicker
                boardId={boardId}
                cardId={cardId}
                cardLabels={card.labels || []}
                onClose={() => setShowLabels(false)}
              />
            )}
          </div>

          {/* Due Date */}
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="text-sm text-gray-500">Due date:</span>
            <input
              type="datetime-local"
              value={card.dueDate ? format(new Date(card.dueDate), "yyyy-MM-dd'T'HH:mm") : ''}
              onChange={(e) => updateCard.mutate({ dueDate: e.target.value ? new Date(e.target.value).toISOString() : null })}
              className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {card.dueDate && (
              <>
                <span
                  className={`px-2 py-0.5 rounded text-xs font-medium ${
                    card.isCompleted ? 'bg-green-100 text-green-700' : overdue ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {card.isCompleted ? 'Complete' : overdue ? 'Overdue' : 'Due ' + format(new Date(card.dueDate), 'MMM d')}
                </span>
                <input
                  type="checkbox"
                  checked={card.isCompleted}
                  onChange={(e) => updateCard.mutate({ isCompleted: e.target.checked })}
                  className="rounded"
                />
              </>
            )}
          </div>

          {/* Description */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Description</h3>
            {editingDesc ? (
              <div>
                <textarea
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  className="w-full border rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px] resize-none"
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => {
                      updateCard.mutate({ description: desc });
                      setEditingDesc(false);
                    }}
                    className="btn-primary text-xs"
                  >
                    Save
                  </button>
                  <button onClick={() => setEditingDesc(false)} className="btn-ghost text-xs">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => setEditingDesc(true)}
                className="text-sm text-gray-700 bg-gray-50 rounded p-3 min-h-[60px] cursor-pointer hover:bg-gray-100"
              >
                {card.description || (
                  <span className="text-gray-400">Add a description...</span>
                )}
              </div>
            )}
          </div>

          {/* Checklists */}
          {card.checklists?.map((cl) => {
            const clDone = cl.items.filter((i) => i.isCompleted).length;
            const clTotal = cl.items.length;
            const pct = clTotal > 0 ? Math.round((clDone / clTotal) * 100) : 0;
            return (
              <div key={cl.id} className="mb-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-sm font-semibold text-gray-700">{cl.title}</h3>
                  <span className="text-xs text-gray-500">{pct}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2">
                  <div
                    className={`h-1.5 rounded-full transition-all ${pct === 100 ? 'bg-green-500' : 'bg-primary'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {cl.items.map((item) => (
                  <label key={item.id} className="flex items-center gap-2 py-1 text-sm cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={item.isCompleted}
                      onChange={(e) =>
                        toggleItem.mutate({ checklistId: cl.id, itemId: item.id, isCompleted: e.target.checked })
                      }
                      className="rounded"
                    />
                    <span className={item.isCompleted ? 'line-through text-gray-400' : ''}>
                      {item.title}
                    </span>
                  </label>
                ))}
              </div>
            );
          })}

          <button
            onClick={() => addChecklist.mutate()}
            className="btn-ghost text-xs mb-6"
          >
            + Add checklist
          </button>

          {/* Members */}
          {card.members?.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Members</h3>
              <div className="flex gap-1 flex-wrap">
                {card.members.map(({ user }) => (
                  <div
                    key={user.id}
                    title={user.name}
                    className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-semibold"
                  >
                    {user.name[0]}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Activity / Comments */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Activity</h3>
            <div className="flex gap-2 mb-3">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                rows={2}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && comment.trim()) {
                    e.preventDefault();
                    addComment.mutate();
                  }
                }}
              />
            </div>
            {comment.trim() && (
              <button
                onClick={() => addComment.mutate()}
                disabled={addComment.isPending}
                className="btn-primary text-xs mb-4"
              >
                Save
              </button>
            )}
            {card.comments?.map((c) => (
              <div key={c.id} className="flex gap-2 mb-3">
                <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                  {c.user.name[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold text-gray-700">{c.user.name}</p>
                    <p className="text-xs text-gray-400">
                      {format(new Date(c.createdAt), 'MMM d, HH:mm')}
                    </p>
                  </div>
                  <p className="text-sm text-gray-800 bg-gray-50 rounded p-2 mt-0.5">
                    {c.content}
                  </p>
                </div>
                <button
                  onClick={() => deleteComment.mutate(c.id)}
                  className="text-gray-300 hover:text-red-400 text-xs self-start mt-1"
                >
                  x
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
