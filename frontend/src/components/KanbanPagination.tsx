import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Pagination {
  page: number;
  pages: number;
  total: number;
  limit: number;
  count: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface Props {
  pagination: Pagination;
  onPageChange: (page: number) => void;
}

export function KanbanPagination({ pagination, onPageChange }: Props) {
  return (
    <div className="flex items-center justify-between px-6 py-2 border-t bg-muted/20">
      <p className="text-sm text-muted-foreground">
        Showing {pagination.count} of {pagination.total} tasks
        {pagination.total > pagination.limit && (
          <span> (Page {pagination.page} of {pagination.pages})</span>
        )}
      </p>

      {pagination.pages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            disabled={!pagination.hasPrevPage}
            onClick={() => onPageChange(pagination.page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <span className="text-sm font-medium px-2">
            {pagination.page} / {pagination.pages}
          </span>

          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            disabled={!pagination.hasNextPage}
            onClick={() => onPageChange(pagination.page + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}