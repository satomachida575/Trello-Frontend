import { create } from 'zustand';

export const useBoardStore = create((set, get) => ({
  board: null,
  setBoard: (board) => set({ board }),

  updateList: (list) =>
    set((s) => ({
      board: s.board
        ? { ...s.board, lists: s.board.lists.map((l) => (l.id === list.id ? list : l)) }
        : s.board,
    })),

  addList: (list) =>
    set((s) => ({ board: s.board ? { ...s.board, lists: [...s.board.lists, list] } : s.board })),

  removeList: (listId) =>
    set((s) => ({
      board: s.board ? { ...s.board, lists: s.board.lists.filter((l) => l.id !== listId) } : s.board,
    })),

  addCard: (listId, card) =>
    set((s) => ({
      board: s.board
        ? {
            ...s.board,
            lists: s.board.lists.map((l) =>
              l.id === listId ? { ...l, cards: [...(l.cards || []), card] } : l
            ),
          }
        : s.board,
    })),

  updateCard: (card) =>
    set((s) => ({
      board: s.board
        ? {
            ...s.board,
            lists: s.board.lists.map((l) => ({
              ...l,
              cards: (l.cards || []).map((c) => (c.id === card.id ? card : c)),
            })),
          }
        : s.board,
    })),

  moveCard: (cardId, srcListId, destListId, position) => {
    const { board } = get();
    if (!board) return;
    const srcList = board.lists.find((l) => l.id === srcListId);
    const card = srcList?.cards?.find((c) => c.id === cardId);
    if (!card) return;

    set({
      board: {
        ...board,
        lists: board.lists.map((l) => {
          if (l.id === srcListId) return { ...l, cards: l.cards.filter((c) => c.id !== cardId) };
          if (l.id === destListId) return { ...l, cards: [...(l.cards || []), { ...card, listId: destListId, position }] };
          return l;
        }),
      },
    });
  },

  removeCard: (cardId, listId) =>
    set((s) => ({
      board: s.board
        ? {
            ...s.board,
            lists: s.board.lists.map((l) =>
              l.id === listId ? { ...l, cards: l.cards.filter((c) => c.id !== cardId) } : l
            ),
          }
        : s.board,
    })),
}));
