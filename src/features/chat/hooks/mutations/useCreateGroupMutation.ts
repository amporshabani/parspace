import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { createChatApi } from "../../api/chat.api";

export const useCreateGroupMutation = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (variables: { name: string; members: string[]; imageFile?: File | null }) => {
      const formData = new FormData();
      formData.append("isGroup", "true");
      formData.append("name", variables.name.trim());

      formData.append("members", JSON.stringify(variables.members));

      if (variables.imageFile) {
        formData.append("image", variables.imageFile); 
      }

      return await createChatApi(formData);
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });

      const chatData = response.data;
      const groupSlug = chatData?.slug;

      if (groupSlug) {
        navigate(`/a/${groupSlug}`, { replace: true });
      }
    },
    onError: (err) => {
      console.error("خطا در ساخت گروه:", err);
    },
  });
};
