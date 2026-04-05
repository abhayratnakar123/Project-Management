import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import EnhancedKanbanBoard from "@/components/KanbanBoard";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchBoardByIdThunk } from "@/store/slices/boardSlice";
import { fetchProjectByIdThunk } from "@/store/slices/projectSlice";
import { clearTasksForBoard } from "@/store/slices/taskSlice";

export default function BoardDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { boards, isLoading: boardsLoading } = useAppSelector((state) => state.boards);
  const { selectedProject, isLoading: projectLoading } = useAppSelector((state) => state.projects);
  
  const board = boards.find(b => b._id === id);

  useEffect(() => {
    // If we don't have the board, fetch it
    if (id && !board && !boardsLoading) {
      dispatch(fetchBoardByIdThunk(id));
    }
  }, [id, board, boardsLoading, dispatch]);

  useEffect(() => {
    // Once we have the board, if we don't have the project or it's different, fetch it
    if (board && (!selectedProject || selectedProject._id !== board.projectId) && !projectLoading) {
      dispatch(fetchProjectByIdThunk(board.projectId));
    }
  }, [board, selectedProject, projectLoading, dispatch]);

  // Cleanup: Clear task state when leaving this board
  useEffect(() => {
    return () => {
      if (id) {
        dispatch(clearTasksForBoard(id));
      }
    };
  }, [id, dispatch]);

  if (boardsLoading || (projectLoading && !selectedProject)) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!board) {
    return (
      <div className="flex h-full flex-col items-center justify-center space-y-4">
        <p className="text-muted-foreground">Board not found. Try going back to the project.</p>
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Go back
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-4 border-b px-6 py-4 bg-card shadow-sm">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-lg font-semibold text-foreground tracking-tight">{board.name}</h1>
      </div>
      <EnhancedKanbanBoard boardId={id!} projectId={board.projectId} />
    </div>
  );
}
