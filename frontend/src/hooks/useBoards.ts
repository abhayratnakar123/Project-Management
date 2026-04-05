import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchBoardsThunk } from "@/store/slices/boardSlice";

export function useBoards(projectId?: string) {
  const dispatch = useAppDispatch();
  const { boards, isLoading } = useAppSelector((s) => s.boards);

  useEffect(() => {
    if (projectId) dispatch(fetchBoardsThunk(projectId));
  }, [projectId, dispatch]);

  return { boards, loading: isLoading };
}