export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ScrollInfiniteResponse<T> {
  success: boolean;
  data: T;
  hasMoreOlder?: boolean;
  olderCursor?: string | null;
  hasMore?: boolean;
  nextCursor?: string | null;
  hasMoreNewer?: boolean;
  newerCursor?: string | null;
}

export interface IUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  username?: string;
  bio?: string;
  avatar: string;
  avatarColor: string;
  isNew: boolean;
  isOnline: boolean;
  contacts: IUser[];
  lastSeen: string
  createdAt: string;
  updatedAt: string;
}

export interface IUserMin {
  _id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  avatarColor?: string;
}
