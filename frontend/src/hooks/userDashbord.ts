import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchProjectsThunk, createProjectThunk, deleteProjectThunk } from "@/store/slices/projectSlice";
import { createProjectSchema, CreateProjectFormData } from "@/lib/schemas";

export function useDashboard() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { projects, isLoading } = useAppSelector((state) => state.projects);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchProjectsThunk());
  }, [dispatch]);

  const form = useForm<CreateProjectFormData>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: "", description: "", color: "#3B82F6", members: [] },
  });

  const handleCreate = async (data: CreateProjectFormData) => {
    try {
      const memberIds = data.members?.map((m) => m._id) || [];
      await dispatch(createProjectThunk({ ...data, members: memberIds })).unwrap();
      toast.success("Project created successfully");
      form.reset();
      setCreateOpen(false);
    } catch (err: any) {
      toast.error(err || "Failed to create project");
    }
  };

  const handleDelete = async (projectId: string) => {
    try {
      await dispatch(deleteProjectThunk(projectId)).unwrap();
      toast.success("Project deleted");
      dispatch(fetchProjectsThunk());
    } catch (err: any) {
      toast.error(err || "Failed to delete project");
    }
  };

  const handleNavigate = (projectId: string) => {
    navigate(`/project/${projectId}`);
  };

  return {
    projects,
    isLoading,
    createOpen,
    setCreateOpen,
    form,
    handleCreate,
    handleDelete,
    handleNavigate,
  };
}