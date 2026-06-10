import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Navbar from '../../components/navbar/Navbar';
import { workspaceApi } from '../../api/workspace.api';
import { boardApi } from '../../api/board.api';
import { Link } from 'react-router-dom';

export default function WorkspacePage() {
  const { workspaceId } = useParams();

  const { data: workspace } = useQuery({
    queryKey: ['workspace', workspaceId],
    queryFn: () => workspaceApi.getOne(workspaceId),
  });

  const { data: boards = [] } = useQuery({
    queryKey: ['boards', workspaceId],
    queryFn: () => boardApi.getAll(workspaceId),
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="max-w-5xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold mb-2">{workspace?.name}</h1>
        {workspace?.description && <p className="text-gray-600 mb-6 text-sm">{workspace.description}</p>}

        <h2 className="font-semibold text-gray-700 mb-3">Boards</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {boards.map((board) => (
            <Link
              key={board.id}
              to={`/b/${board.id}`}
              className="h-24 rounded-lg p-3 font-semibold text-white text-sm hover:opacity-90"
              style={{ background: board.background || 'linear-gradient(135deg,#0052cc,#0065ff)' }}
            >
              {board.name}
            </Link>
          ))}
        </div>

        <h2 className="font-semibold text-gray-700 mt-8 mb-3">Members</h2>
        <div className="flex flex-wrap gap-3">
          {workspace?.members?.map((m) => (
            <div key={m.id} className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 shadow-sm text-sm">
              <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold text-xs">
                {m.user.name[0]}
              </div>
              <div>
                <p className="font-medium">{m.user.name}</p>
                <p className="text-xs text-gray-500">{m.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
