'use client';

import { useEffect, useState } from 'react';
import { Chart } from '@/components/Chart';
import { Column, DataTable } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { Card, PageHeader } from '@/components/PageHeader';
import { FoodResponse, FoodTableResponse } from '@/dtos/food/base';
import { FoodOrder, FoodOrderSearchParams, ProductRevenueSearchParams, TopSellingProduct } from '@/dtos/food/order';
import { MusicTableResponse } from '@/dtos/music/base';
import { Song } from '@/dtos/music/song';
import { foodApi, musicApi } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { pageCount, useTable, withIndex } from '@/lib/useTable';

const productColumns: Column<TopSellingProduct & { id: string }>[] = [
  { key: 'foodName', label: 'Tên sản phẩm' },
  { key: 'storeName', label: 'Cửa hàng' },
  { key: 'quantitySold', label: 'Số lượng bán', align: 'center', sortable: true },
  { key: 'revenue', label: 'Doanh thu', align: 'right', sortable: true, render: r => formatMoney(r.revenue) },
];

const orderColumns: Column<FoodOrder>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'orderCode', label: 'Mã đơn' },
  { key: 'customerName', label: 'Khách hàng' },
  { key: 'itemCount', label: 'Số món', align: 'center', render: r => r.items?.length ?? 0 },
  { key: 'totalAmount', label: 'Doanh thu', align: 'right', sortable: true, render: r => formatMoney(r.totalAmount) },
  { key: 'createdAt', label: 'Ngày tạo', type: 'date', sortable: true },
];

const barOptions = (categories: string[], color: string) => ({
  plotOptions: { bar: { horizontal: true, borderRadius: 4 } },
  xaxis: { categories },
  colors: [color],
});

export default function StatisticsPage() {
  const [topFoods, setTopFoods] = useState<TopSellingProduct[]>([]);
  const [topSongs, setTopSongs] = useState<Song[]>([]);
  const [tab, setTab] = useState<'product' | 'order'>('product');

  useEffect(() => {
    foodApi
      .get<FoodResponse<TopSellingProduct[]>>('admin/revenue/top-products?top=10')
      .then(r => setTopFoods(r.data ?? []))
      .catch(console.error);
    musicApi
      .post<MusicTableResponse<Song>>('admin/songs/search', { page: 1, pageSize: 10, asc: false, searchParams: { sortBy: 'views' } })
      .then(r => setTopSongs(r.data ?? []))
      .catch(console.error);
  }, []);

  const products = useTable<TopSellingProduct & { id: string }, ProductRevenueSearchParams>(
    async q => {
      const res = await foodApi.post<FoodTableResponse<TopSellingProduct>>('admin/revenue/products/search', {
        page: 1,
        pageSize: 10,
        sortBy: q.sortBy,
        asc: q.asc,
        searchParams: q.filter,
      });
      const rows = (res.items ?? []).map(p => ({ ...p, id: `${p.storeFoodId}-${p.storeRefCode}` }));
      return { rows, totalPages: 1, totalRecords: rows.length };
    },
    { filter: {}, sortBy: 'quantitysold' },
  );

  const orders = useTable<FoodOrder, FoodOrderSearchParams>(
    async q => {
      const res = await foodApi.post<FoodTableResponse<FoodOrder>>('admin/orders/search', {
        page: q.page,
        pageSize: q.pageSize,
        sortBy: q.sortBy,
        asc: q.asc,
        searchParams: q.filter,
      });
      return { rows: withIndex(res.items ?? [], q.page, q.pageSize), totalPages: pageCount(res.totalRecords, q.pageSize), totalRecords: res.totalRecords };
    },
    { filter: {}, sortBy: 'createdAt' },
  );

  const tabClass = (active: boolean) =>
    `rounded-lg px-4 py-2 text-sm font-medium transition ${active ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`;

  return (
    <div className="p-1">
      <PageHeader title="Thống kê" subtitle="Sản phẩm bán chạy, bài hát nhiều lượt xem và doanh thu chi tiết" />

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Top 10 món bán chạy">
          <Chart type="bar" height={400} series={[{ name: 'Số lượng bán', data: topFoods.map(x => x.quantitySold) }]} options={barOptions(topFoods.map(x => x.foodName), '#10b981')} />
        </Card>
        <Card title="Top 10 bài hát nhiều lượt xem">
          <Chart type="bar" height={400} series={[{ name: 'Lượt xem', data: topSongs.map(x => x.views) }]} options={barOptions(topSongs.map(x => x.title), '#3b82f6')} />
        </Card>
      </div>

      <h2 className="mb-3 text-lg font-bold text-gray-900">Doanh thu theo</h2>
      <div className="mb-4 flex gap-2">
        <button className={tabClass(tab === 'product')} onClick={() => setTab('product')}>
          Sản phẩm
        </button>
        <button className={tabClass(tab === 'order')} onClick={() => setTab('order')}>
          Đơn hàng
        </button>
      </div>

      {tab === 'product' ? (
        <DataTable columns={productColumns} {...products.tableProps} emptyText="Chưa có dữ liệu doanh thu sản phẩm" onSort={products.sort} />
      ) : (
        <>
          <div className="mb-4">
            <FilterBar
              fields={[{ key: 'keyword', label: 'Tìm kiếm', type: 'text', placeholder: 'Mã đơn hoặc tên khách hàng...' }]}
              onChange={v => orders.setFilter({ keyword: v.keyword || null })}
            />
          </div>
          <DataTable
            columns={orderColumns}
            {...orders.tableProps}
            emptyText="Chưa có dữ liệu đơn hàng"
            onSort={orders.sort}
            onPageChange={orders.setPage}
            onPageSizeChange={orders.setPageSize}
          />
        </>
      )}
    </div>
  );
}
