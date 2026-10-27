'use client';

import { ImageIcon } from 'lucide-react';
import { useState } from 'react';
import { Column, DataTable } from '@/components/DataTable';
import { DetailPanel, DetailRow, StatusBadge } from '@/components/DetailPanel';
import { FilterBar } from '@/components/FilterBar';
import { PageHeader } from '@/components/PageHeader';
import { SongMiniList } from '@/components/SongMiniList';
import { musicApi } from '@/lib/api';
import { MusicTableResponse } from '@/dtos/music/base';
import { Artist, ArtistSearchParams } from '@/dtos/music/artist';
import { Song } from '@/dtos/music/song';
import { formatDateTime } from '@/lib/format';
import { boolFilter, useTable, withIndex } from '@/lib/useTable';

const columns: Column<Artist>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'url', label: 'Ảnh', type: 'image', width: 100 },
  { key: 'name', label: 'Tên nghệ sĩ' },
  { key: 'stageName', label: 'Nghệ danh' },
  { key: 'country', label: 'Quốc gia', align: 'center' },
  { key: 'isActived', label: 'Trạng thái', type: 'status', align: 'center' },
  { key: 'createdAt', label: 'Ngày tạo', type: 'date', sortable: true },
];

export default function ArtistsPage() {
  const [selected, setSelected] = useState<Artist | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [loadingSongs, setLoadingSongs] = useState(false);

  const table = useTable<Artist, ArtistSearchParams>(
    async q => {
      const res = await musicApi.post<MusicTableResponse<Artist>>('admin/artists/search', {
        page: q.page,
        pageSize: q.pageSize,
        asc: q.asc,
        searchParams: { ...q.filter, sortBy: q.sortBy },
      });
      return { rows: withIndex(res.data ?? [], q.page, q.pageSize), totalPages: res.totalPages, totalRecords: res.totalRecords };
    },
    { filter: {}, sortBy: 'createdAt' },
  );

  const open = async (artist: Artist) => {
    setSelected(artist);
    setSongs([]);
    setLoadingSongs(true);
    try {
      const res = await musicApi.post<MusicTableResponse<Song>>('admin/songs/search', {
        page: 1,
        pageSize: 50,
        asc: false,
        searchParams: { artistId: artist.id },
      });
      setSongs(res.data ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSongs(false);
    }
  };

  return (
    <div className="p-1">
      <PageHeader title="Quản lý nghệ sĩ" subtitle="Danh sách tất cả nghệ sĩ trong hệ thống" />

      <div className="mb-4">
        <FilterBar
          fields={[
            { key: 'keyword', label: 'Từ khóa', type: 'text', placeholder: 'Nhập tên nghệ sĩ...' },
            { key: 'country', label: 'Quốc gia', type: 'text', placeholder: 'Nhập quốc gia...' },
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
          onChange={v => table.setFilter({ keyword: v.keyword, country: v.country, isActived: boolFilter(v.isActived) })}
        />
      </div>

      <DataTable
        columns={columns}
        {...table.tableProps}
        emptyText="Chưa có dữ liệu danh sách nghệ sĩ"
        onSort={table.sort}
        onPageChange={table.setPage}
        onPageSizeChange={table.setPageSize}
        onRowDoubleClick={open}
      />

      <DetailPanel open={!!selected} title="Chi tiết nghệ sĩ" onClose={() => setSelected(null)}>
        {selected && (
          <>
            <div className="mb-6 flex items-center gap-4">
              {selected.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selected.url} alt="" className="h-20 w-20 rounded-full object-cover" />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
                  <ImageIcon className="h-8 w-8 text-gray-400" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-gray-900">{selected.name}</p>
                <p className="text-sm text-gray-500">{selected.stageName}</p>
              </div>
            </div>
            <DetailRow label="Quốc gia" value={selected.country} />
            <DetailRow label="Trạng thái" value={<StatusBadge active={selected.isActived} />} />
            <DetailRow label="Ngày tạo" value={formatDateTime(selected.createdAt)} />
            <SongMiniList title="Danh sách nhạc" songs={songs} loading={loadingSongs} emptyText="Nghệ sĩ này chưa có bài hát nào" />
          </>
        )}
      </DetailPanel>
    </div>
  );
}
