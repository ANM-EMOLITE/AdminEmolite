export interface MusicActivityLogSearchParams {
  keyword?: string | null;
  actionType?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
}

export interface MusicActivityLog {
  id: number;
  stt?: number;
  userName?: string;
  actionType: string;
  actionLabel?: string;
  songTitle?: string;
  createdAt?: string;
}
