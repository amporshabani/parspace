import { api } from "@/shared/api/axios";
import type { AddContactBody, GetUserContacts } from "../types";

export const getContactApi = async () => {
  const res = await api.get<GetUserContacts>("/contacts/get-user-contact");
  return res.data;
};

export const addContactApi = async (data: AddContactBody) => {
  const res = await api.post("/contacts/add-contact", data);
  return res.data;
};
