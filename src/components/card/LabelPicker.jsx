import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { labelApi } from '../../api/label.api';

const PALETTE = [
  '#61bd4f', '#f2d600', '#ff9f1a', '#eb5a46', '#c377e0', '#0079bf',
  '#00c2e0', '#51e898', '#ff78cb', '#344563',
];

export default function LabelPicker({ boardId, cardId, cardLabels = [], onClose }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null); // label being edited, or 'new'
  const [name, setName] = useState('');
  const [color, setColor] = useState(PALETTE[0]);

  const assignedIds = new Set(cardLabels.map(({ label }) => label.id));

  const { data: labels = [] } = useQuery({
    queryKey: ['labels', boardId],
    queryFn: () => labelApi.getAll(boardId),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['labels', boardId] });
    qc.invalidateQueries({ queryKey: ['card', cardId] });
    qc.invalidateQueries({ queryKey: ['board', boardId] });
  };

  const create = useMutation({ mutationFn: () => labelApi.create(boardId, { name, color }), onSuccess: () => { refresh(); resetForm(); } });
  const update = useMutation({ mutationFn: (id) => labelApi.update(id, { name, color }), onSuccess: () => { refresh(); resetForm(); } });
  const remove = useMutation({ mutationFn: (id) => labelApi.delete(id), onSuccess: () => { refresh(); resetForm(); } });
  const assign = useMutation({ mutationFn: (id) => labelApi.assign(cardId, id), onSuccess: refresh });
  const unassign = useMutation({ mutationFn: (id) => labelApi.remove(cardId, id), onSuccess: refresh });

  const resetForm = () => { setEditing(null); setName(''); setColor(PALETTE[0]); };
  const openEdit = (l) => { setEditing(l.id); setName(l.name || ''); setColor(l.color); };
  const openNew = () => { setEditing('new'); setName(''); setColor(PALETTE[0]); };

  const toggle = (l) => (assignedIds.has(l.id) ? unassign.mutate(l.id) : assign.mutate(l.id));

  return (
    <div className="absolute z-50 mt-1 w-64 bg-white rounded-lg shadow-xl border p-3" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-gray-700">Labels</h4>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-sm">x</button>
      </div>

      {editing ? (
        <div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Label name"
            className="w-full border rounded px-2 py-1 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-primary"
            autoFocus
          />
          <div className="flex flex-wrap gap-1.5 mb-3">
            {PALETTE.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-7 h-7 rounded ${color === c ? 'ring-2 ring-offset-1 ring-gray-700' : ''}`}
                style={{ background: c }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => (editing === 'new' ? create.mutate() : update.mutate(editing))}
              className="btn-primary text-xs"
            >
              {editing === 'new' ? 'Create' : 'Save'}
            </button>
            {editing !== 'new' && (
              <button onClick={() => remove.mutate(editing)} className="text-xs text-red-600 hover:underline">Delete</button>
            )}
            <button onClick={resetForm} className="btn-ghost text-xs ml-auto">Cancel</button>
          </div>
        </div>
      ) : (
        <div>
          <div className="space-y-1 max-h-56 overflow-y-auto">
            {labels.map((l) => (
              <div key={l.id} className="flex items-center gap-2">
                <button
                  onClick={() => toggle(l)}
                  className="flex-1 flex items-center gap-2 rounded px-2 py-1.5 text-white text-xs font-medium"
                  style={{ background: l.color }}
                >
                  <span className="flex-1 text-left">{l.name || ''}</span>
                  {assignedIds.has(l.id) && <span>✓</span>}
                </button>
                <button onClick={() => openEdit(l)} className="text-gray-400 hover:text-gray-600 text-xs">edit</button>
              </div>
            ))}
            {labels.length === 0 && <p className="text-xs text-gray-400 py-2">No labels yet</p>}
          </div>
          <button onClick={openNew} className="w-full mt-2 text-xs text-gray-600 hover:bg-gray-100 rounded px-2 py-1.5 text-left">
            + Create a new label
          </button>
        </div>
      )}
    </div>
  );
}
