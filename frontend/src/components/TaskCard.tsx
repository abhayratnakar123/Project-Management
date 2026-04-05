import { Task } from "@/store/slices/taskSlice";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CalendarDays, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const priorityConfig = {
  urgent: { label: "Urgent", className: "bg-priority-urgent/10 text-priority-urgent border-priority-urgent/20" },
  high: { label: "High", className: "bg-priority-high/10 text-priority-high border-priority-high/20" },
  medium: { label: "Medium", className: "bg-priority-medium/10 text-priority-medium border-priority-medium/20" },
  low: { label: "Low", className: "bg-priority-low/10 text-priority-low border-priority-low/20" },
};

interface Props {
  task: Task;
  onClick: () => void;
}

export default function TaskCard({ task, onClick }: Props) {
  const pri = priorityConfig[task.priority];
  return (
    <div
      onClick={onClick}
      className="cursor-pointer rounded-xl border bg-card p-3.5 shadow-soft transition-all hover:shadow-card active:scale-[0.98]"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-snug text-foreground">{task.title}</p>
        <Badge variant="outline" className={cn("shrink-0 text-[10px] font-medium", pri.className)}>
          {pri.label}
        </Badge>
      </div>

      {task.description && (
        <p className="mb-3 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {task.dueDate && (
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3 w-3" /> {task.dueDate.split('T')[0]}
            </span>
          )}
          {task.comments?.length > 0 && (
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" /> {task.comments.length}
            </span>
          )}
        </div>
        {task.assignee && (
          <Avatar className="h-6 w-6">
            <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-semibold">
              {typeof task.assignee === 'object' && task.assignee !== null
                ? (task.assignee.name || task.assignee.email || '?').charAt(0).toUpperCase()
                : typeof task.assignee === 'string'
                ? task.assignee.charAt(0).toUpperCase()
                : '?'
              }
            </AvatarFallback>
          </Avatar>
        )}
      </div>
    </div>
  );
}
