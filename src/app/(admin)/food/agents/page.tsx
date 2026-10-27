'use client';

import { Eye, EyeOff, Plus } from 'lucide-react';
import { useState } from 'react';
import { Column, DataTable } from '@/components/DataTable';
import { DetailPanel, DetailRow, Modal, StatusBadge } from '@/components/DetailPanel';
import { FilterBar } from '@/components/FilterBar';
import { PageHeader, buttonPrimary, buttonSecondary, inputClass } from '@/components/PageHeader';
import { CreateAgentRequest, FoodAgent, FoodAgentProfile, FoodAgentSearchParams } from '@/dtos/food/account';
import { FoodResponse, FoodTableResponse } from '@/dtos/food/base';
import { FoodStore } from '@/dtos/food/store';
import { errorMessage, foodApi } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { boolFilter, pageCount, useTable, withIndex } from '@/lib/useTable';

const columns: Column<FoodAgent>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'username', label: 'Tên đăng nhập' },
  { key: 'fullName', label: 'Họ tên' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Số điện thoại' },
  { key: 'isActived', label: 'Trạng thái', type: 'status', align: 'center' },
];

const emptyForm = { username: '', email: '', password: '', confirmPassword: '' };

export default function FoodAgentsPage() {
  const [selected, setSelected] = useState<FoodAgent | null>(null);
  const [stores, setStores] = useState<FoodStore[]>([]);
  const [loadingStores, setLoadingStores] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const table = useTable<FoodAgent, FoodAgentSearchParams>(
    async q => {
      const res = await foodApi.post<FoodTableResponse<FoodAgentProfile>>('admin/agents/search', {
        page: q.page,
        pageSize: q.pageSize,
        searchParams: q.filter,
      });
      const rows: FoodAgent[] = (res.items ?? []).map(item => ({
        id: item.account?.id,
        refCode: item.account?.refCode,
        username: item.account?.username,
        email: item.account?.email,
        isActived: item.account?.isActive,
        fullName: item.profile?.fullName,
        phone: item.profile?.phoneNumber,
        gender: item.profile?.gender,
        dateOfBirth: item.profile?.dateOfBirth,
        address: item.profile?.address,
        avatarUrl: item.profile?.avatarUrl,
        bankAccounts: item.bankAccounts ?? [],
      }));
      return { rows: withIndex(rows, q.page, q.pageSize), totalPages: pageCount(res.totalRecords, q.pageSize), totalRecords: res.totalRecords };
    },
    { filter: {} },
  );

  const open = async (agent: FoodAgent) => {
    setSelected(agent);
    setStores([]);
    if (!agent.refCode) return;
    setLoadingStores(true);
    try {
      const res = await foodApi.post<FoodTableResponse<FoodStore>>('admin/stores/owner/search', {
        page: 1,
        pageSize: 50,
        searchParams: { ownerRefCode: agent.refCode },
      });
      setStores(res.items ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStores(false);
    }
  };

  const submitCreate = async () => {
    if (!form.username.trim() || !form.email.trim() || !form.password.trim()) return setCreateError('Vui lòng nhập đầy đủ tên đăng nhập, email và mật khẩu');
    if (form.password !== form.confirmPassword) return setCreateError('Mật khẩu xác nhận không khớp');

    setCreating(true);
    setCreateError(null);
    try {
      const body: CreateAgentRequest = { username: form.username, email: form.email, password: form.password };
      const res = await foodApi.post<FoodResponse<string>>('admin/agents', body);
      if (res.isSuccess === false) return setCreateError(res.message || 'Tạo đại lý thất bại');
      setShowCreate(false);
      table.setPage(1);
      table.reload();
    } catch (err) {
      setCreateError(errorMessage(err, 'Tạo đại lý thất bại'));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-1">
      <PageHeader
        title="Danh sách đại lý"
        subtitle="Đại lý bên hệ thống FoodEmolite - bấm đúp vào 1 dòng để xem cửa hàng của đại lý đó"
        actions={
          <button
            className={buttonPrimary}
            onClick={() => {
              setForm(emptyForm);
              setCreateError(null);
              setShowPassword(false);
              setShowCreate(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Tạo đại lý
          </button>
        }
      />

      <div className="mb-4">
        <FilterBar
          fields={[
            { key: 'keyword', label: 'Tìm kiếm', type: 'text', placeholder: 'Tên đăng nhập hoặc email...' },
            {
              key: 'isActive',
              label: 'Trạng thái',
              type: 'select',
              options: [
                { label: 'Hoạt động', value: 'true' },
                { label: 'Ngừng hoạt động', value: 'false' },
              ],
            },
          ]}
          onChange={v => table.setFilter({ keyword: v.keyword, isActive: boolFilter(v.isActive) })}
        />
      </div>

      <DataTable
        columns={columns}
        {...table.tableProps}
        emptyText="Chưa có dữ liệu đại lý"
        onPageChange={table.setPage}
        onPageSizeChange={table.setPageSize}
        onRowDoubleClick={open}
      />

      <DetailPanel open={!!selected} title="Chi tiết đại lý" onClose={() => setSelected(null)}>
        {selected && (
          <>
            <div className="mb-6 flex items-center gap-4">
              {selected.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selected.avatarUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-xl font-semibold text-white">
                  {(selected.fullName || selected.username || '?').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-gray-900">{selected.fullName || selected.username}</p>
                <p className="text-sm text-gray-500">@{selected.username}</p>
              </div>
            </div>
            <DetailRow label="Email" value={selected.email} />
            {selected.phone && <DetailRow label="Số điện thoại" value={selected.phone} />}
            {selected.gender && <DetailRow label="Giới tính" value={selected.gender} />}
            {selected.dateOfBirth && <DetailRow label="Ngày sinh" value={formatDate(selected.dateOfBirth)} />}
            {selected.address && <DetailRow label="Địa chỉ" value={selected.address} />}
            <DetailRow label="Trạng thái" value={<StatusBadge active={!!selected.isActived} />} />

            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold text-gray-700">Tài khoản ngân hàng ({selected.bankAccounts.length})</p>
              {selected.bankAccounts.length === 0 ? (
                <p className="text-sm text-gray-400">Chưa có tài khoản ngân hàng</p>
              ) : (
                <div className="space-y-2">
                  {selected.bankAccounts.map(bank => (
                    <div key={bank.id} className="rounded-lg border border-gray-100 p-3">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-800">{bank.bankName}</p>
                        {bank.isDefault && <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600">Mặc định</span>}
                      </div>
                      <p className="text-xs text-gray-500">
                        {bank.accountNumber} · {bank.accountHolderName}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold text-gray-700">Cửa hàng ({stores.length})</p>
              {loadingStores ? (
                <p className="text-sm text-gray-400">Đang tải...</p>
              ) : stores.length === 0 ? (
                <p className="text-sm text-gray-400">Đại lý chưa có cửa hàng nào</p>
              ) : (
                <div className="space-y-2">
                  {stores.map(store => (
                    <div key={store.id} className="flex items-center gap-3 rounded-lg border border-gray-100 p-2">
                      {store.thumbnailUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={store.thumbnailUrl} alt="" className="h-10 w-10 rounded-md object-cover" />
                      ) : (
                        <div className="h-10 w-10 rounded-md bg-gray-100" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-800">{store.storeName}</p>
                        <p className="truncate text-xs text-gray-400">{store.address || 'Chưa có địa chỉ'}</p>
                      </div>
                      <StatusBadge active={store.isActive} inactiveLabel="Ngừng" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </DetailPanel>

      <Modal open={showCreate} title="Tạo đại lý" subtitle="Tạo tài khoản đại lý mới cho FoodEmolite" onClose={() => !creating && setShowCreate(false)}>
        <div className="space-y-4">
          {createError && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{createError}</div>}
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Tên đăng nhập</span>
            <input className={inputClass} value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Email</span>
            <input type="email" className={inputClass} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </label>
          {(['password', 'confirmPassword'] as const).map(key => (
            <label key={key} className="block">
              <span className="mb-1 block text-sm font-medium text-gray-700">{key === 'password' ? 'Mật khẩu' : 'Xác nhận mật khẩu'}</span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`${inputClass} pr-10`}
                  value={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.value })}
                />
                <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <button className={buttonSecondary} disabled={creating} onClick={() => setShowCreate(false)}>
              Hủy
            </button>
            <button className={buttonPrimary} disabled={creating} onClick={submitCreate}>
              {creating ? 'Đang tạo...' : 'Tạo đại lý'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
