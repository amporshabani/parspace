import { useQuery } from "@tanstack/react-query";
import { getContactApi } from "../api/contact.api";

export const useGetUserContact = () => {
  return useQuery({
    queryKey: ["user-contacts"],
    queryFn: getContactApi,
  });
};
