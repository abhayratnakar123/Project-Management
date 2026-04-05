import { Trash2, MessageSquare, History, Save, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DeleteConfirmation from "@/components/DeleteConfirmation";
import { Task as ReduxTask } from "@/store/slices/taskSlice";
import { useTaskModal } from "@/hooks/useTaskModal";
import { TaskFormFields } from "@/components/TaskForm";
import { TaskComments } from "@/components/TaskComments";
import { TaskActivity } from "@/components/TaskActivity";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: ReduxTask;
  projectId: string;
  members: any[];
  owner?: any;
}

export default function TaskModal({ open, onOpenChange, task, members, owner }: Props) {
  const {
    formData,
    hasChanges,
    isSaving,
    isDeleting,
    deleteOpen,
    setDeleteOpen,
    commentText,
    setCommentText,
    isAddingComment,
    comments,
    activity,
    handleFieldChange,
    handleSave,
    handleDelete,
    handleAddComment,
  } = useTaskModal(task, open, onOpenChange);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="pr-8">
            <Input
              className="border-none p-0 text-xl font-bold shadow-none focus-visible:ring-0"
              value={formData.title}
              onChange={(e) => handleFieldChange("title", e.target.value)}
              placeholder="Task title"
            />
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 space-y-6 py-2">
          <TaskFormFields
            formData={formData}
            members={members}
            owner={owner}
            onChange={handleFieldChange}
          />

          <Tabs defaultValue="comments" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-muted/50">
              <TabsTrigger value="comments" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Comments ({comments.length})
              </TabsTrigger>
              <TabsTrigger value="activity" className="flex items-center gap-2">
                <History className="h-4 w-4" />
                Activity
              </TabsTrigger>
            </TabsList>

            <TabsContent value="comments" className="pt-4">
              <TaskComments
                comments={comments}
                commentText={commentText}
                isAddingComment={isAddingComment}
                onCommentChange={setCommentText}
                onAddComment={handleAddComment}
              />
            </TabsContent>

            <TabsContent value="activity" className="pt-4">
              <TaskActivity activity={activity} />
            </TabsContent>
          </Tabs>
        </div>

        <Separator className="my-2" />

        {/* Footer actions */}
        <div className="flex justify-between items-center py-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" /> Delete task
          </Button>

          <div className="flex gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={handleSave}
              disabled={!hasChanges || isSaving}
            >
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Save
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </div>

        <DeleteConfirmation
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          onConfirm={handleDelete}
          title="Delete Task"
          description="This action cannot be undone. This will permanently delete the task and remove it from the board."
          confirmText="Delete Task"
          isLoading={isDeleting}
        />
      </DialogContent>
    </Dialog>
  );
}