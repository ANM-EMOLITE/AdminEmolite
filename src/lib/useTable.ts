'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface TableQuery<F> {
  page: number;
  pageSize: number;
  sortBy: string;
  asc: boolean;
  filter: F;
}

export interface TableResult<T> {
  rows: T[];
  totalPages: number;
  totalRecords: number;
}

export function useTable<T, F>(
  load: (query: TableQuery<F>) => Promise<TableResult<T>>,
  initial: { filter: F; sortBy?: string; asc?: boolean; pageSize?: number },
) {
  const [query, setQuery] = useState<TableQuery<F>>({
    page: 1,
    pageSize: initial.pageSize ?? 20,
    sortBy: initial.sortBy ?? '',
    asc: initial.asc ?? false,
    filter: initial.filter,
  });
  const [rows, setRows] = useState<T[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const loadRef = useRef(load);
  loadRef.current = load;

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const result = await loadRef.current(query);
      setRows(result.rows);
      setTotalPages(Math.max(result.totalPages, 1));
      setTotalRecords(result.totalRecords);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    reload();
  }, [reload]);

  return {
    query,
    rows,
    totalPages,
    totalRecords,
    loading,
    reload,
    setFilter: (filter: F) => setQuery(q => ({ ...q, filter, page: 1 })),
    setPage: (page: number) => setQuery(q => ({ ...q, page })),
    setPageSize: (pageSize: number) => setQuery(q => ({ ...q, pageSize, page: 1 })),
    sort: (key: string) => setQuery(q => (q.sortBy === key ? { ...q, asc: !q.asc } : { ...q, sortBy: key, asc: false })),
    tableProps: {
      rows,
      loading,
      page: query.page,
      totalPages,
      totalRecords,
      pageSize: query.pageSize,
      sortBy: query.sortBy,
      asc: query.asc,
    },
  };
}

export const withIndex = <T>(rows: T[], page: number, pageSize: number) =>
  rows.map((row, i) => ({ ...row, stt: (page - 1) * pageSize + i + 1 }));

export const pageCount = (totalRecords: number, pageSize: number) => Math.max(Math.ceil(totalRecords / Math.max(pageSize, 1)), 1);

export const boolFilter = (value?: string) => (value === '' || value === undefined ? undefined : value === 'true');
