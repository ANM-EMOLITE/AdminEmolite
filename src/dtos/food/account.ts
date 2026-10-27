export interface FoodUserSearchParams {
  keyword?: string;
}

export interface FoodAccountProfile {
  account?: { id: number; refCode: string; username: string; email: string; role?: string; isActive: boolean };
  profile?: {
    fullName?: string;
    phoneNumber?: string;
    gender?: string;
    dateOfBirth?: string;
    address?: string;
    avatarUrl?: string;
  } | null;
}

export interface FoodAgentSearchParams {
  keyword?: string;
  isActive?: boolean;
}

export interface FoodBankAccount {
  id: number;
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  isDefault: boolean;
}

export interface FoodAgentProfile extends FoodAccountProfile {
  bankAccounts?: FoodBankAccount[];
}

export interface FoodAgent extends FoodUser {
  bankAccounts: FoodBankAccount[];
}

export interface CreateAgentRequest {
  username: string;
  email: string;
  password: string;
}

export interface FoodUser {
  id?: number;
  stt?: number;
  refCode?: string;
  username?: string;
  email?: string;
  isActived?: boolean;
  fullName?: string;
  phone?: string;
  gender?: string;
  dateOfBirth?: string;
  address?: string;
  avatarUrl?: string;
}
