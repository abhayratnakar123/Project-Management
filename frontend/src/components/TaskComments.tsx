import { Send, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface Comment {
  _id: string;
  text: string;
  createdAt: string;
  authorId?: { name?: string };
}

interface Props {
  comments: Comment[];
  commentText: string;
  isAddingComment: boolean;
  onCommentChange: (v: string) => void;
  onAddComment: () => void;
}

export function TaskComments({
  comments,
  commentText,
  isAddingComment,
  onCommentChange,
  onAddComment,
}: Props) {
  return (
    <div className="space-y-4">
      {/* Compose */}
      <div className="flex gap-3">
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
            ME
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-2">
          <Textarea
            placeholder="Write a comment..."
            className="bg-muted/30 border-none min-h-[80px]"
            value={commentText}
            onChange={(e) => onCommentChange(e.target.value)}
          />
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={onAddComment}
              disabled={isAddingComment || !commentText.trim()}
            >
              {isAddingComment ? (
                <Loader2 className="h-3 w-3 animate-spin mr-2" />
              ) : (
                <Send className="h-3 w-3 mr-2" />
              )}
              Post Comment
            </Button>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-center text-xs text-muted-foreground py-4">
            No comments yet.
          </p>
        ) : (
          comments.map((c) => (
            <div key={c._id} className="flex gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                  {(c.authorId?.name || "U").charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">
                    {c.authorId?.name || "Unknown User"}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {formatDistanceToNow(new Date(c.createdAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
                <p className="text-sm text-foreground/90 bg-muted/20 p-2 rounded-lg">
                  {c.text}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}