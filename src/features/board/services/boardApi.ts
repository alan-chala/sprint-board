import type { Board } from "../types";

const STORAGE_KEY = "tablio.boards";

const initialBoards: Board[] = [
  { id: "board-project-react", name: "Proyecto React" },
  { id: "board-universidad", name: "Universidad" },
];

function isBoard(value: unknown): value is Board {
  if (typeof value !== "object" || value === null) return false;

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string"
  );
}

function saveBoards(boards: Board[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(boards));
}

export function getBoards(): Board[] {
  const storedBoards = window.localStorage.getItem(STORAGE_KEY);

  if (storedBoards === null) {
    saveBoards(initialBoards);
    return initialBoards;
  }

  const parsedBoards: unknown = JSON.parse(storedBoards);

  if (!Array.isArray(parsedBoards) || !parsedBoards.every(isBoard)) {
    throw new Error("No se pudieron cargar los tableros guardados.");
  }

  return parsedBoards;
}

export function createBoard(name: string): Board {
  const normalizedName = name.trim();
  if (!normalizedName) throw new Error("El nombre del tablero es obligatorio.");

  const board = { id: crypto.randomUUID(), name: normalizedName };
  saveBoards([...getBoards(), board]);
  return board;
}

export function renameBoard(boardId: string, name: string): Board {
  const normalizedName = name.trim();
  if (!normalizedName) throw new Error("El nombre del tablero es obligatorio.");

  const boards = getBoards();
  const boardToRename = boards.find((board) => board.id === boardId);
  if (!boardToRename) {
    throw new Error("No se encontró el tablero que quieres renombrar.");
  }

  const updatedBoards = boards.map((board) =>
    board.id === boardId ? { ...boardToRename, name: normalizedName } : board,
  );
  saveBoards(updatedBoards);

  return { ...boardToRename, name: normalizedName };
}

export function deleteBoard(boardId: string): Board[] {
  const boards = getBoards();
  if (!boards.some((board) => board.id === boardId)) {
    throw new Error("No se encontró el tablero que quieres borrar.");
  }

  const updatedBoards = boards.filter((board) => board.id !== boardId);
  saveBoards(updatedBoards);
  return updatedBoards;
}
