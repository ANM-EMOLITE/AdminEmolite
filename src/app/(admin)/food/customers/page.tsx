'use client';

import { Column, DataTable } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { PageHeader } from '@/components/PageHeader';
import { FoodTableResponse } from '@/dtos/food/base';
import { FoodCustomer, StoreFilterParams } from '@/dtos/food/catalog';
import { foodApi } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { useStoreOptions } from '@/lib/useStoreOptions';
import { pageCount, useTable, withIndex } from '@/lib/useTable';

const columns: Column<FoodCustomer>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'customerName', label: 'Tên khách hàng' },
  {
    key: 'isGuest',
    label: 'Loại',
    type: 'badge',
    align: 'center',
    badge: { trueLabel: 'Khách vãng lai', falseLabel: 'Thành viên', trueClass: 'bg-gray-100 text-gray-600', falseClass: 'bg-green-100 text-green-700' },
  },
  { key: 'phoneNumber', label: 'Số điện thoại' },
  { key: 'email', label: 'Email' },
  { key: 'storeName', label: 'Cửa hàng' },
  { key: 'totalOrders', label: 'Tổng đơn', align: 'center', sortable: true },
  { key: 'totalSpent', label: 'Tổng chi tiêu', align: 'right', sortable: true, render: r => formatMoney(r.totalSpent) },
  { key: 'lastOrderAt', label: 'Đơn gần nhất', type: 'date' },
];

export default function FoodCustomersPage() {
  const stores = useStoreOptions();

  const table = useTable<FoodCustomer & { id: string }, StoreFilterParams>(
    async q => {
      const res = await foodApi.post<FoodTableResponse<FoodCustomer>>('admin/customers/search', {
        page: q.page,
        pageSize: q.pageSize,
        sortBy: q.sortBy,
        asc: q.asc,
        searchParams: q.filter,
      });
      const rows = (res.items ?? []).map(c => ({ ...c, id: `${c.refCode}-${c.storeRefCode}` }));
      return { rows: withIndex(rows, q.page, q.pageSize), totalPages: pageCount(res.totalRecords, q.pageSize), totalRecords: res.totalRecords };
    },
    { filter: {}, sortBy: 'totalSpent' },
  );

  return (
    <div className="p-1">
      <PageHeader title="Danh sách khách hàng" subtitle="Khách hàng đã từng đặt đơn trên toàn hệ thống FoodEmolite" />
      <div className="mb-4">
        <FilterBar
          fields={[
            { key: 'keyword', label: 'Từ khóa', type: 'text', placeholder: 'Tên, SĐT hoặc email...' },
            { key: 'storeRefCode', label: 'Cửa hàng', type: 'select', options: stores },
          ]}
          onChange={v => table.setFilter({ keyword: v.keyword || undefined, storeRefCode: v.storeRefCode || undefined })}
        />
      </div>
      <DataTable
        columns={columns as Column<FoodCustomer & { id: string }>[]}
        {...table.tableProps}
        emptyText="Chưa có dữ liệu danh sách khách hàng"
        onSort={table.sort}
        onPageChange={table.setPage}
        onPageSizeChange={table.setPageSize}
      />
    </div>
  );
}
