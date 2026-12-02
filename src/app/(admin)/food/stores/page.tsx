'use client';

import { Eye, EyeOff, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { Column, DataTable } from '@/components/DataTable';
import { Modal } from '@/components/DetailPanel';
import { FilterBar } from '@/components/FilterBar';
import { PageHeader, buttonPrimary, buttonSecondary, inputClass } from '@/components/PageHeader';
import { useToast } from '@/components/Toast';
import { FoodAgentProfile } from '@/dtos/food/account';
import { FoodResponse, FoodTableResponse } from '@/dtos/food/base';
import { FoodStore, FoodStoreSearchParams } from '@/dtos/food/store';
import { errorMessage, foodApi } from '@/lib/api';
import { boolFilter, pageCount, useTable, withIndex } from '@/lib/useTable';

type StoreAction = { type: 'hide' | 'show' | 'delete'; store: FoodStore };

const ACTION_TEXT: Record<StoreAction['type'], { title: string; confirm: string; message: (name: string) => string }> = {
  hide: {
    title: 'Ẩn cửa hàng',
    confirm: 'Ẩn cửa hàng',
    message: name =>
      `Cửa hàng "${name}" sẽ biến mất khỏi danh sách, khách vào bằng link cũng không xem hay đặt món được. Đại lý đăng nhập sẽ thấy trang "Cửa hàng đang tạm ẩn" và có thể gửi yêu cầu mở lại.`,
  },
  show: {
    title: 'Hiển thị lại cửa hàng',
    confirm: 'Hiển thị',
    message: name => `Cửa hàng "${name}" sẽ hiển thị lại cho khách và đại lý dùng được bình thường.`,
  },
  delete: {
    title: 'Xoá cửa hàng',
    confirm: 'Xoá cửa hàng',
    message: name =>
      `Cửa hàng "${name}" sẽ bị xoá khỏi hệ thống: khách không thể truy cập, đại lý sở hữu sẽ không còn cửa hàng. Thao tác này không thể hoàn tác trên trang quản trị.`,
  },
};

const emptyForm = { storeName: '', ownerAccountId: '', phoneNumber: '', address: '', description: '' };

export default function FoodStoresPage() {
  return (
    <Suspense>
      <FoodStoresContent />
    </Suspense>
  );
}

function FoodStoresContent() {
  const toast = useToast();
  const initialKeyword = useSearchParams().get('keyword') ?? '';
  const [pendingAction, setPendingAction] = useState<StoreAction | null>(null);
  const [acting, setActing] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [agents, setAgents] = useState<{ label: string; value: number }[]>([]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const table = useTable<FoodStore, FoodStoreSearchParams>(
    async q => {
      const res = await foodApi.post<FoodTableResponse<FoodStore>>('admin/stores/search', {
        page: q.page,
        pageSize: q.pageSize,
        searchParams: q.filter,
      });
      return { rows: withIndex(res.items ?? [], q.page, q.pageSize), totalPages: pageCount(res.totalRecords, q.pageSize), totalRecords: res.totalRecords };
    },
    { filter: initialKeyword ? { keyword: initialKeyword } : {} },
  );

  const columns: Column<FoodStore>[] = [
    { key: 'stt', label: 'STT', width: 80, align: 'center' },
    { key: 'thumbnailUrl', label: 'Ảnh', type: 'image', width: 100 },
    { key: 'storeName', label: 'Tên cửa hàng' },
    { key: 'phoneNumber', label: 'Số điện thoại' },
    { key: 'address', label: 'Địa chỉ' },
    {
      key: 'isActive',
      label: 'Hiển thị',
      type: 'badge',
      align: 'center',
      badge: { trueLabel: 'Đang hiển thị', falseLabel: 'Đang ẩn', falseClass: 'bg-amber-100 text-amber-700' },
    },
    {
      key: 'actions',
      label: 'Thao tác',
      width: 130,
      align: 'center',
      render: store => (
        <div className="flex items-center justify-center gap-1.5" onClick={e => e.stopPropagation()}>
          <button
            type="button"
            title={store.isActive ? 'Ẩn cửa hàng' : 'Hiển thị cửa hàng'}
            onClick={() => setPendingAction({ type: store.isActive ? 'hide' : 'show', store })}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border transition ${
              store.isActive ? 'border-amber-200 text-amber-600 hover:bg-amber-50' : 'border-green-200 text-green-600 hover:bg-green-50'
            }`}
          >
            {store.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <button
            type="button"
            title="Xoá cửa hàng"
            onClick={() => setPendingAction({ type: 'delete', store })}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const confirmAction = async () => {
    if (!pendingAction) return;

    const { type, store } = pendingAction;
    setActing(true);

    try {
      const res =
        type === 'delete'
          ? await foodApi.delete<FoodResponse<string>>(`admin/stores/${store.id}`)
          : await foodApi.put<FoodResponse<string>>(`admin/stores/${store.id}/visibility?isVisible=${type === 'show'}`);

      if (res.isSuccess === false) {
        toast.error(res.message || 'Thao tác thất bại');
        return;
      }

      toast.success(type === 'delete' ? 'Đã xoá cửa hàng' : type === 'hide' ? 'Đã ẩn cửa hàng' : 'Đã hiển thị cửa hàng');
      setPendingAction(null);
      table.reload();
    } catch (err) {
      toast.error(errorMessage(err, 'Thao tác thất bại'));
    } finally {
      setActing(false);
    }
  };

  const openCreate = async () => {
    setForm(emptyForm);
    setFile(null);
    setPreview(null);
    setCreateError(null);
    setShowCreate(true);
    try {
      const res = await foodApi.post<FoodTableResponse<FoodAgentProfile>>('admin/agents/search', { page: 1, pageSize: 100, searchParams: {} });
      setAgents(
        (res.items ?? [])
          .filter(a => a.account?.id)
          .map(a => ({ label: a.profile?.fullName || a.account!.username, value: a.account!.id })),
      );
    } catch (err) {
      console.error(err);
    }
  };

  const pickFile = (f: File | null) => {
    setFile(f);
    if (!f) return setPreview(null);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(f);
  };

  const submitCreate = async () => {
    if (!form.storeName.trim() || !form.ownerAccountId) return setCreateError('Vui lòng nhập tên cửa hàng và chọn đại lý sở hữu');

    setCreating(true);
    setCreateError(null);
    const data = new FormData();
    data.append('StoreName', form.storeName);
    data.append('OwnerAccountId', form.ownerAccountId);
    if (form.phoneNumber) data.append('PhoneNumber', form.phoneNumber);
    if (form.address) data.append('Address', form.address);
    if (form.description) data.append('Description', form.description);
    if (file) data.append('ThumbnailFile', file);

    try {
      const res = await foodApi.post<FoodResponse<string>>('admin/stores', data);
      if (res.isSuccess === false) return setCreateError(res.message || 'Tạo cửa hàng thất bại');
      setShowCreate(false);
      table.setPage(1);
      table.reload();
    } catch (err) {
      setCreateError(errorMessage(err, 'Tạo cửa hàng thất bại'));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-1">
      <PageHeader
        title="Danh sách cửa hàng"
        subtitle="Toàn bộ cửa hàng trên hệ thống FoodEmolite"
        actions={
          <button className={buttonPrimary} onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Tạo cửa hàng
          </button>
        }
      />

      <div className="mb-4">
        <FilterBar
          initialValues={{ keyword: initialKeyword }}
          fields={[
            { key: 'keyword', label: 'Tìm kiếm', type: 'text', placeholder: 'Tên cửa hàng...' },
            {
              key: 'isActive',
              label: 'Hiển thị',
              type: 'select',
              options: [
                { label: 'Đang hiển thị', value: 'true' },
                { label: 'Đang ẩn', value: 'false' },
              ],
            },
          ]}
          onChange={v => table.setFilter({ keyword: v.keyword, isActive: boolFilter(v.isActive) })}
        />
      </div>

      <DataTable columns={columns} {...table.tableProps} emptyText="Chưa có dữ liệu cửa hàng" onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />

      <Modal
        open={!!pendingAction}
        title={pendingAction ? ACTION_TEXT[pendingAction.type].title : ''}
        onClose={() => !acting && setPendingAction(null)}
      >
        {pendingAction && (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-gray-600">{ACTION_TEXT[pendingAction.type].message(pendingAction.store.storeName)}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button className={buttonSecondary} disabled={acting} onClick={() => setPendingAction(null)}>
                Hủy
              </button>
              <button
                disabled={acting}
                onClick={confirmAction}
                className={
                  pendingAction.type === 'delete'
                    ? 'inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60'
                    : buttonPrimary
                }
              >
                {acting ? 'Đang xử lý...' : ACTION_TEXT[pendingAction.type].confirm}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={showCreate} title="Tạo cửa hàng" subtitle="Tạo cửa hàng mới cho hệ thống FoodEmolite" onClose={() => !creating && setShowCreate(false)}>
        <div className="space-y-4">
          {createError && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{createError}</div>}

          <div className="flex items-center gap-3">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="h-20 w-20 rounded-lg object-cover" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50">
                <ImagePlus className="h-6 w-6 text-gray-400" />
              </div>
            )}
            <label className={`${buttonSecondary} cursor-pointer`}>
              Chọn ảnh
              <input type="file" accept="image/*" className="hidden" onChange={e => pickFile(e.target.files?.[0] ?? null)} />
            </label>
            {preview && (
              <button type="button" className="text-gray-400 hover:text-red-500" onClick={() => pickFile(null)}>
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Tên cửa hàng</span>
            <input className={inputClass} value={form.storeName} onChange={e => setForm({ ...form, storeName: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Đại lý sở hữu</span>
            <select className={inputClass} value={form.ownerAccountId} onChange={e => setForm({ ...form, ownerAccountId: e.target.value })}>
              <option value="">Chọn đại lý</option>
              {agents.map(a => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-gray-700">Số điện thoại</span>
              <input className={inputClass} value={form.phoneNumber} onChange={e => setForm({ ...form, phoneNumber: e.target.value })} />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-gray-700">Địa chỉ</span>
              <input className={inputClass} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Mô tả</span>
            <textarea
              rows={2}
              className={`${inputClass} h-auto py-2`}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button className={buttonSecondary} disabled={creating} onClick={() => setShowCreate(false)}>
              Hủy
            </button>
            <button className={buttonPrimary} disabled={creating} onClick={submitCreate}>
              {creating ? 'Đang tạo...' : 'Tạo cửa hàng'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
