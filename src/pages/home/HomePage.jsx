import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Navbar from '../../components/navbar/Navbar';
import { workspaceApi } from '../../api/workspace.api';
import { boardApi } from '../../api/board.api';
import { useSocket } from '../../hooks/useSocket';

export default function HomePage() {
  useSocket();
  const qc = useQueryClient();
  const [showCreateWS, setShowCreateWS] = useState(false);
  const [wsName, setWsName] = useState('');

  const { data: workspaces = [] } = useQuery({
    queryKey: ['workspaces'],
    queryFn: workspaceApi.getAll,
  });

  const createWS = useMutation({
    mutationFn: (data) => workspaceApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workspaces'] });
      setShowCreateWS(false);
      setWsName('');
    },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="max-w-5xl mx-auto w-full px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-700">Your Workspaces</h2>
          <button onClick={() => setShowCreateWS(true)} className="btn-primary">
            + Create Workspace
          </button>
        </div>

        {showCreateWS && (
          <div className="mb-6 bg-white rounded-lg shadow p-4 flex gap-2">
            <input
              value={wsName}
              onChange={(e) => setWsName(e.target.value)}
              placeholder="Workspace name"
              className="border rounded px-3 py-1.5 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-primary"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && wsName && createWS.mutate({ name: wsName })}
            />
            <button
              onClick={() => wsName && createWS.mutate({ name: wsName })}
              disabled={createWS.isPending}
              className="btn-primary"
            >
              Create
            </button>
            <button onClick={() => setShowCreateWS(false)} className="btn-ghost">Cancel</button>
          </div>
        )}

        {workspaces.map((ws) => (
          <WorkspaceSection key={ws.id} workspace={ws} />
        ))}

        {workspaces.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <p className="text-lg mb-2">No workspaces yet</p>
            <p className="text-sm">Create a workspace to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}

function WorkspaceSection({ workspace }) {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [boardName, setBoardName] = useState('');

  const { data: boards = [] } = useQuery({
    queryKey: ['boards', workspace.id],
    queryFn: () => boardApi.getAll(workspace.id),
  });

  const createBoard = useMutation({
    mutationFn: (data) => boardApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['boards', workspace.id] });
      setShowCreate(false);
      setBoardName('');
    },
  });

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
          {workspace.name[0]}
        </div>
        <Link
          to={`/w/${workspace.id}`}
          className="font-semibold text-gray-800 hover:text-primary"
        >
          {workspace.name}
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {boards.map((board) => (
          <Link
            key={board.id}
            to={`/b/${board.id}`}
            className="h-24 rounded-lg p-3 font-semibold text-white text-sm hover:opacity-90 transition-opacity flex items-start"
            style={{ background: board.background || 'linear-gradient(135deg,#0052cc,#0065ff)' }}
          >
            {board.name}
          </Link>
        ))}

        {showCreate ? (
          <div className="h-24 bg-white rounded-lg shadow p-2 flex flex-col gap-2">
            <input
              value={boardName}
              onChange={(e) => setBoardName(e.target.value)}
              placeholder="Board title"
              className="border rounded px-2 py-1 text-sm focus:outline-none"
              autoFocus
              onKeyDown={(e) =>
                e.key === 'Enter' && boardName && createBoard.mutate({ name: boardName, workspaceId: workspace.id })
              }
            />
            <div className="flex gap-1">
              <button
                onClick={() =>
                  boardName && createBoard.mutate({ name: boardName, workspaceId: workspace.id })
                }
                disabled={createBoard.isPending}
                className="btn-primary text-xs px-2 py-1"
              >
                Add
              </button>
              <button onClick={() => setShowCreate(false)} className="btn-ghost text-xs px-2 py-1">
                X
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowCreate(true)}
            className="h-24 bg-gray-200 rounded-lg text-gray-600 text-sm hover:bg-gray-300 transition-colors"
          >
            + Create board
          </button>
        )}
      </div>
    </div>
  );
}
