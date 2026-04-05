import { Users, Trash2, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import DeleteConfirmation from "@/components/DeleteConfirmation";

interface Project {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  color?: string;
  members?: any[];
  tasks?: any[];
}

interface Props {
  project: Project;
  onClick: () => void;
  onDelete: (id: string) => void;
}

export function ProjectCard({ project, onClick, onDelete }: Props) {
  const id = (project._id || project.id) as string;
  const taskCount = project.tasks?.length ?? 0;
  const doneCount = project.tasks?.filter((t: any) => t.status === "done").length ?? 0;
  const memberCount = project.members?.length ?? 0;
  const progressPct = taskCount > 0 ? (doneCount / taskCount) * 100 : 0;
 const [deleteOpen, setDeleteOpen] = useState(false);
  return (
    <Card
      onClick={onClick}
      className="group relative cursor-pointer overflow-hidden border transition-all hover:shadow-elevated"
    >
      {/* Color bar */}
      <div
        className="h-1.5"
        style={{ backgroundColor: project.color ?? "#3B82F6" }}
      />

      <div className="p-5">
        <div className="mb-3 flex items-start justify-between">
          <div className="flex-1 min-w-0 pr-2">
            <h3 className="font-semibold text-foreground truncate">
              {project.name}
            </h3>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {project.description}
            </p>
          </div>

        <Button
  variant="ghost"
  size="icon"
  className="h-8 w-8 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 text-muted-foreground hover:text-destructive"
  onClick={(e) => {
    e.stopPropagation();
    setDeleteOpen(true);
  }}
>
  <Trash2 className="h-4 w-4" />
</Button>

<DeleteConfirmation
  open={deleteOpen}
  onOpenChange={setDeleteOpen}
  onConfirm={() => onDelete(id)}
  title="Delete project?"
  description={`This will permanently delete "${project.name}" and all its boards, tasks, and data. This action cannot be undone.`}
/>
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> {memberCount}
          </span>
          <Badge variant="secondary" className="text-xs">
            {doneCount}/{taskCount} done
          </Badge>
        </div>

        {/* Progress + arrow */}
        <div className="mt-3 flex items-center justify-between">
          {taskCount > 0 ? (
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">No tasks</span>
          )}
          <ArrowRight className="ml-3 h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
    </Card>
  );
}