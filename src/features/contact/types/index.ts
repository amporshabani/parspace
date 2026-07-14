import type { ApiResponse, IUser } from "@/shared/types";

export type GetUserContacts = ApiResponse<IUser[]>;

export interface AddContactBody {
  contactId: string;
}
