'use client';

import { Column, DataTable } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { PageHeader } from '@/components/PageHeader';
import { FoodTableResponse } from '@/dtos/food/base';
import { FoodDish, StoreFilterParams } from '@/dtos/food/catalog';
import { foodApi } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { useStoreOptions } from '@/lib/useStoreOptions';
import { pageCount, useTable, withIndex } from '@/lib/useTable';

const columns: Column<FoodDish>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'thumbnailUrl', label: 'Ảnh', type: 'image', width: 100 },
  { key: 'foodName', label: 'Tên món' },
  { key: 'storeName', label: 'Cửa hàng' },
  { key: 'price', label: 'Giá', align: 'right', render: r => formatMoney(r.price) },
  { key: 'quantity', label: 'Số lượng', align: 'center' },
  { key: 'isAvailable', label: 'Trạng thái', type: 'status', align: 'center' },
];

export default function FoodDishesPage() {
  const stores = useStoreOptions();

  const table = useTable<FoodDish, StoreFilterParams>(
    async q => {
      const res = await foodApi.post<FoodTableResponse<FoodDish>>('admin/store-foods/search', {
        page: q.page,
        pageSize: q.pageSize,
        searchParams: q.filter,
      });
      return { rows: withIndex(res.items ?? [], q.page, q.pageSize), totalPages: pageCount(res.totalRecords, q.pageSize), totalRecords: res.totalRecords };
    },
    { filter: {} },
  );

  return (
    <div className="p-1">
      <PageHeader title="Danh sách món" subtitle="Món ăn trên toàn hệ thống FoodEmolite" />
      <div className="mb-4">
        <FilterBar
          fields={[
            { key: 'keyword', label: 'Từ khóa', type: 'text', placeholder: 'Nhập tên món...' },
            { key: 'storeRefCode', label: 'Cửa hàng', type: 'select', options: stores },
          ]}
          onChange={v => table.setFilter({ keyword: v.keyword || undefined, storeRefCode: v.storeRefCode || undefined })}
        />
      </div>
      <DataTable columns={columns} {...table.tableProps} emptyText="Chưa có dữ liệu danh sách món" onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />
    </div>
  );
}
