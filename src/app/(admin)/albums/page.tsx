'use client';

import { Music } from 'lucide-react';
import { useState } from 'react';
import { Column, DataTable } from '@/components/DataTable';
import { DetailPanel, DetailRow, StatusBadge } from '@/components/DetailPanel';
import { FilterBar } from '@/components/FilterBar';
import { PageHeader } from '@/components/PageHeader';
import { musicApi } from '@/lib/api';
import { MusicTableResponse } from '@/dtos/music/base';
import { Album, AlbumSearchParams } from '@/dtos/music/album';
import { formatDate, formatDateTime } from '@/lib/format';
import { boolFilter, useTable, withIndex } from '@/lib/useTable';

const columns: Column<Album>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'title', label: 'Tên album' },
  { key: 'albumTypeName', label: 'Loại album', align: 'center' },
  { key: 'isActived', label: 'Trạng thái', type: 'status', align: 'center' },
  { key: 'releaseDate', label: 'Ngày phát hành', type: 'date', align: 'center', sortable: true },
  { key: 'createdAt', label: 'Ngày tạo', type: 'date', sortable: true },
];

export default function AlbumsPage() {
  const [selected, setSelected] = useState<Album | null>(null);

  const table = useTable<Album, AlbumSearchParams>(
    async q => {
      const res = await musicApi.post<MusicTableResponse<Album>>('admin/albums/search', {
        page: q.page,
        pageSize: q.pageSize,
        asc: q.asc,
        searchParams: { ...q.filter, sortBy: q.sortBy },
      });
      return { rows: withIndex(res.data ?? [], q.page, q.pageSize), totalPages: res.totalPages, totalRecords: res.totalRecords };
    },
    { filter: {}, sortBy: 'createdAt' },
  );

  return (
    <div className="p-1">
      <PageHeader title="Quản lý album" subtitle="Danh sách tất cả album trong hệ thống" />

      <div className="mb-4">
        <FilterBar
          fields={[
            { key: 'keyword', label: 'Từ khóa', type: 'text', placeholder: 'Nhập tên album...' },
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
        emptyText="Chưa có dữ liệu danh sách album"
        onSort={table.sort}
        onPageChange={table.setPage}
        onPageSizeChange={table.setPageSize}
        onRowDoubleClick={setSelected}
      />

      <DetailPanel open={!!selected} title="Chi tiết album" onClose={() => setSelected(null)}>
        {selected && (
          <>
            <div className="mb-6 flex items-center gap-4">
              {selected.uri ? (
                <img src={selected.uri} alt="" className="h-20 w-20 rounded-lg object-cover" />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-gray-100">
                  <Music className="h-8 w-8 text-gray-400" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-gray-900">{selected.title}</p>
                <p className="text-sm text-gray-500">{selected.albumTypeName}</p>
              </div>
            </div>
            <DetailRow label="Thuộc về" value={selected.createdByName || 'Không rõ'} />
            <DetailRow label="Trạng thái" value={<StatusBadge active={selected.isActived} />} />
            {selected.releaseDate && <DetailRow label="Ngày phát hành" value={formatDate(selected.releaseDate)} />}
            <DetailRow label="Ngày tạo" value={formatDateTime(selected.createdAt)} />
          </>
        )}
      </DetailPanel>
    </div>
  );
}
