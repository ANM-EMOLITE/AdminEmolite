'use client';

import { Check, X } from 'lucide-react';
import { Suspense, useState } from 'react';
import { Column, DataTable } from '@/components/DataTable';
import { Modal } from '@/components/DetailPanel';
import { FilterBar } from '@/components/FilterBar';
import { PageHeader, buttonPrimary, buttonSecondary, inputClass } from '@/components/PageHeader';
import { useToast } from '@/components/Toast';
import { FoodResponse, FoodTableResponse } from '@/dtos/food/base';
import { TOPUP_STATUS, WalletTopup, WalletTopupSearchParams, WalletTopupStatus } from '@/dtos/food/wallet';
import { errorMessage, foodApi } from '@/lib/api';
import { pageCount, useTable, withIndex } from '@/lib/useTable';

type TopupAction = { type: 'approve' | 'reject'; topup: WalletTopup };

const money = (value: number) => `${new Intl.NumberFormat('vi-VN').format(value)}đ`;

export default function WalletTopupsPage() {
  return (
    <Suspense>
      <WalletTopupsContent />
    </Suspense>
  );
}

function WalletTopupsContent() {
  const toast = useToast();
  const [pendingAction, setPendingAction] = useState<TopupAction | null>(null);
  const [note, setNote] = useState('');
  const [acting, setActing] = useState(false);

  const table = useTable<WalletTopup, WalletTopupSearchParams>(
    async q => {
      const res = await foodApi.post<FoodTableResponse<WalletTopup>>('admin/wallet-topups/search', {
        page: q.page,
        pageSize: q.pageSize,
        searchParams: q.filter,
      });
      return { rows: withIndex(res.items ?? [], q.page, q.pageSize), totalPages: pageCount(res.totalRecords, q.pageSize), totalRecords: res.totalRecords };
    },
    { filter: { status: 'PENDING' } },
  );

  const columns: Column<WalletTopup>[] = [
    { key: 'stt', label: 'STT', width: 70, align: 'center' },
    { key: 'code', label: 'Mã nạp (nội dung CK)', render: t => <span className="font-semibold text-gray-800">{t.code}</span> },
    {
      key: 'customerName',
      label: 'Khách hàng',
      render: t => (
        <div className="min-w-0">
          <p className="truncate text-gray-800">{t.customerName || 'Khách vãng lai'}</p>
          <p className="truncate text-xs text-gray-400">{t.isGuest ? 'Chưa đăng nhập' : t.email}</p>
        </div>
      ),
    },
    { key: 'amount', label: 'Số tiền', align: 'right', render: t => <span className="font-semibold text-gray-800">{money(t.amount)}</span> },
    { key: 'balance', label: 'Số dư ví hiện tại', align: 'right', render: t => money(t.balance) },
    { key: 'createdAt', label: 'Thời gian tạo', type: 'date' },
    {
      key: 'status',
      label: 'Trạng thái',
      align: 'center',
      render: t => (
        <div className="flex flex-col items-center gap-0.5">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${TOPUP_STATUS[t.status].className}`}>{TOPUP_STATUS[t.status].label}</span>
          {t.status === 'REJECTED' && t.processedNote && <span className="max-w-40 truncate text-xs text-gray-400">{t.processedNote}</span>}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Thao tác',
      width: 120,
      align: 'center',
      render: t =>
        t.status === 'PENDING' ? (
          <div className="flex items-center justify-center gap-1.5" onClick={e => e.stopPropagation()}>
            <button
              type="button"
              title="Duyệt và cộng ví"
              onClick={() => setPendingAction({ type: 'approve', topup: t })}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-green-200 text-green-600 transition hover:bg-green-50"
            >
              <Check className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Từ chối"
              onClick={() => {
                setNote('');
                setPendingAction({ type: 'reject', topup: t });
              }}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <span className="text-gray-300">—</span>
        ),
    },
  ];

  const confirmAction = async () => {
    if (!pendingAction) return;

    const { type, topup } = pendingAction;
    setActing(true);

    try {
      const res =
        type === 'approve'
          ? await foodApi.put<FoodResponse<string>>(`admin/wallet-topups/${topup.id}/approve`)
          : await foodApi.put<FoodResponse<string>>(`admin/wallet-topups/${topup.id}/reject`, { note });

      if (res.isSuccess === false) {
        toast.error(res.message || 'Thao tác thất bại');
        return;
      }

      toast.success(type === 'approve' ? `Đã cộng ${money(topup.amount)} vào ví khách` : 'Đã từ chối yêu cầu nạp');
      setPendingAction(null);
      table.reload();
    } catch (err) {
      toast.error(errorMessage(err, 'Thao tác thất bại'));
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="p-1">
      <PageHeader title="Duyệt nạp ví" subtitle="Đối soát tiền khách chuyển vào tài khoản hệ thống rồi duyệt để cộng ví" />

      <div className="mb-4">
        <FilterBar
          initialValues={{ status: 'PENDING' }}
          fields={[
            { key: 'keyword', label: 'Tìm kiếm', type: 'text', placeholder: 'Mã nạp, tên, email...' },
            {
              key: 'status',
              label: 'Trạng thái',
              type: 'select',
              options: (Object.keys(TOPUP_STATUS) as WalletTopupStatus[]).map(s => ({ label: TOPUP_STATUS[s].label, value: s })),
            },
          ]}
          onChange={v => table.setFilter({ keyword: v.keyword, status: (v.status || undefined) as WalletTopupStatus | undefined })}
        />
      </div>

      <DataTable columns={columns} {...table.tableProps} emptyText="Không có yêu cầu nạp nào" onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />

      <Modal
        open={!!pendingAction}
        title={pendingAction?.type === 'approve' ? 'Duyệt nạp ví' : 'Từ chối nạp ví'}
        onClose={() => !acting && setPendingAction(null)}
      >
        {pendingAction && (
          <div className="space-y-4">
            {pendingAction.type === 'approve' ? (
              <p className="text-sm leading-6 text-gray-600">
                Xác nhận đã nhận <b>{money(pendingAction.topup.amount)}</b> với nội dung <b>{pendingAction.topup.code}</b>? Số tiền sẽ được cộng ngay
                vào ví của {pendingAction.topup.customerName || 'khách'} và không thể hoàn tác.
              </p>
            ) : (
              <>
                <p className="text-sm leading-6 text-gray-600">
                  Từ chối yêu cầu <b>{pendingAction.topup.code}</b> ({money(pendingAction.topup.amount)}). Khách sẽ thấy lý do bên dưới.
                </p>
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">Lý do</span>
                  <input className={inputClass} value={note} placeholder="VD: Không tìm thấy giao dịch" onChange={e => setNote(e.target.value)} />
                </label>
              </>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button className={buttonSecondary} disabled={acting} onClick={() => setPendingAction(null)}>
                Hủy
              </button>
              <button
                disabled={acting}
                onClick={confirmAction}
                className={
                  pendingAction.type === 'reject'
                    ? 'inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60'
                    : buttonPrimary
                }
              >
                {acting ? 'Đang xử lý...' : pendingAction.type === 'approve' ? 'Duyệt và cộng ví' : 'Từ chối'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
