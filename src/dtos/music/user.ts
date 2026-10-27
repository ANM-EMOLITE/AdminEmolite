export interface UserSearchParams {
  keyword?: string;
  isActived?: boolean;
  gender?: string;
  userType?: number;
  sortBy?: string;
}

export interface MusicUser {
  id: number;
  stt?: number;
  refCode?: string;
  username?: string;
  email?: string;
  userType?: number;
  userTypeName?: string;
  isPremium?: boolean;
  fullName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  bio?: string;
  uri?: string;
  isActived: boolean;
  createdAt?: string;
}
