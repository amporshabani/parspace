import { useQuery } from "@tanstack/react-query";
import { getMeApi } from "../../api/auth";

export function useAuth() {
  const {
    data: user,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["auth-user"],
    queryFn: getMeApi,
    staleTime: 10 * 60 * 1000,
    retry: false,
    select: (response) => response?.data,
  });

  const isAuthenticated = !!user && !isError;
  const isNewUser = user?.isNew;

  return {
    user,
    isLoading,
    error,
    isAuthenticated,
    isNewUser,
  };
}
