import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import DeleteConfirmation from "@/components/DeleteConfirmation";
import { ProjectHeader } from "@/components/ProjectHeader";
import { BoardGrid } from "@/components/BoardGrid";
import { useProjectDetail } from "@/hooks/useProject";

export default function ProjectDetail() {
  const {
    project,
    boards,
    projectLoading,
    boardsLoading,
    error,
    newBoardName,
    setNewBoardName,
    createBoardOpen,
    setCreateBoardOpen,
    handleCreateBoard,
    inviteOpen,
    setInviteOpen,
    isInviting,
    handleInvite,
    deleteProjectOpen,
    setDeleteProjectOpen,
    deleteBoardOpen,
    setDeleteBoardOpen,
    isDeleting,
    handleDeleteBoard,
    handleConfirmDeleteBoard,
    handleConfirmDeleteProject,
    navigate,
  } = useProjectDetail();

  if (projectLoading || !project) {
    if (error) {
      return (
        <div className="flex h-full items-center justify-center">
          <div className="text-center">
            <p className="text-lg font-medium text-destructive">
              Error loading project
            </p>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button
              variant="ghost"
              className="mt-2"
              onClick={() => navigate("/dashboard")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to dashboard
            </Button>
          </div>
        </div>
      );
    }
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  
  return (
    <div className="flex h-full flex-col bg-background/50">
      <ProjectHeader
        project={project}
        inviteOpen={inviteOpen}
        setInviteOpen={setInviteOpen}
        isInviting={isInviting}
        onInvite={handleInvite}
        onDeleteProject={() => setDeleteProjectOpen(true)}
        onBack={() => navigate("/dashboard")}
      />

      <BoardGrid
        boards={boards}
        boardsLoading={boardsLoading}
        newBoardName={newBoardName}
        setNewBoardName={setNewBoardName}
        createBoardOpen={createBoardOpen}
        setCreateBoardOpen={setCreateBoardOpen}
        onCreateBoard={handleCreateBoard}
        onDeleteBoard={handleDeleteBoard}
        onBoardClick={(boardId) => navigate(`/board/${boardId}`)}
      />

      <DeleteConfirmation
        open={deleteBoardOpen}
        onOpenChange={setDeleteBoardOpen}
        onConfirm={handleConfirmDeleteBoard}
        title="Delete Board"
        description="Are you sure you want to delete this board and ALL its tasks? This action cannot be undone."
        confirmText="Delete Board"
        isLoading={isDeleting}
      />
    </div>
  );
}