export type WalletTopupStatus = 'PENDING' | 'APPROVED' | 'CANCELLED' | 'REJECTED';

export interface WalletTopupSearchParams {
  status?: WalletTopupStatus;
  keyword?: string;
}

export interface WalletTopup {
  id: number;
  stt?: number;
  code: string;
  amount: number;
  status: WalletTopupStatus;
  createdAt: string;
  processedAt: string | null;
  processedNote: string | null;
  customerName: string | null;
  isGuest: boolean;
  email: string | null;
  balance: number;
}

export type StoreBalanceTransactionType = 'WALLET_ORDER' | 'WALLET_REFUND' | 'SETTLEMENT' | 'COLLECTION' | 'PAYMENT_VOUCHER';

export interface StoreBalanceSearchParams {
  keyword?: string;
  onlyPositive?: boolean;
}

export interface StoreBalance {
  stt?: number;
  storeRefCode: string;
  storeName: string;
  ownerName: string | null;
  balance: number;
  lastSettledAt: string | null;
  bankName: string | null;
  bankCode: string | null;
  accountNumber: string | null;
  accountHolderName: string | null;
}

export interface StoreBalanceTransaction {
  id: number;
  type: StoreBalanceTransactionType;
  amount: number;
  balanceAfter: number;
  orderCode: string | null;
  note: string | null;
  createdAt: string;
}

export const STORE_BALANCE_TRANSACTION_TEXT: Record<StoreBalanceTransactionType, string> = {
  WALLET_ORDER: 'Khách trả bằng ví',
  WALLET_REFUND: 'Hoàn vào ví khách',
  SETTLEMENT: 'Quyết toán',
  COLLECTION: 'Thu tiền đại lý',
  PAYMENT_VOUCHER: 'Phiếu chi vào ví khách',
};

export interface SystemSettings {
  topupBankCode: string | null;
  topupBankName: string | null;
  topupAccountNumber: string | null;
  topupAccountName: string | null;
  refundToWalletByDefault: boolean;
  storeNegativeLimit: number;
}

export const TOPUP_STATUS: Record<WalletTopupStatus, { label: string; className: string }> = {
  PENDING: { label: 'Chờ duyệt', className: 'bg-amber-100 text-amber-700' },
  APPROVED: { label: 'Đã duyệt', className: 'bg-green-100 text-green-700' },
  CANCELLED: { label: 'Khách huỷ', className: 'bg-gray-100 text-gray-600' },
  REJECTED: { label: 'Từ chối', className: 'bg-red-100 text-red-700' },
};
