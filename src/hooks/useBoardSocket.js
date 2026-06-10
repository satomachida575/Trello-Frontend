import { useEffect } from 'react';
import { getSocket } from './useSocket';
import { useBoardStore } from '../store/board.store';

export function useBoardSocket(boardId) {
  const { addList, updateList, removeList, addCard, updateCard, moveCard, removeCard } = useBoardStore();

  useEffect(() => {
    if (!boardId) return;

    // Poll until socket is ready (it connects async)
    const tryJoin = () => {
      const socket = getSocket();
      if (!socket?.connected) return;

      socket.emit('board:join', boardId);

      socket.on('list:created', addList);
      socket.on('list:updated', updateList);
      socket.on('list:archived', ({ id }) => removeList(id));
      socket.on('card:created', (card) => addCard(card.listId, card));
      socket.on('card:updated', updateCard);
      socket.on('card:moved', ({ id, listId, position }) => {
        const srcListId = useBoardStore.getState().board?.lists
          .find((l) => l.cards?.some((c) => c.id === id))?.id;
        moveCard(id, srcListId, listId, position);
      });
      socket.on('card:deleted', ({ id, listId }) => removeCard(id, listId));
    };

    const interval = setInterval(() => {
      const socket = getSocket();
      if (socket?.connected) {
        clearInterval(interval);
        tryJoin();
      }
    }, 200);

    // Also try immediately in case already connected
    tryJoin();

    return () => {
      clearInterval(interval);
      const socket = getSocket();
      if (socket) {
        socket.emit('board:leave', boardId);
        socket.off('list:created');
        socket.off('list:updated');
        socket.off('list:archived');
        socket.off('card:created');
        socket.off('card:updated');
        socket.off('card:moved');
        socket.off('card:deleted');
      }
    };
  }, [boardId]);
}
