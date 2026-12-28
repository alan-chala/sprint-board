import { useState } from "react";
import { Ellipsis, Kanban, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useBoards } from "../hooks/useBoards";

type BoardDialogState =
  | { mode: "create" }
  | { mode: "rename"; boardId: string; name: string }
  | null;

function getErrorMessage(cause: unknown): string {
  return cause instanceof Error
    ? cause.message
    : "No se pudo completar la operación.";
}

export function BoardWorkspace() {
  const {
    boards,
    activeBoard,
    activeBoardId,
    error,
    selectBoard,
    createBoard,
    renameBoard,
    deleteBoard,
    clearError,
  } = useBoards();
  const [dialog, setDialog] = useState<BoardDialogState>(null);
  const [boardToDelete, setBoardToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);

  function openCreateDialog() {
    clearError();
    setDialogError(null);
    setDialog({ mode: "create" });
  }

  function openRenameDialog(boardId: string, name: string) {
    clearError();
    setDialogError(null);
    setDialog({ mode: "rename", boardId, name });
  }

  function handleDialogSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("boardName") ?? "").trim();

    if (!name) {
      setDialogError("Escribe un nombre para el tablero.");
      return;
    }

    try {
      if (dialog?.mode === "create") {
        createBoard(name);
      } else if (dialog?.mode === "rename") {
        renameBoard(dialog.boardId, name);
      }
      setDialog(null);
      setDialogError(null);
    } catch (cause) {
      setDialogError(getErrorMessage(cause));
    }
  }

  function handleDelete() {
    if (!boardToDelete) return;

    try {
      deleteBoard(boardToDelete.id);
      setBoardToDelete(null);
    } catch (cause) {
      setDialogError(getErrorMessage(cause));
    }
  }

  return (
    <SidebarProvider className="min-h-svh bg-white font-sans text-[#1c1c1e]">
      <Sidebar>
        <SidebarHeader className="pb-4">
          <a
            aria-label="Tablio, inicio"
            className="flex items-center gap-3 px-2 py-2 text-lg font-bold tracking-tight"
            href="/"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#19191b] text-orange-400">
              <Kanban size={18} strokeWidth={2.5} />
            </span>
            <span>Tablio</span>
          </a>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-medium">
              Tableros
            </SidebarGroupLabel>
            <SidebarGroupAction
              aria-label="Crear tablero"
              className="cursor-pointer"
              onClick={openCreateDialog}
              title="Crear tablero"
            >
              <Plus />
            </SidebarGroupAction>
            <SidebarGroupContent>
              <SidebarMenu>
                {boards.map((board) => (
                  <SidebarMenuItem key={board.id}>
                    <SidebarMenuButton
                      className={`h-10 rounded-lg px-2.5 text-sm cursor-pointer ${
                        activeBoardId === board.id
                          ? "bg-[#19191b] font-medium text-white hover:bg-[#19191b] hover:text-white data-active:bg-[#19191b] data-active:text-white"
                          : "text-[#51515a]"
                      }`}
                      isActive={activeBoardId === board.id}
                      onClick={() => selectBoard(board.id)}
                      tooltip={board.name}
                    >
                      <Kanban
                        className={
                          activeBoardId === board.id
                            ? "text-orange-400"
                            : "text-[#777780]"
                        }
                      />
                      <span>{board.name}</span>
                    </SidebarMenuButton>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <SidebarMenuAction
                            aria-label={`Opciones de ${board.name}`}
                            className="cursor-pointer"
                            showOnHover
                            title={`Opciones de ${board.name}`}
                          >
                            <Ellipsis />
                          </SidebarMenuAction>
                        }
                      />
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem
                          className="cursor-pointer"
                          onClick={() => openRenameDialog(board.id, board.name)}
                        >
                          <Pencil size={16} />
                          Renombrar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer text-red-600 focus:text-red-600"
                          onClick={() => {
                            setDialogError(null);
                            setBoardToDelete({
                              id: board.id,
                              name: board.name,
                            });
                          }}
                        >
                          <Trash2 size={16} />
                          Borrar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </SidebarMenuItem>
                ))}
                <SidebarMenuItem>
                  <SidebarMenuButton
                    className="h-10 rounded-lg px-2.5 text-sm text-[#51515a] cursor-pointer"
                    onClick={openCreateDialog}
                  >
                    <Plus />
                    <span>Nuevo tablero</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarRail />
      </Sidebar>

      <SidebarInset className="min-h-svh min-w-0 bg-white font-sans text-[#1c1c1e]">
        <header className="flex min-h-14 items-center gap-3 border-b border-[#e7e7e9] px-4 md:px-8">
          <SidebarTrigger className="cursor-pointer" />
          <span className="text-sm font-medium text-[#65656d]">
            {activeBoard?.name ?? "Tablio"}
          </span>
        </header>
        <div className="min-w-0 flex-1 p-8 max-sm:p-5">
          <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight max-sm:text-2xl">
                {activeBoard?.name ?? "Tus tableros"}
              </h1>
              <p className="mt-2 text-sm text-[#65656d]">
                Organiza tus proyectos en un solo lugar.
              </p>
            </div>
            <Button
              className="h-10 gap-2 rounded-lg px-4 text-sm cursor-pointer"
              onClick={openCreateDialog}
            >
              <Plus size={17} />
              Nuevo tablero
            </Button>
          </div>

          {error && (
            <div
              className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              role="alert"
            >
              {error}
              <button
                aria-label="Cerrar mensaje"
                className="ml-3 cursor-pointer"
                onClick={clearError}
                type="button"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {activeBoard ? (
            <section className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-[#d9d9dd] bg-[#fafafa] px-6 text-center">
              <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-white text-[#55555e] shadow-sm ring-1 ring-[#e9e9eb]">
                <Kanban size={23} />
              </span>
              <h2 className="text-base font-semibold">{activeBoard.name}</h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-[#65656d]">
                Este tablero está listo para organizar tu trabajo. Puedes
                cambiar su nombre o crear otros tableros desde el menú lateral.
              </p>
              <div className="mt-5 flex gap-2">
                <Button
                  className="rounded-lg cursor-pointer"
                  onClick={() =>
                    openRenameDialog(activeBoard.id, activeBoard.name)
                  }
                  variant="outline"
                >
                  <Pencil size={15} />
                  Renombrar tablero
                </Button>
                <Button
                  className="rounded-lg cursor-pointer"
                  onClick={openCreateDialog}
                >
                  <Plus size={15} />
                  Crear tablero
                </Button>
              </div>
            </section>
          ) : (
            <section className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-[#d9d9dd] bg-[#fafafa] px-6 text-center">
              <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-white text-[#55555e] shadow-sm ring-1 ring-[#e9e9eb]">
                <Kanban size={23} />
              </span>
              <h2 className="text-base font-semibold">
                No hay tableros todavía
              </h2>
              <p className="mt-2 text-sm text-[#65656d]">
                Crea un tablero para empezar a organizar tu trabajo.
              </p>
              <Button
                className="mt-5 rounded-lg cursor-pointer"
                onClick={openCreateDialog}
              >
                <Plus size={15} />
                Crear tablero
              </Button>
            </section>
          )}
        </div>

        {dialog && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
            onClick={(event) => {
              if (event.target === event.currentTarget) setDialog(null);
            }}
          >
            <section
              aria-labelledby="board-dialog-title"
              aria-modal="true"
              className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
              onKeyDown={(event) => {
                if (event.key === "Escape") setDialog(null);
              }}
              role="dialog"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-semibold" id="board-dialog-title">
                  {dialog.mode === "create"
                    ? "Nuevo tablero"
                    : "Renombrar tablero"}
                </h2>
                <button
                  aria-label="Cerrar"
                  className="cursor-pointer rounded-md p-1 text-[#65656d] hover:bg-[#f2f2f3]"
                  onClick={() => setDialog(null)}
                  type="button"
                >
                  <X size={19} />
                </button>
              </div>
              <form className="space-y-5" onSubmit={handleDialogSubmit}>
                <div>
                  <label
                    className="mb-2 block text-sm font-medium"
                    htmlFor="board-name"
                  >
                    Nombre del tablero
                  </label>
                  <Input
                    autoFocus
                    defaultValue={dialog.mode === "rename" ? dialog.name : ""}
                    id="board-name"
                    maxLength={60}
                    name="boardName"
                    placeholder="Ej. Proyecto React"
                  />
                  {dialogError && (
                    <p className="mt-2 text-sm text-red-600" role="alert">
                      {dialogError}
                    </p>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    className="rounded-lg cursor-pointer"
                    onClick={() => setDialog(null)}
                    type="button"
                    variant="outline"
                  >
                    Cancelar
                  </Button>
                  <Button className="rounded-lg cursor-pointer" type="submit">
                    {dialog.mode === "create"
                      ? "Crear tablero"
                      : "Guardar cambios"}
                  </Button>
                </div>
              </form>
            </section>
          </div>
        )}

        {boardToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
            <section
              aria-labelledby="delete-dialog-title"
              aria-modal="true"
              className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
              role="alertdialog"
            >
              <h2 className="text-lg font-semibold" id="delete-dialog-title">
                Borrar tablero
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#65656d]">
                ¿Seguro que quieres borrar <strong>{boardToDelete.name}</strong>
                ? Esta acción no se puede deshacer.
              </p>
              {dialogError && (
                <p className="mt-3 text-sm text-red-600" role="alert">
                  {dialogError}
                </p>
              )}
              <div className="mt-6 flex justify-end gap-2">
                <Button
                  className="rounded-lg cursor-pointer"
                  onClick={() => {
                    setBoardToDelete(null);
                    setDialogError(null);
                  }}
                  variant="outline"
                >
                  Cancelar
                </Button>
                <Button
                  className="rounded-lg bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                  onClick={handleDelete}
                >
                  <Trash2 size={15} />
                  Borrar tablero
                </Button>
              </div>
            </section>
          </div>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
