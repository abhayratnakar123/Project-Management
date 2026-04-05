import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TaskFilters } from "@/hooks/useKanbanbord";

interface Props {
  filters: TaskFilters;
  project: any;
  onFilterChange: (partial: Partial<TaskFilters>) => void;
}

export function KanbanFiltersPanel({ filters, project, onFilterChange }: Props) {
  return (
    <div className="border-b bg-muted/30 px-6 py-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Status */}
        <Select
          value={filters.status || "all"}
          onValueChange={(v) => onFilterChange({ status: v === "all" ? "" : v })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="todo">Todo</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="done">Done</SelectItem>
          </SelectContent>
        </Select>

        {/* Priority */}
        <Select
          value={filters.priority || "all"}
          onValueChange={(v) => onFilterChange({ priority: v === "all" ? "" : v })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectContent>
        </Select>

        {/* Assignee */}
        <Select
          value={filters.assignee || "all"}
          onValueChange={(v) => onFilterChange({ assignee: v === "all" ? "" : v })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Assignee" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Assignees</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {project?.owner && (
              <SelectItem
                key={project.owner._id || project.owner}
                value={project.owner._id || project.owner}
              >
                {project.owner.name || "Owner"}
              </SelectItem>
            )}
            {(project?.members || []).map((m: any) => (
              <SelectItem key={m._id || m} value={m._id || m}>
                {m.name || m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Date range */}
        <div className="flex gap-2">
          <Input
            type="date"
            value={filters.dueDateFrom}
            onChange={(e) => onFilterChange({ dueDateFrom: e.target.value })}
          />
          <Input
            type="date"
            value={filters.dueDateTo}
            onChange={(e) => onFilterChange({ dueDateTo: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}