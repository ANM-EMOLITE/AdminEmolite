export interface LoginRequest {
  userName: string;
  password: string;
}

export interface TokenResponse {
  accessToken?: string;
  refreshToken?: string;
}

export interface CurrentUser {
  refCode: string;
  userId: number;
  username: string;
  email: string;
  roleCode: string;
  userType: string;
  profile: {
    fullName: string | null;
    phone: string | null;
    dateOfBirth: string | null;
    gender: string | null;
    bio: string | null;
    uri: string | null;
  } | null;
}
