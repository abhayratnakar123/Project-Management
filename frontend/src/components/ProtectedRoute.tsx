import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "@/store";
import { fetchCurrentUserThunk } from "@/store/slices/authSlice";

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user, isLoading } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (isAuthenticated && !user && !isLoading) {
      dispatch(fetchCurrentUserThunk());
    }
  }, [isAuthenticated, user, isLoading, dispatch]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isAuthenticated && isLoading) return <div className="p-8 flex justify-center text-muted-foreground w-full h-full items-center">Loading User Data...</div>;
  
  return <>{children}</>;
};
