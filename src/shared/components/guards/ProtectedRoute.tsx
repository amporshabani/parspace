import { Loading } from "@/shared/components/graphics/Loading";
import { useAuth } from "@/shared/hooks/global/useAuth";
import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router";

export function ProtectedRoute() {
  const { isAuthenticated, isNewUser, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        navigate("/auth/login", { replace: true });
        return;
      } else if (isNewUser) {
        navigate("/auth/create-profile", { replace: true });
        return;
      }
    }
  }, [isAuthenticated, isNewUser, isLoading, navigate]);

  if (isLoading || !isAuthenticated || isNewUser) {
    return (
      <div className="w-full flex-col h-dvh flex items-center justify-center">
        <Loading />
        <span className="mt-10">Just a moment, gathering your chats...</span>
      </div>
    );
  }

  return (
    <>
      <Outlet />
    </>
  );
}
