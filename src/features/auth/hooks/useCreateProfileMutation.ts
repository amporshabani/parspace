import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProfileApi } from "../api/api";

export const useCreateProfileMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProfileApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth-user"] });
    },
  });
};
