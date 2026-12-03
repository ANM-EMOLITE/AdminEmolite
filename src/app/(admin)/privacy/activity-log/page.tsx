'use client';

import { useState } from 'react';
import { Column, DataTable } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { PageHeader } from '@/components/PageHeader';
import { FoodActivityLog, FoodActivityLogSearchParams } from '@/dtos/food/activityLog';
import { FoodTableResponse } from '@/dtos/food/base';
import { MusicActivityLog, MusicActivityLogSearchParams } from '@/dtos/music/activityLog';
import { MusicTableResponse } from '@/dtos/music/base';
import { foodApi, musicApi } from '@/lib/api';
import { pageCount, useTable, withIndex } from '@/lib/useTable';

const MUSIC_ACTIONS: Record<string, string> = { PLAY: 'Nghe nhạc', LIKE: 'Thích bài hát' };

const FOOD_ACTIONS: Record<string, string> = {
  CREATE_STORE: 'Tạo cửa hàng',
  CREATE_AGENT: 'Tạo đại lý',
  CREATE_ORDER: 'Tạo đơn hàng',
  CONFIRM_PAYMENT: 'Xác nhận thanh toán',
  APPROVE_WALLET_TOPUP: 'Duyệt nạp ví',
  REJECT_WALLET_TOPUP: 'Từ chối nạp ví',
  UPDATE_SYSTEM_SETTINGS: 'Cập nhật cấu hình',
  SETTLE_STORE_BALANCE: 'Quyết toán đại lý',
  COLLECT_STORE_BALANCE: 'Thu tiền đại lý',
  OPEN_CUSTOMER_DEBT: 'Ghi nợ khách phải trả',
  RESOLVE_CUSTOMER_DEBT: 'Xoá nợ khách phải trả',
  VOID_CUSTOMER_DEBT: 'Huỷ nợ khách phải trả',
  RESOLVE_STORE_DEBT: 'Xử lý nợ phải trả khách',
  CHARGE_CUSTOMER_WALLET: 'Trừ ví đơn đặt hộ',
  CREATE_PAYMENT_VOUCHER: 'Tạo phiếu chi',
  CANCEL_PAYMENT_VOUCHER: 'Huỷ phiếu chi',
  SYNC_GUEST_ACCOUNT: 'Đồng bộ khách vãng lai',
};

const FOOD_ACTORS: Record<string, string> = { Customer: 'Khách hàng', Guest: 'Khách vãng lai', Agent: 'Đại lý', System: 'Hệ thống', ADMIN: 'Admin' };

const toOptions = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ label, value }));

const musicColumns: Column<MusicActivityLog>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'userName', label: 'Người dùng' },
  { key: 'actionLabel', label: 'Hành động', align: 'center' },
  { key: 'songTitle', label: 'Bài hát' },
  { key: 'createdAt', label: 'Thời gian', type: 'date', sortable: true },
];

const foodColumns: Column<FoodActivityLog>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'actorName', label: 'Người thực hiện' },
  { key: 'actorTypeLabel', label: 'Vai trò', align: 'center' },
  { key: 'actionLabel', label: 'Hành động', align: 'center' },
  { key: 'description', label: 'Nội dung' },
  { key: 'createdAt', label: 'Thời gian', type: 'date', sortable: true },
];

const dateFields = [
  { key: 'fromDate', label: 'Từ ngày', type: 'date' as const },
  { key: 'toDate', label: 'Đến ngày', type: 'date' as const },
];

export default function ActivityLogPage() {
  const [tab, setTab] = useState<'music' | 'food'>('music');

  const music = useTable<MusicActivityLog, MusicActivityLogSearchParams>(
    async q => {
      const res = await musicApi.post<MusicTableResponse<MusicActivityLog>>('admin/activity-logs/search', {
        page: q.page,
        pageSize: q.pageSize,
        asc: q.asc,
        searchParams: q.filter,
      });
      const rows = (res.data ?? []).map(l => ({ ...l, actionLabel: MUSIC_ACTIONS[l.actionType] || l.actionType }));
      return { rows: withIndex(rows, q.page, q.pageSize), totalPages: res.totalPages, totalRecords: res.totalRecords };
    },
    { filter: {}, sortBy: 'createdAt' },
  );

  const food = useTable<FoodActivityLog, FoodActivityLogSearchParams>(
    async q => {
      const res = await foodApi.post<FoodTableResponse<FoodActivityLog>>('admin/activity-logs/search', {
        page: q.page,
        pageSize: q.pageSize,
        asc: q.asc,
        searchParams: q.filter,
      });
      const rows = (res.items ?? []).map(l => ({
        ...l,
        actionLabel: FOOD_ACTIONS[l.action] || l.action,
        actorTypeLabel: FOOD_ACTORS[l.actorType] || l.actorType,
      }));
      return { rows: withIndex(rows, q.page, q.pageSize), totalPages: pageCount(res.totalRecords, q.pageSize), totalRecords: res.totalRecords };
    },
    { filter: {}, sortBy: 'createdAt' },
  );

  const tabClass = (active: boolean) =>
    `rounded-lg px-4 py-2 text-sm font-medium transition ${active ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`;

  return (
    <div className="p-1">
      <PageHeader title="Lịch sử hoạt động" subtitle="Nhật ký thao tác trên MusicEmolite và FoodEmolite" />

      <div className="mb-4 flex gap-2">
        <button className={tabClass(tab === 'music')} onClick={() => setTab('music')}>
          MusicEmolite
        </button>
        <button className={tabClass(tab === 'food')} onClick={() => setTab('food')}>
          FoodEmolite
        </button>
      </div>

      {tab === 'music' ? (
        <>
          <div className="mb-4">
            <FilterBar
              fields={[
                { key: 'keyword', label: 'Từ khóa', type: 'text', placeholder: 'Người dùng hoặc bài hát...' },
                { key: 'actionType', label: 'Hành động', type: 'select', options: toOptions(MUSIC_ACTIONS) },
                ...dateFields,
              ]}
              onChange={v =>
                music.setFilter({ keyword: v.keyword || null, actionType: v.actionType || null, fromDate: v.fromDate || null, toDate: v.toDate || null })
              }
            />
          </div>
          <DataTable
            columns={musicColumns}
            {...music.tableProps}
            emptyText="Chưa có dữ liệu nhật ký hoạt động MusicEmolite"
            onSort={music.sort}
            onPageChange={music.setPage}
            onPageSizeChange={music.setPageSize}
          />
        </>
      ) : (
        <>
          <div className="mb-4">
            <FilterBar
              fields={[
                { key: 'keyword', label: 'Từ khóa', type: 'text', placeholder: 'Người thực hiện hoặc nội dung...' },
                { key: 'action', label: 'Hành động', type: 'select', options: toOptions(FOOD_ACTIONS) },
                ...dateFields,
              ]}
              onChange={v => food.setFilter({ keyword: v.keyword || null, action: v.action || null, fromDate: v.fromDate || null, toDate: v.toDate || null })}
            />
          </div>
          <DataTable
            columns={foodColumns}
            {...food.tableProps}
            emptyText="Chưa có dữ liệu nhật ký hoạt động FoodEmolite"
            onSort={food.sort}
            onPageChange={food.setPage}
            onPageSizeChange={food.setPageSize}
          />
        </>
      )}
    </div>
  );
}
