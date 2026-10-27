'use client';

import { useEffect, useState } from 'react';
import { Chart } from '@/components/Chart';
import { Column, DataTable } from '@/components/DataTable';
import { Card, PageHeader } from '@/components/PageHeader';
import { MusicResponse, MusicTableResponse } from '@/dtos/music/base';
import { DashboardSummary, DashboardTrend } from '@/dtos/music/dashboard';
import { Song, SongSearchParams } from '@/dtos/music/song';
import { musicApi } from '@/lib/api';
import { useTable, withIndex } from '@/lib/useTable';

const songColumns: Column<Song>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'imgUrl', label: 'Ảnh', type: 'image', width: 100 },
  { key: 'title', label: 'Tên bài hát' },
  { key: 'artistName', label: 'Nghệ sĩ' },
  { key: 'views', label: 'Lượt xem', align: 'center', sortable: true },
  { key: 'likes', label: 'Lượt thích', align: 'center', sortable: true },
];

export default function FrequencyPage() {
  const [trend, setTrend] = useState<DashboardTrend[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    musicApi.get<MusicResponse<DashboardTrend[]>>('admin/dashboard/trend').then(r => setTrend(r.data ?? [])).catch(console.error);
    musicApi.get<MusicResponse<DashboardSummary>>('admin/dashboard/summary').then(r => setSummary(r.data ?? null)).catch(console.error);
  }, []);

  const songs = useTable<Song, SongSearchParams>(
    async q => {
      const res = await musicApi.post<MusicTableResponse<Song>>('admin/songs/search', {
        page: q.page,
        pageSize: q.pageSize,
        asc: q.asc,
        searchParams: { sortBy: q.sortBy },
      });
      return { rows: withIndex(res.data ?? [], q.page, q.pageSize), totalPages: res.totalPages, totalRecords: res.totalRecords };
    },
    { filter: {}, sortBy: 'views' },
  );

  return (
    <div className="p-1">
      <PageHeader title="Tần suất" subtitle="Xu hướng nghe nhạc và mức độ tương tác" />

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card title="Xu hướng 30 ngày qua">
            <Chart
              type="line"
              series={[
                { name: 'Views', data: trend.map(x => x.views) },
                { name: 'Likes', data: trend.map(x => x.likes) },
                { name: 'Users', data: trend.map(x => x.users) },
              ]}
              options={{
                xaxis: { categories: trend.map(x => new Date(x.date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })) },
                yaxis: { labels: { formatter: v => `${Math.round(v)}` } },
                stroke: { curve: 'smooth', width: 4 },
                legend: { position: 'bottom' },
              }}
            />
          </Card>
        </div>
        <Card title="Tỷ lệ tổng quan">
          <Chart
            type="pie"
            series={summary ? [summary.totalViews, summary.totalLikes, summary.totalUsers] : []}
            options={{ labels: ['Views', 'Likes', 'Users'], legend: { position: 'bottom' } }}
          />
        </Card>
      </div>

      <h2 className="mb-3 text-lg font-bold text-gray-900">Bài hát theo lượt nghe</h2>
      <DataTable
        columns={songColumns}
        {...songs.tableProps}
        emptyText="Chưa có dữ liệu bài hát"
        onSort={songs.sort}
        onPageChange={songs.setPage}
        onPageSizeChange={songs.setPageSize}
      />
    </div>
  );
}
