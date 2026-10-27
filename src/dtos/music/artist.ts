export interface ArtistSearchParams {
  keyword?: string;
  country?: string;
  isActived?: boolean;
  sortBy?: string;
}

export interface Artist {
  id: number;
  stt?: number;
  name: string;
  stageName?: string;
  country?: string;
  url?: string;
  isActived: boolean;
  createdAt?: string;
}
