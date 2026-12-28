import { useCallback, useState } from "react";
import {
  createBoard as createBoardRequest,
  deleteBoard as deleteBoardRequest,
  getBoards,
  renameBoard as renameBoardRequest,
} from "../services/boardApi";
import type { Board } from "../types";

interface UseBoardsResult {
  boards: Board[];
  activeBoard: Board | null;
  activeBoardId: string | null;
  error: string | null;
  selectBoard: (boardId: string) => void;
  createBoard: (name: string) => Board;
  renameBoard: (boardId: string, name: string) => void;
  deleteBoard: (boardId: string) => void;
  clearError: () => void;
}

interface InitialBoardState {
  boards: Board[];
  activeBoardId: string | null;
  error: string | null;
}

function loadInitialState(): InitialBoardState {
  try {
    const boards = getBoards();
    return {
      boards,
      activeBoardId: boards[0]?.id ?? null,
      error: null,
    };
  } catch (cause) {
    return {
      boards: [],
      activeBoardId: null,
      error:
        cause instanceof Error
          ? cause.message
          : "Ocurrió un error al cargar los tableros.",
    };
  }
}

export function useBoards(): UseBoardsResult {
  const [initialState] = useState(loadInitialState);
  const [boards, setBoards] = useState(initialState.boards);
  const [activeBoardId, setActiveBoardId] = useState(
    initialState.activeBoardId,
  );
  const [error, setError] = useState<string | null>(initialState.error);

  const createBoard = useCallback((name: string) => {
    const board = createBoardRequest(name);
    setBoards((currentBoards) => [...currentBoards, board]);
    setActiveBoardId(board.id);
    setError(null);
    return board;
  }, []);

  const renameBoard = useCallback((boardId: string, name: string) => {
    const updatedBoard = renameBoardRequest(boardId, name);
    setBoards((currentBoards) =>
      currentBoards.map((board) =>
        board.id === boardId ? updatedBoard : board,
      ),
    );
    setError(null);
  }, []);

  const deleteBoard = useCallback((boardId: string) => {
    const updatedBoards = deleteBoardRequest(boardId);
    setBoards(updatedBoards);
    setActiveBoardId((currentId) =>
      currentId === boardId ? (updatedBoards[0]?.id ?? null) : currentId,
    );
    setError(null);
  }, []);

  const selectBoard = useCallback((boardId: string) => {
    setActiveBoardId(boardId);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    boards,
    activeBoard: boards.find((board) => board.id === activeBoardId) ?? null,
    activeBoardId,
    error,
    selectBoard,
    createBoard,
    renameBoard,
    deleteBoard,
    clearError,
  };
}
