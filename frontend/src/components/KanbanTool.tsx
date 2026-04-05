import { Search, Filter, ArrowUpDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TaskFilters } from "./useKanbanBoard";

interface Props {
  searchValue: string;
  filters: TaskFilters;
  showFilters: boolean;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onToggleFilters: () => void;
  onSort: (sortBy: string) => void;
  onSortOrderChange: (order: "asc" | "desc") => void;
  onClearAll: () => void;
}

export function KanbanToolbar({
  searchValue,
  filters,
  showFilters,
  hasActiveFilters,
  activeFilterCount,
  onSearchChange,
  onToggleFilters,
  onSort,
  onSortOrderChange,
  onClearAll,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b bg-card px-6 py-3">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px] max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search tasks..."
          className="pl-9 h-9"
          value={searchValue}
          onChange={onSearchChange}
        />
      </div>

      {/* Filter toggle */}
      <Button
        variant={showFilters ? "secondary" : "outline"}
        size="sm"
        onClick={onToggleFilters}
        className="h-9"
      >
        <Filter className="mr-1.5 h-3.5 w-3.5" />
        Filters
        {activeFilterCount > 0 && (
          <Badge variant="secondary" className="ml-1 px-1 py-0 text-xs">
            {activeFilterCount}
          </Badge>
        )}
      </Button>

      {/* Clear */}
      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onClearAll}>
          <X className="mr-1 h-3.5 w-3.5" /> Clear
        </Button>
      )}
    </div>
  );
}