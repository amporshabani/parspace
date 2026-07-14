import type { IUserMin } from "@/shared/types";
import { getId } from "@/shared/libs/userHelper";

export const checkHasSeen = (
  seenBy: IUserMin[] | string[] | undefined,
  userId: string,
): boolean => {
  if (!seenBy || seenBy.length === 0) return false;

  return seenBy.some((u) => getId(u) !== userId);
};
