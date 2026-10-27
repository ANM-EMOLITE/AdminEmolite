export interface SongSearchParams {
  keyword?: string;
  isActived?: boolean;
  artistId?: number;
  sortBy?: string;
}

export interface Song {
  id: number;
  stt?: number;
  title: string;
  artistName?: string;
  albumName?: string;
  imgUrl?: string;
  views: number;
  likes: number;
  typeSong?: string;
  isActived: boolean;
  youtubeVideoId?: string;
  createdAt?: string;
}

export interface SongSyncStatus {
  isRunning: boolean;
  stage: string;
  detail?: string;
  message?: string;
  fetched: number;
  filtered: number;
  duplicated: number;
  inserted: number;
  lyricsTotal: number;
  lyricsProcessed: number;
  lyricsFound: number;
  finishedAt?: string;
}
