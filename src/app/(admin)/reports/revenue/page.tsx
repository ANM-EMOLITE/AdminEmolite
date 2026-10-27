'use client';

import { Inbox } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Chart } from '@/components/Chart';
import { Card, PageHeader, StatCard, buttonPrimary, buttonSecondary, inputClass } from '@/components/PageHeader';
import { FoodResponse } from '@/dtos/food/base';
import { AdminRevenue } from '@/dtos/food/revenue';
import { foodApi } from '@/lib/api';
import { formatMoney, formatNumber } from '@/lib/format';

const STATUS_LABELS: Record<string, string> = { PENDING: 'Chờ xử lý', CONFIRMED: 'Đã xác nhận', COMPLETED: 'Hoàn thành', CANCELLED: 'Đã huỷ' };
const STATUS_COLORS: Record<string, string> = { PENDING: '#f59e0b', CONFIRMED: '#3b82f6', COMPLETED: '#10b981', CANCELLED: '#ef4444' };

export default function RevenueReportPage() {
  const [tab, setTab] = useState<'song' | 'food'>('food');
  const [filter, setFilter] = useState({ fromDate: '', toDate: '', groupBy: 'day' });
  const [data, setData] = useState<AdminRevenue | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (f: typeof filter) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (f.fromDate) params.set('FromDate', f.fromDate);
    if (f.toDate) params.set('ToDate', f.toDate);
    params.set('GroupBy', f.groupBy);
    try {
      const res = await foodApi.get<FoodResponse<AdminRevenue>>(`admin/revenue?${params}`);
      setData(res.data ?? null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load({ fromDate: '', toDate: '', groupBy: 'day' });
  }, [load]);

  const pie = data?.pieChart ?? [];
  const line = data?.lineChart ?? [];

  const tabClass = (active: boolean) =>
    `rounded-lg px-4 py-2 text-sm font-medium transition ${active ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`;

  return (
    <div className="p-1">
      <PageHeader title="Báo cáo doanh thu" subtitle="Doanh thu theo thời gian và trạng thái đơn hàng" />

      <div className="mb-4 flex gap-2">
        <button className={tabClass(tab === 'song')} onClick={() => setTab('song')}>
          Bài hát
        </button>
        <button className={tabClass(tab === 'food')} onClick={() => setTab('food')}>
          FoodEmolite
        </button>
      </div>

      {tab === 'song' ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-white py-16 text-sm text-gray-400 shadow">
          <Inbox className="h-8 w-8 text-gray-300" />
          Chưa có dữ liệu doanh thu bài hát
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-end gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-gray-500">Từ ngày</span>
              <input type="date" className={`${inputClass} h-9`} value={filter.fromDate} onChange={e => setFilter({ ...filter, fromDate: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-gray-500">Đến ngày</span>
              <input type="date" className={`${inputClass} h-9`} value={filter.toDate} onChange={e => setFilter({ ...filter, toDate: e.target.value })} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-gray-500">Nhóm theo</span>
              <select className={`${inputClass} h-9`} value={filter.groupBy} onChange={e => setFilter({ ...filter, groupBy: e.target.value })}>
                <option value="day">Theo ngày</option>
                <option value="month">Theo tháng</option>
              </select>
            </label>
            <button className={buttonPrimary} onClick={() => load(filter)} disabled={loading}>
              Áp dụng
            </button>
            <button
              className={buttonSecondary}
              onClick={() => {
                const reset = { fromDate: '', toDate: '', groupBy: 'day' };
                setFilter(reset);
                load(reset);
              }}
            >
              Đặt lại
            </button>
          </div>

          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <StatCard label="Tổng doanh thu" value={formatMoney(data?.totalRevenue)} />
            <StatCard label="Tổng đơn hàng" value={formatNumber(data?.totalOrders)} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card title="Doanh thu theo thời gian">
                <Chart
                  type="line"
                  height={320}
                  series={[{ name: 'Doanh thu', data: line.map(x => x.revenue) }]}
                  options={{
                    xaxis: { categories: line.map(x => x.label) },
                    yaxis: { labels: { formatter: v => Math.round(v).toLocaleString('vi-VN') } },
                    stroke: { curve: 'smooth', width: 3 },
                  }}
                />
              </Card>
            </div>
            <Card title="Theo trạng thái đơn">
              {pie.length === 0 ? (
                <p className="py-16 text-center text-sm text-gray-400">Chưa có dữ liệu</p>
              ) : (
                <Chart
                  type="donut"
                  height={320}
                  series={pie.map(x => x.value)}
                  options={{
                    labels: pie.map(x => STATUS_LABELS[x.label] || x.label),
                    colors: pie.map(x => STATUS_COLORS[x.label] || '#94a3b8'),
                    legend: { position: 'bottom' },
                  }}
                />
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
