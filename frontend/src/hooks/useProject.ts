import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/store";
import { toast } from "sonner";
import {
  fetchProjectByIdThunk,
  deleteProjectThunk,
  inviteMemberThunk,
} from "@/store/slices/projectSlice";
import {
  fetchBoardsThunk,
  createBoardThunk,
  deleteBoardThunk,
} from "@/store/slices/boardSlice";

export function useProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { selectedProject: project, isLoading: projectLoading, error } =
    useAppSelector((state) => state.projects);
  const { boards, isLoading: boardsLoading } = useAppSelector(
    (state) => state.boards
  );

  // ── Board creation ─────────────────────────────────────────────────────────
  const [newBoardName, setNewBoardName] = useState("");
  const [createBoardOpen, setCreateBoardOpen] = useState(false);

  // ── Invite ─────────────────────────────────────────────────────────────────
  const [inviteOpen, setInviteOpen] = useState(false);
  const [isInviting, setIsInviting] = useState(false);

  // ── Delete ─────────────────────────────────────────────────────────────────
  const [deleteProjectOpen, setDeleteProjectOpen] = useState(false);
  const [deleteBoardOpen, setDeleteBoardOpen] = useState(false);
  const [boardToDelete, setBoardToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // ── Bootstrap ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (id) {
      dispatch(fetchProjectByIdThunk(id));
      dispatch(fetchBoardsThunk(id));
    }
  }, [id, dispatch]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    try {
      await dispatch(
        createBoardThunk({ projectId: id!, name: newBoardName.trim() })
      ).unwrap();
      toast.success("Board created");
      setNewBoardName("");
      setCreateBoardOpen(false);
    } catch (err: any) {
      toast.error(err || "Failed to create board");
    }
  };

  const handleInvite = async (users: any[]) => {
    if (!users || users.length === 0) return;
    setIsInviting(true);
    try {
      const result = await dispatch(
        inviteMemberThunk({ projectId: id!, users })
      ).unwrap();
      
      const { summary, failedInvitations } = result;
      
      if (summary.successful > 0) {
        toast.success(`${summary.successful} member(s) invited successfully`);
      }
      
      if (summary.failed > 0) {
        const failedEmails = failedInvitations.map((f: any) => `${f.email} (${f.reason})`).join(', ');
        toast.error(`Failed to invite: ${failedEmails}`);
      }
      
      setInviteOpen(false);
    } catch (err: any) {
      toast.error(err || "Failed to invite members");
    } finally {
      setIsInviting(false);
    }
  };

  const handleDeleteBoard = (e: React.MouseEvent, boardId: string) => {
    e.stopPropagation();
    setBoardToDelete(boardId);
    setDeleteBoardOpen(true);
  };

  const handleConfirmDeleteBoard = async () => {
    if (!boardToDelete) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteBoardThunk(boardToDelete)).unwrap();
      toast.success("Board deleted");
      setDeleteBoardOpen(false);
      setBoardToDelete(null);
    } catch (err: any) {
      toast.error(err || "Failed to delete board");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleConfirmDeleteProject = async () => {
    if (!id) return;
    setIsDeleting(true);
    console.log("Deleting project:", id);
    try {
      await dispatch(deleteProjectThunk(id)).unwrap();
      toast.success("Project deleted successfully");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err || "Failed to delete project");
    } finally {
      setIsDeleting(false);
      setDeleteProjectOpen(false);
    }
  };

  return {
    // data
    project,
    boards,
    projectLoading,
    boardsLoading,
    error,

    // board creation
    newBoardName,
    setNewBoardName,
    createBoardOpen,
    setCreateBoardOpen,
    handleCreateBoard,

    // invite
    inviteOpen,
    setInviteOpen,
    isInviting,
    handleInvite,

    // delete
    deleteProjectOpen,
    setDeleteProjectOpen,
    deleteBoardOpen,
    setDeleteBoardOpen,
    isDeleting,
    handleDeleteBoard,
    handleConfirmDeleteBoard,
    handleConfirmDeleteProject,

    // navigation
    navigate,
  };
}