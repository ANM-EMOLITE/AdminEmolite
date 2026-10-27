'use client';

import { Column, DataTable } from '@/components/DataTable';
import { FilterBar } from '@/components/FilterBar';
import { PageHeader } from '@/components/PageHeader';
import { FoodTableResponse } from '@/dtos/food/base';
import { FoodCategory, StoreFilterParams } from '@/dtos/food/catalog';
import { foodApi } from '@/lib/api';
import { useStoreOptions } from '@/lib/useStoreOptions';
import { pageCount, useTable, withIndex } from '@/lib/useTable';

const columns: Column<FoodCategory>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'categoryName', label: 'Tên danh mục', sortable: true },
  { key: 'storeName', label: 'Cửa hàng' },
  { key: 'description', label: 'Mô tả' },
  { key: 'createdAt', label: 'Ngày tạo', type: 'date', sortable: true },
];

export default function FoodCategoriesPage() {
  const stores = useStoreOptions();

  const table = useTable<FoodCategory, StoreFilterParams>(
    async q => {
      const res = await foodApi.post<FoodTableResponse<FoodCategory>>('admin/categories/search', {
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

  return (
    <div className="p-1">
      <PageHeader title="Danh sách danh mục" subtitle="Danh mục món ăn trên toàn hệ thống FoodEmolite" />
      <div className="mb-4">
        <FilterBar
          fields={[
            { key: 'keyword', label: 'Từ khóa', type: 'text', placeholder: 'Nhập tên danh mục...' },
            { key: 'storeRefCode', label: 'Cửa hàng', type: 'select', options: stores },
          ]}
          onChange={v => table.setFilter({ keyword: v.keyword || undefined, storeRefCode: v.storeRefCode || undefined })}
        />
      </div>
      <DataTable
        columns={columns}
        {...table.tableProps}
        emptyText="Chưa có dữ liệu danh sách danh mục"
        onSort={table.sort}
        onPageChange={table.setPage}
        onPageSizeChange={table.setPageSize}
      />
    </div>
  );
}
