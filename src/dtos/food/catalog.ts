export interface StoreFilterParams {
  keyword?: string;
  storeRefCode?: string;
}

export interface FoodDish {
  id: number;
  stt?: number;
  refCode?: string;
  storeRefCode?: string;
  storeName?: string;
  foodName: string;
  productCode?: string;
  thumbnailUrl?: string;
  price: number;
  quantity?: number;
  isAvailable: boolean;
}

export interface FoodCategory {
  id: number;
  stt?: number;
  refCode?: string;
  categoryName: string;
  description?: string;
  storeRefCode?: string;
  storeName?: string;
  createdAt?: string;
}

export interface FoodCustomer {
  refCode: string;
  stt?: number;
  customerName: string;
  phoneNumber?: string;
  email?: string;
  avatarUrl?: string;
  isGuest: boolean;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt?: string;
  storeRefCode: string;
  storeName: string;
}
