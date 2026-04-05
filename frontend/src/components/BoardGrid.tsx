import { Plus, KanbanSquare, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Board {
  _id: string;
  name: string;
}

interface Props {
  boards: Board[];
  boardsLoading: boolean;
  newBoardName: string;
  setNewBoardName: (v: string) => void;
  createBoardOpen: boolean;
  setCreateBoardOpen: (v: boolean) => void;
  onCreateBoard: (e: React.FormEvent) => void;
  onDeleteBoard: (e: React.MouseEvent, boardId: string) => void;
  onBoardClick: (boardId: string) => void;
}

export function BoardGrid({
  boards,
  boardsLoading,
  newBoardName,
  setNewBoardName,
  createBoardOpen,
  setCreateBoardOpen,
  onCreateBoard,
  onDeleteBoard,
  onBoardClick,
}: Props) {
  return (
    <div className="flex-1 overflow-auto p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        {/* Section header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Project Boards
            </h2>
            <p className="text-sm text-muted-foreground">
              Select a board to view its Kanban tasks.
            </p>
          </div>

          <Dialog open={createBoardOpen} onOpenChange={setCreateBoardOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-sm">
                <Plus className="mr-2 h-4 w-4" /> Create Board
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Board</DialogTitle>
              </DialogHeader>
              <form onSubmit={onCreateBoard} className="space-y-4 pt-2">
                <Input
                  placeholder="Board name (e.g. Backlog, Sprint 1...)"
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  autoFocus
                />
                <Button type="submit" className="w-full" disabled={boardsLoading}>
                  {boardsLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    "Create Board"
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Board list states */}
        {boardsLoading && boards.length === 0 ? (
          <BoardLoadingState />
        ) : boards.length === 0 ? (
          <BoardEmptyState onCreateClick={() => setCreateBoardOpen(true)} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {boards.map((board) => (
              <BoardCard
                key={board._id}
                board={board}
                onClick={() => onBoardClick(board._id)}
                onDelete={(e) => onDeleteBoard(e, board._id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function BoardLoadingState() {
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

function BoardEmptyState({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/10 py-24 text-center">
      <KanbanSquare className="h-12 w-12 text-muted-foreground/30 mb-4" />
      <h3 className="text-lg font-semibold tracking-tight text-foreground">
        No boards yet
      </h3>
      <p className="text-sm text-muted-foreground max-w-sm mt-1 mb-6">
        Create your first board to start managing tasks in Todo, In Progress,
        and Done columns.
      </p>
      <Button onClick={onCreateClick}>
        <Plus className="mr-2 h-4 w-4" /> Create first board
      </Button>
    </div>
  );
}

interface BoardCardProps {
  board: Board;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
}

function BoardCard({ board, onClick, onDelete }: BoardCardProps) {
  return (
    <div
      onClick={onClick}
      className="group relative flex flex-col justify-between rounded-xl border bg-card p-5 shadow-sm transition-all hover:shadow-md hover:border-primary/30 cursor-pointer active:scale-[0.99] overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-1 h-full bg-primary/20 group-hover:bg-primary transition-colors" />
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-lg tracking-tight mb-1">
            {board.name}
          </h3>
          <p className="text-xs text-muted-foreground/80 flex items-center">
            <KanbanSquare className="mr-1.5 h-3.5 w-3.5" /> 3 Columns
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onDelete}
          className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity -mr-2 -mt-2"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}