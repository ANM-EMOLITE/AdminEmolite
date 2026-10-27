export interface Bank {
  id: number;
  code: string;
  bin: string;
  name: string;
  shortName?: string;
  logo?: string;
}

export interface VietQrBanksResponse {
  code: string;
  desc: string;
  data: Bank[];
}
