export interface AlbumSearchParams {
  keyword?: string;
  isActived?: boolean;
  sortBy?: string;
}

export interface Album {
  id: number;
  stt?: number;
  title: string;
  albumTypeName?: string;
  uri?: string;
  isActived: boolean;
  releaseDate?: string;
  createdAt?: string;
  createdByName?: string;
}
