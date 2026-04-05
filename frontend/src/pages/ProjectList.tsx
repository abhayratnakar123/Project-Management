import { FolderKanban, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LoadingStateProps {
  show: boolean;
}

export function ProjectLoadingState({ show }: LoadingStateProps) {
  if (!show) return null;
  return (
    <div className="flex justify-center p-20">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

interface EmptyStateProps {
  onCreateClick: () => void;
}

export function ProjectEmptyState({ onCreateClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/30 py-20">
      <FolderKanban className="mb-4 h-12 w-12 text-muted-foreground/40" />
      <p className="text-base font-medium text-muted-foreground">
        No projects yet
      </p>
      <p className="mb-4 text-sm text-muted-foreground/70">
        Create your first project to get started
      </p>
      <Button onClick={onCreateClick}>
        <Plus className="mr-2 h-4 w-4" /> New project
      </Button>
    </div>
  );
}