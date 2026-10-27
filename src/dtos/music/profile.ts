export interface UserProfile {
  fullName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  bio?: string;
  uri?: string;
}

export interface BankUserRequest {
  bankCode: string;
  bankName: string;
  accountNo: string;
  accountName: string;
  vietQrUrl: string;
  qrImageUrl: string;
}

export interface BankUser extends BankUserRequest {
  id: number;
}
