'use client';

import { useEffect, useState } from 'react';
import { Chart } from '@/components/Chart';
import { Card, PageHeader, StatCard } from '@/components/PageHeader';
import { foodApi, musicApi } from '@/lib/api';
import { MusicResponse } from '@/dtos/music/base';
import { DashboardSummary, DashboardTrend } from '@/dtos/music/dashboard';
import { FoodResponse } from '@/dtos/food/base';
import { AdminRevenue } from '@/dtos/food/revenue';
import { formatMoney, formatNumber } from '@/lib/format';

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [trend, setTrend] = useState<DashboardTrend[]>([]);
  const [food, setFood] = useState<AdminRevenue | null>(null);
  const [loadingFood, setLoadingFood] = useState(true);

  useEffect(() => {
    musicApi.get<MusicResponse<DashboardSummary>>('admin/dashboard/summary').then(r => setSummary(r.data ?? null)).catch(console.error);
    musicApi.get<MusicResponse<DashboardTrend[]>>('admin/dashboard/trend').then(r => setTrend(r.data ?? [])).catch(console.error);
    foodApi
      .get<FoodResponse<AdminRevenue>>('admin/revenue')
      .then(r => setFood(r.data ?? null))
      .catch(console.error)
      .finally(() => setLoadingFood(false));
  }, []);

  const trendCategories = trend.map(x => new Date(x.date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }));

  return (
    <div className="p-1">
      <PageHeader title="Tổng quan" subtitle="Thống kê lượt xem, lượt thích và người dùng" />

      <h2 className="mt-6 mb-4 text-xl font-bold text-gray-900">Music Emolite</h2>
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard label="Tổng lượt xem" value={formatNumber(summary?.totalViews)} hint={`30 ngày qua: ${formatNumber(summary?.last30DaysViews)}`} />
        <StatCard label="Tổng lượt thích" value={formatNumber(summary?.totalLikes)} hint={`30 ngày qua: ${formatNumber(summary?.last30DaysLikes)}`} />
        <StatCard label="Tổng người dùng" value={formatNumber(summary?.totalUsers)} hint={`30 ngày qua: ${formatNumber(summary?.last30DaysUsers)}`} />
      </div>

      <Card title="Xu hướng 30 ngày qua">
        <Chart
          type="line"
          series={[
            { name: 'Views', data: trend.map(x => x.views) },
            { name: 'Likes', data: trend.map(x => x.likes) },
            { name: 'Users', data: trend.map(x => x.users) },
          ]}
          options={{
            xaxis: { categories: trendCategories },
            yaxis: { labels: { formatter: v => `${Math.round(v)}` } },
            stroke: { curve: 'smooth', width: 4 },
            legend: { position: 'bottom' },
          }}
        />
      </Card>

      <h2 className="mt-8 mb-4 text-xl font-bold text-gray-900">FoodEmolite</h2>
      {loadingFood ? (
        <p className="text-sm text-gray-400">Đang tải...</p>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
            <StatCard label="Doanh thu" value={formatMoney(food?.totalRevenue)} />
            <StatCard label="Tổng đơn hàng" value={formatNumber(food?.totalOrders)} />
            <StatCard label="Đại lý" value={formatNumber(food?.totalAgents)} />
            <StatCard label="Người dùng" value={formatNumber(food?.totalUsers)} />
          </div>
          <Card title="Doanh thu">
            <Chart
              type="line"
              series={[{ name: 'Doanh thu', data: (food?.lineChart ?? []).map(x => x.revenue) }]}
              options={{
                xaxis: { categories: (food?.lineChart ?? []).map(x => x.label) },
                yaxis: { labels: { formatter: v => `${Math.round(v).toLocaleString('vi-VN')}` } },
                stroke: { curve: 'smooth', width: 4 },
                colors: ['#10b981'],
              }}
            />
          </Card>
        </>
      )}
    </div>
  );
}
