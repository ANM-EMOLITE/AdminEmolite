export interface FoodStoreSearchParams {
  keyword?: string;
  isActive?: boolean;
}

export interface FoodStoreByOwnerSearchParams {
  ownerRefCode: string;
}

export interface FoodStore {
  id: number;
  stt?: number;
  refCode: string;
  ownerAccountId?: number;
  storeName: string;
  thumbnailUrl?: string;
  phoneNumber?: string;
  address?: string;
  description?: string;
  createdAt?: string;
  isActive: boolean;
  isApproved?: boolean;
}
