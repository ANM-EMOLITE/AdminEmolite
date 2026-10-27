'use client';

import { ChevronDown, ChevronLeft, ChevronRight, ImageIcon, Inbox } from 'lucide-react';
import { ReactNode } from 'react';
import { formatDateTime } from '@/lib/format';

export interface Column<T> {
  key: string;
  label: string;
  width?: number;
  align?: 'left' | 'center' | 'right';
  type?: 'text' | 'image' | 'date' | 'status' | 'badge';
  sortable?: boolean;
  badge?: { trueLabel: string; falseLabel: string; trueClass?: string; falseClass?: string };
  render?: (row: T) => ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  emptyText?: string;
  page?: number;
  totalPages?: number;
  totalRecords?: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  sortBy?: string;
  asc?: boolean;
  onSort?: (key: string) => void;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  onRowClick?: (row: T) => void;
  onRowDoubleClick?: (row: T) => void;
}

const alignClass = (align?: string) => (align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left');

function Cell<T>({ column, row }: { column: Column<T>; row: T }) {
  if (column.render) return <>{column.render(row)}</>;
  const value = (row as Record<string, unknown>)[column.key];

  switch (column.type) {
    case 'image':
      return value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={String(value)} alt="" className="h-11 w-11 rounded-md border border-gray-200 object-cover" />
      ) : (
        <div className="flex h-11 w-11 items-center justify-center rounded-md border border-gray-200 bg-gray-100">
          <ImageIcon className="h-5 w-5 text-gray-400" />
        </div>
      );
    case 'status':
      return (
        <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-medium ${value ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {value ? 'Hoạt động' : 'Ngừng hoạt động'}
        </span>
      );
    case 'badge':
      return (
        <span
          className={`inline-flex rounded-md px-2.5 py-1 text-xs font-medium ${
            value ? column.badge?.trueClass || 'bg-green-100 text-green-700' : column.badge?.falseClass || 'bg-gray-100 text-gray-600'
          }`}
        >
          {value ? column.badge?.trueLabel : column.badge?.falseLabel}
        </span>
      );
    case 'date':
      return <span className="text-gray-600">{formatDateTime(value as string)}</span>;
    default:
      return (
        <span className="block truncate text-gray-700" title={value == null ? '' : String(value)}>
          {value == null ? '' : String(value)}
        </span>
      );
  }
}

export function Pagination({
  page,
  totalPages,
  totalRecords = 0,
  pageSize = 0,
  pageSizeOptions = [20, 50, 100],
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  totalPages: number;
  totalRecords?: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}) {
  const total = Math.max(totalPages, 1);
  const pages: (number | '...')[] = [];
  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(total - 1, page + 1); i++) pages.push(i);
    if (page < total - 2) pages.push('...');
    pages.push(total);
  }

  const rangeStart = totalRecords === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, totalRecords);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 px-3 py-3">
      {pageSize > 0 ? (
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <span className="whitespace-nowrap">
            Hiển thị {rangeStart}-{rangeEnd} / {totalRecords} bản ghi
          </span>
          {onPageSizeChange && (
            <select
              value={pageSize}
              onChange={e => onPageSizeChange(Number(e.target.value))}
              className="h-9 rounded-md border border-gray-200 bg-white px-2 text-sm text-gray-700 outline-none"
            >
              {pageSizeOptions.map(size => (
                <option key={size} value={size}>
                  {size} / trang
                </option>
              ))}
            </select>
          )}
        </div>
      ) : (
        <div />
      )}

      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange?.(page - 1)}
          disabled={page <= 1}
          className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-200 bg-white text-blue-600 hover:bg-blue-50 disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`e${i}`} className="flex h-9 w-9 items-center justify-center text-sm text-gray-400">
              ...
            </span>
          ) : (
            <button
              key={p}
              onClick={() => p !== page && onPageChange?.(p)}
              className={`h-9 w-9 rounded-md text-sm font-medium transition ${
                p === page ? 'bg-blue-600 text-white' : 'border border-gray-200 bg-white text-gray-700 hover:bg-blue-50'
              }`}
            >
              {p}
            </button>
          ),
        )}
        <button
          onClick={() => onPageChange?.(page + 1)}
          disabled={page >= total}
          className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-200 bg-white text-blue-600 hover:bg-blue-50 disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function DataTable<T>({
  columns,
  rows,
  loading,
  emptyText = 'Chưa có dữ liệu',
  page = 1,
  totalPages = 1,
  totalRecords = 0,
  pageSize = 0,
  pageSizeOptions,
  sortBy,
  asc,
  onSort,
  onPageChange,
  onPageSizeChange,
  onRowClick,
  onRowDoubleClick,
}: Props<T>) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
      <div className="admin-scroll max-h-125 overflow-auto">
        <table className="w-full table-fixed border-collapse text-sm text-gray-700">
          <colgroup>
            {columns.map(c => (
              <col key={c.key} style={c.width ? { width: c.width } : undefined} />
            ))}
          </colgroup>
          <thead className="sticky top-0 z-1 bg-gray-50">
            <tr className="border-b border-gray-200">
              {columns.map(c => (
                <th
                  key={c.key}
                  onClick={() => c.sortable && onSort?.(c.key)}
                  className={`px-4 py-3 font-semibold text-gray-600 ${alignClass(c.align)} ${c.sortable ? 'cursor-pointer hover:bg-gray-100' : ''}`}
                >
                  <span className={`inline-flex items-center gap-1 ${c.align === 'center' ? 'justify-center' : c.align === 'right' ? 'justify-end' : ''}`}>
                    {c.label}
                    {c.sortable && (
                      <ChevronDown
                        className={`h-4 w-4 transition ${sortBy === c.key ? 'text-gray-700' : 'text-gray-300'} ${sortBy === c.key && asc ? 'rotate-180' : ''}`}
                      />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={`transition-opacity ${loading ? 'opacity-40' : ''}`}>
            {rows.length > 0 ? (
              rows.map((row, i) => (
                <tr
                  key={((row as Record<string, unknown>).id as string | number) ?? i}
                  onClick={() => onRowClick?.(row)}
                  onDoubleClick={() => onRowDoubleClick?.(row)}
                  className="cursor-pointer border-b border-gray-100 hover:bg-gray-50"
                >
                  {columns.map(c => (
                    <td key={c.key} className={`max-w-0 px-4 py-3 ${alignClass(c.align)}`}>
                      <Cell column={c} row={row} />
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="py-12 text-center text-sm text-gray-400">
                  {loading ? (
                    <div className="mx-auto h-4 w-48 rounded skeleton-shimmer" />
                  ) : (
                    <span className="inline-flex flex-col items-center gap-2">
                      <Inbox className="h-8 w-8 text-gray-300" />
                      {emptyText}
                    </span>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {onPageChange && (
        <Pagination
          page={page}
          totalPages={totalPages}
          totalRecords={totalRecords}
          pageSize={pageSize}
          pageSizeOptions={pageSizeOptions}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      )}
    </div>
  );
}
