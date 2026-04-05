import { useState, useEffect, useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  updateTaskThunk,
  deleteTaskThunk,
  fetchCommentsThunk,
  addCommentThunk,
  fetchTaskActivityThunk,
  Task as ReduxTask,
} from "@/store/slices/taskSlice";
import { toast } from "sonner";

interface TaskFormData {
  title: string;
  description: string;
  status: ReduxTask["status"];
  priority: ReduxTask["priority"];
  assignee: string;
  dueDate: string;
}

function taskToFormData(task: ReduxTask): TaskFormData {
  // Handle case where backend sends assignee as object instead of string
  const assigneeId = typeof task.assignee === 'string' 
    ? task.assignee 
    : task.assignee?._id || task.assignee?.name || "unassigned";
    
  return {
    title: task.title,
    description: task.description || "",
    status: task.status,
    priority: task.priority,
    assignee: assigneeId,
    dueDate: task.dueDate
      ? new Date(task.dueDate).toISOString().split("T")[0]
      : "",
  };
}

export function useTaskModal(
  task: ReduxTask,
  open: boolean,
  onOpenChange: (v: boolean) => void
) {
  const dispatch = useAppDispatch();
  const {
    selectedTaskComments: comments,
    selectedTaskActivity: activity,
  } = useAppSelector((state) => state.tasks);

  const [formData, setFormData] = useState<TaskFormData>(() =>
    taskToFormData(task)
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isAddingComment, setIsAddingComment] = useState(false);
  

  // Reset form ONLY when the modal opens or the task _id changes.
  // Do NOT sync on every task prop change — that's what caused the race condition
  // where Redux updated task mid-save and wiped out the user's in-progress edits.
  useEffect(() => {
    if (open && task._id) {
      setFormData(taskToFormData(task));
      setHasChanges(false);
      dispatch(fetchCommentsThunk(task._id));
      dispatch(fetchTaskActivityThunk(task._id));
    }
  }, [open, task._id]); // intentionally omit `task` fields from deps

  const handleFieldChange = useCallback(
    <K extends keyof TaskFormData>(field: K, value: TaskFormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      setHasChanges(true);
    },
    []
  );

  const handleSave = async () => {
    if (!hasChanges || isSaving) return;
    setIsSaving(true);
    try {
      await dispatch(
        updateTaskThunk({
          taskId: task._id,
          title: formData.title,
          description: formData.description || undefined,
          status: formData.status,
          priority: formData.priority,
          assignee:
            formData.assignee === "unassigned" ? undefined : formData.assignee,
          dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : undefined,
        })
      ).unwrap();
      toast.success("Task saved");
      setHasChanges(false);
      onOpenChange(false); // Close modal after successful save
    } catch (err: any) {
      toast.error(err || "Failed to save task");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await dispatch(deleteTaskThunk(task._id)).unwrap();
      toast.success("Task deleted");
      setDeleteOpen(false);
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err || "Failed to delete task");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    setIsAddingComment(true);
    try {
      await dispatch(
        addCommentThunk({ taskId: task._id, text: commentText.trim() })
      ).unwrap();
      setCommentText("");
      toast.success("Comment added");
    } catch (err: any) {
      toast.error(err || "Failed to add comment");
    } finally {
      setIsAddingComment(false);
    }
  };

  return {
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
  };
}