# Sprintboard

## About

Sprintboard is a web app for organizing work with Kanban boards. You can create, rename, and delete boards, and manage tasks in three columns: **Pending**, **In progress**, and **Done**. Tasks can have a description, priority, and due date. You can also search and filter tasks, move or reorder them, and view board progress.

Data is saved in the browser's `localStorage`. The app does not use a backend or a remote API; its services validate and save data locally.

## Technologies

- **React 19** and **TypeScript** for the interface and app logic.
- **Vite** for development and builds.
- **Tailwind CSS 4** for styling.
- **@dnd-kit/react** for dragging and reordering tasks, including keyboard support.
- **Base UI** for reusable interface parts and **Lucide** for icons.

## Installation

Requirements: Node.js and npm.

```bash
git clone https://github.com/alan-chala/sprint-board.git
cd sprint-board
npm ci
npm run dev
```

Vite will show the local address in the terminal. No environment variables are needed.

## Project structure

```text
src/
  App.tsx
  main.tsx
  components/ui/
  features/
    board/
    tasks/
  hooks/
  lib/
  index.css
public/
```

- `main.tsx` starts React and loads the global styles; `App.tsx` displays the board workspace.
- `features/board/` contains the board workspace, state hook, types, and service for saving boards.
- `features/tasks/` contains the Kanban board, filters, form, drag-and-drop logic, hook, types, helpers, and task service.
- `components/ui/` contains shared interface components. `hooks/` and `lib/` hold shared helpers.
- `public/` contains static files. In the root folder, `vite.config.ts` sets up Vite and the `@` alias for imports from `src/`; `tsconfig*.json` files configure TypeScript.

## How it works

1. When the app starts, `BoardWorkspace` uses `useBoards` to load boards. `boardApi` reads them from `localStorage` using the `tablio.boards` key. If no data has been saved yet, it creates two starter boards.
2. When a board is selected, its ID is passed to `TaskWorkspace`. This component loads tasks with `useTasks` and shows only tasks for that board.
3. In the task workspace, users can open the form to create or edit a task, search and filter by priority or due date, and move or reorder task cards. The form checks the input, then calls the hook and the `taskApi` service.
4. `taskApi` saves tasks in `localStorage` using the `tablio.tasks` key. After a successful action, the hook updates React state and the interface refreshes. Errors are shown in the interface.

Data stays in the current browser and is not shared between users or devices. Boards and tasks are saved separately.

## Available scripts

| Command           | Description                                                              |
| ----------------- | ------------------------------------------------------------------------ |
| `npm run dev`     | Starts the Vite development server.                                      |
| `npm run build`   | Checks the TypeScript projects and creates a production build with Vite. |
| `npm run preview` | Serves the production build locally for preview.                         |
| `npm run lint`    | Runs Oxlint on the project.                                              |

## Preview

![alt text](public/preview-image.png)
