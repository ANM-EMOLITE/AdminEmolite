'use client';

import { useEffect, useState } from 'react';
import { FoodTableResponse } from '@/dtos/food/base';
import { FoodStore } from '@/dtos/food/store';
import { foodApi } from './api';

export function useStoreOptions() {
  const [options, setOptions] = useState<{ label: string; value: string }[]>([]);

  useEffect(() => {
    foodApi
      .post<FoodTableResponse<FoodStore>>('admin/stores/search', { page: 1, pageSize: 100, searchParams: {} })
      .then(res => setOptions((res.items ?? []).map(s => ({ label: s.storeName, value: s.refCode }))))
      .catch(console.error);
  }, []);

  return options;
}
