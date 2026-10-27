'use client';

import { Song } from '@/dtos/music/song';

type SongItem = Pick<Song, 'id' | 'title' | 'imgUrl' | 'views'>;

export function SongMiniList({ title, songs, loading, emptyText }: { title: string; songs: SongItem[]; loading: boolean; emptyText: string }) {
  return (
    <div className="mt-6">
      <p className="mb-3 text-sm font-semibold text-gray-700">
        {title} ({songs.length})
      </p>
      {loading ? (
        <p className="text-sm text-gray-400">Đang tải...</p>
      ) : songs.length === 0 ? (
        <p className="text-sm text-gray-400">{emptyText}</p>
      ) : (
        <div className="space-y-2">
          {songs.map(song => (
            <div key={song.id} className="flex items-center gap-3 rounded-lg border border-gray-100 p-2">
              {song.imgUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={song.imgUrl} alt="" className="h-10 w-10 rounded-md object-cover" />
              ) : (
                <div className="h-10 w-10 rounded-md bg-gray-100" />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-800">{song.title}</p>
                <p className="text-xs text-gray-400">{song.views} lượt xem</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
