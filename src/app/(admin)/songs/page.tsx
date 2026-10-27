'use client';

import { ImageIcon, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Column, DataTable } from '@/components/DataTable';
import { DetailPanel, DetailRow } from '@/components/DetailPanel';
import { FilterBar } from '@/components/FilterBar';
import { PageHeader, buttonPrimary } from '@/components/PageHeader';
import { useToast } from '@/components/Toast';
import { musicApi } from '@/lib/api';
import { MusicResponse, MusicTableResponse } from '@/dtos/music/base';
import { Song, SongSearchParams, SongSyncStatus } from '@/dtos/music/song';
import { formatDateTime, formatNumber } from '@/lib/format';
import { boolFilter, useTable, withIndex } from '@/lib/useTable';

const columns: Column<Song>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'imgUrl', label: 'Ảnh', type: 'image', width: 100 },
  { key: 'title', label: 'Tên bài hát' },
  { key: 'artistName', label: 'Nghệ sĩ' },
  { key: 'views', label: 'Lượt xem', align: 'center', sortable: true },
  { key: 'likes', label: 'Lượt thích', align: 'center', sortable: true },
  { key: 'typeSong', label: 'Loại', align: 'center' },
  { key: 'isActived', label: 'Trạng thái', type: 'status', align: 'center' },
  { key: 'createdAt', label: 'Ngày tạo', type: 'date', sortable: true },
];

function stageLabel(s: SongSyncStatus) {
  switch (s.stage) {
    case 'fetching':
      return `Đang lấy nhạc từ YouTube (${s.fetched} video)`;
    case 'saving':
      return `Đang lưu bài mới (${s.inserted} bài)`;
    case 'lyrics':
      return `Đang tìm lyrics (${s.lyricsProcessed}/${s.lyricsTotal})`;
    case 'done':
      return 'Đồng bộ hoàn tất';
    case 'failed':
      return 'Đồng bộ thất bại';
    default:
      return '';
  }
}

export default function SongsPage() {
  const toast = useToast();
  const [selected, setSelected] = useState<Song | null>(null);
  const [sync, setSync] = useState<SongSyncStatus | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const wasRunning = useRef(false);

  const table = useTable<Song, SongSearchParams>(
    async q => {
      const res = await musicApi.post<MusicTableResponse<Song>>('admin/songs/search', {
        page: q.page,
        pageSize: q.pageSize,
        asc: q.asc,
        searchParams: { ...q.filter, sortBy: q.sortBy },
      });
      return { rows: withIndex(res.data ?? [], q.page, q.pageSize), totalPages: res.totalPages, totalRecords: res.totalRecords };
    },
    { filter: {}, sortBy: 'createdAt' },
  );
  const reloadRef = useRef(table.reload);
  reloadRef.current = table.reload;

  const stopPolling = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };

  const checkStatus = useCallback(async () => {
    try {
      const res = await musicApi.get<MusicResponse<SongSyncStatus>>('admin/songs/sync/status');
      const status = res.data;
      if (!status) return;
      setSync(status);

      if (status.isRunning) {
        wasRunning.current = true;
        if (!timer.current) timer.current = setInterval(checkStatus, 3000);
        return;
      }

      stopPolling();
      if (wasRunning.current) {
        wasRunning.current = false;
        if (status.stage === 'failed') toast.error(status.message || 'Đồng bộ thất bại');
        else toast.success(`Đồng bộ xong: thêm ${status.inserted} bài, ${status.lyricsFound} bài có lyrics`);
        reloadRef.current();
      }
    } catch (err) {
      console.error(err);
    }
  }, [toast]);

  useEffect(() => {
    checkStatus();
    return stopPolling;
  }, [checkStatus]);

  const startSync = async () => {
    if (sync?.isRunning) return;
    try {
      const res = await musicApi.post<MusicResponse<SongSyncStatus>>('admin/songs/sync');
      if (res.data) setSync(res.data);
      if (res.data?.isRunning) {
        wasRunning.current = true;
        if (!timer.current) timer.current = setInterval(checkStatus, 3000);
      } else toast.error(res.message || 'Không thể bắt đầu đồng bộ');
    } catch {
      toast.error('Không thể bắt đầu đồng bộ');
    }
  };

  return (
    <div className="p-1">
      <PageHeader
        title="Quản lý bài hát"
        subtitle="Danh sách tất cả bài hát trong hệ thống"
        actions={
          <button onClick={startSync} disabled={sync?.isRunning} className={buttonPrimary}>
            <RefreshCw className={`h-4 w-4 ${sync?.isRunning ? 'animate-spin' : ''}`} />
            {sync?.isRunning ? 'Đang đồng bộ...' : 'Đồng bộ'}
          </button>
        }
      />

      {sync && sync.stage !== 'idle' && (
        <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${sync.stage === 'failed' ? 'border-red-200 bg-red-50' : 'border-blue-200 bg-blue-50'}`}>
          <div className="flex items-center justify-between gap-3">
            <span className="font-medium text-gray-800">
              {stageLabel(sync)}
              {sync.isRunning && sync.detail && <span className="font-normal text-gray-500"> · {sync.detail}</span>}
            </span>
            {sync.finishedAt && <span className="text-xs text-gray-400">{formatDateTime(sync.finishedAt)}</span>}
          </div>
          {sync.stage === 'lyrics' && sync.lyricsTotal > 0 && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-blue-100">
              <div className="h-full bg-blue-600 transition-all" style={{ width: `${(sync.lyricsProcessed / sync.lyricsTotal) * 100}%` }} />
            </div>
          )}
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-gray-600">
            <span>
              Lấy về: <b>{sync.fetched}</b>
            </span>
            <span>
              Không phải nhạc: <b>{sync.filtered}</b>
            </span>
            <span>
              Đã có sẵn: <b>{sync.duplicated}</b>
            </span>
            <span>
              Thêm mới: <b>{sync.inserted}</b>
            </span>
            <span>
              Có lyrics: <b>{sync.lyricsFound}</b>
            </span>
          </div>
          {sync.message && <p className={`mt-1 ${sync.stage === 'failed' ? 'text-red-600' : 'text-amber-700'}`}>{sync.message}</p>}
        </div>
      )}

      <div className="mb-4">
        <FilterBar
          fields={[
            { key: 'keyword', label: 'Từ khóa', type: 'text', placeholder: 'Nhập tên bài hát...' },
            {
              key: 'isActived',
              label: 'Trạng thái',
              type: 'select',
              options: [
                { label: 'Hoạt động', value: 'true' },
                { label: 'Không hoạt động', value: 'false' },
              ],
            },
          ]}
          onChange={v => table.setFilter({ keyword: v.keyword, isActived: boolFilter(v.isActived) })}
        />
      </div>

      <DataTable
        columns={columns}
        {...table.tableProps}
        emptyText="Chưa có dữ liệu danh sách nhạc"
        onSort={table.sort}
        onPageChange={table.setPage}
        onPageSizeChange={table.setPageSize}
        onRowDoubleClick={setSelected}
      />

      <DetailPanel open={!!selected} title="Chi tiết bài hát" onClose={() => setSelected(null)}>
        {selected && (
          <>
            <div className="mb-6 flex items-center gap-4">
              {selected.imgUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selected.imgUrl} alt="" className="h-20 w-20 rounded-lg object-cover" />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-gray-100">
                  <ImageIcon className="h-8 w-8 text-gray-400" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-gray-900">{selected.title}</p>
                <p className="truncate text-sm text-gray-500">{selected.artistName || 'Không rõ nghệ sĩ'}</p>
              </div>
            </div>
            <DetailRow label="Nghệ sĩ" value={selected.artistName} />
            {selected.albumName && <DetailRow label="Album" value={selected.albumName} />}
            <DetailRow label="Loại" value={selected.typeSong} />
            <DetailRow label="Lượt xem" value={formatNumber(selected.views)} />
            <DetailRow label="Lượt thích" value={formatNumber(selected.likes)} />
            <DetailRow
              label="Trạng thái"
              value={
                <span className={`rounded-md px-2.5 py-1 text-xs ${selected.isActived ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {selected.isActived ? 'Hoạt động' : 'Ngừng hoạt động'}
                </span>
              }
            />
            {selected.youtubeVideoId && (
              <DetailRow
                label="Nguồn"
                value={
                  <a href={`https://www.youtube.com/watch?v=${selected.youtubeVideoId}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                    YouTube
                  </a>
                }
              />
            )}
            <DetailRow label="Ngày tạo" value={formatDateTime(selected.createdAt)} />
          </>
        )}
      </DetailPanel>
    </div>
  );
}
