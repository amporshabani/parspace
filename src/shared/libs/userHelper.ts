import type { IUser, IUserMin } from "@/shared/types";

export const getId = (entity: string | IUser | IUserMin | null | undefined): string => {
  if (!entity) return "";
  return typeof entity === "object" ? entity._id : entity;
};

export const getFullName = (user: IUser | IUserMin | string | null | undefined) => {
  if (!user) return "";
  return typeof user === "object" ? `${user.firstName} ${user.lastName}` : ``;
};
