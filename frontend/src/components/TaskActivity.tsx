import { History } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ActivityEntry {
  _id: string;
  action: string;
  createdAt: string;
  userId?: { name?: string };
}

interface Props {
  activity: ActivityEntry[];
}

export function TaskActivity({ activity }: Props) {
  if (activity.length === 0) {
    return (
      <p className="text-center text-xs text-muted-foreground py-4">
        No activity recorded yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {activity.map((a) => (
        <div key={a._id} className="flex gap-3 items-start">
          <div className="mt-1 bg-muted-foreground/20 rounded-full p-1.5 ring-4 ring-background">
            <History className="h-3 w-3 text-muted-foreground" />
          </div>
          <div className="flex-1 space-y-0.5">
            <p className="text-xs">
              <span className="font-semibold">
                {a.userId?.name || "User"}
              </span>{" "}
              {a.action.toLowerCase().replace(/_/g, " ")}
            </p>
            <p className="text-[10px] text-muted-foreground">
              {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}