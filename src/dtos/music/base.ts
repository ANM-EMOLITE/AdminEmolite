export interface MusicResponse<T> {
  code?: string;
  message?: string;
  data?: T;
}

export interface MusicTableResponse<T> {
  code?: string;
  message?: string;
  totalRecords: number;
  totalPages: number;
  data?: T[];
}

export interface MusicSearchRequest<T> {
  page?: number;
  pageSize?: number;
  asc?: boolean;
  searchParams?: T;
}
