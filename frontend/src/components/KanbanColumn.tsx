import { Plus } from "lucide-react";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import TaskCard from "./TaskCard";
import { Task as ReduxTask } from "@/store/slices/taskSlice";
import { cn } from "@/lib/utils";

interface ColumnConfig {
  id: ReduxTask["status"];
  label: string;
  colorClass: string;
}

interface Props {
  column: ColumnConfig;
  tasks: ReduxTask[];
  onAddTask: (status: ReduxTask["status"]) => void;
  onTaskClick: (task: ReduxTask) => void;
}

export function KanbanColumn({ column, tasks, onAddTask, onTaskClick }: Props) {
  return (
    <div
      className={cn(
        "flex w-[340px] shrink-0 flex-col max-h-[calc(100vh-200px)] rounded-xl border border-border/40 shadow-sm",
        column.colorClass
      )}
    >
      {/* Column header */}
      <div className="mb-2 flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground tracking-tight">
            {column.label}
          </span>
          <Badge variant="secondary" className="text-xs bg-background/50">
            {tasks.length}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          onClick={() => onAddTask(column.id)}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Droppable area */}
      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="flex-1 overflow-y-auto space-y-3 px-3 pb-3 transition-colors min-h-[150px]"
          >
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/50 bg-background/30 py-8 text-xs text-muted-foreground">
                Drop tasks here
              </div>
            )}

            {tasks.map((task, index) => (
              <Draggable key={task._id} draggableId={task._id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={cn(snapshot.isDragging && "opacity-90")}
                  >
                    <TaskCard task={task as any} onClick={() => onTaskClick(task)} />
                  </div>
                )}
              </Draggable>
            ))}

            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}