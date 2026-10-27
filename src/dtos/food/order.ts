export interface FoodOrderSearchParams {
  keyword?: string | null;
  storeRefCode?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
  orderStatus?: string | null;
  paymentStatus?: string | null;
}

export interface FoodOrder {
  id: number;
  stt?: number;
  orderCode: string;
  refCode: string;
  customerName: string;
  storeRefCode: string;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt?: string;
  items: { id: number; foodName: string; quantity: number; totalPrice: number }[];
}

export interface ProductRevenueSearchParams {
  keyword?: string;
  fromDate?: string;
  toDate?: string;
  storeRefCode?: string;
}

export interface TopSellingProduct {
  storeFoodId: number;
  foodName: string;
  thumbnailUrl?: string;
  quantitySold: number;
  revenue: number;
  cost: number;
  profit: number;
  storeRefCode: string;
  storeName: string;
}
