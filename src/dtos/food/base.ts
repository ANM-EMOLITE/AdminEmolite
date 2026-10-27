export interface FoodResponse<T> {
  isSuccess?: boolean;
  message?: string;
  data?: T;
}

export interface FoodTableResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalRecords: number;
}

export interface FoodSearchRequest<T> {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  asc?: boolean;
  searchParams?: T;
}
