export interface LyricsLine {
  time: number;
  text: string;
}

export interface LyricsSearchParams {
  query?: string;
  title?: string;
  artist?: string;
  album?: string;
}

export interface Lyrics {
  id: number;
  name: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  instrumental: boolean;
  lyrics: string;
  rawSyncedLyrics: string;
  syncedLyrics: LyricsLine[];
}

export interface PublishLyricsRequest {
  trackName: string;
  artistName: string;
  albumName: string;
  duration: number;
  plainLyrics: string;
  syncedLyrics: string;
}

export enum SongType {
  Public = 1,
  Private = 2,
}
