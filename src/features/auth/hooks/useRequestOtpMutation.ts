import { requestOtpApi } from "../api/api";
import { useMutation } from "@tanstack/react-query";

export const useRequestOtpMutation = () => {
  return useMutation({
    mutationFn: requestOtpApi,
  });
};
