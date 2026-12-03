'use client';

import { Banknote, HandCoins, History } from 'lucide-react';
import { Suspense, useState } from 'react';
import { Column, DataTable } from '@/components/DataTable';
import { Modal } from '@/components/DetailPanel';
import { FilterBar } from '@/components/FilterBar';
import { PageHeader, buttonPrimary, buttonSecondary, inputClass } from '@/components/PageHeader';
import { useToast } from '@/components/Toast';
import { FoodResponse, FoodTableResponse } from '@/dtos/food/base';
import { STORE_BALANCE_TRANSACTION_TEXT, StoreBalance, StoreBalanceSearchParams, StoreBalanceTransaction, SystemSettings } from '@/dtos/food/wallet';
import { errorMessage, foodApi } from '@/lib/api';
import { pageCount, useTable, withIndex } from '@/lib/useTable';

const money = (value: number) => `${new Intl.NumberFormat('vi-VN').format(value)}đ`;
const dateTime = (value: string) => new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

export default function StoreSettlementsPage() {
  return (
    <Suspense>
      <StoreSettlementsContent />
    </Suspense>
  );
}

function StoreSettlementsContent() {
  const toast = useToast();
  const [settling, setSettling] = useState<StoreBalance | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [acting, setActing] = useState(false);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [historyStore, setHistoryStore] = useState<StoreBalance | null>(null);
  const [history, setHistory] = useState<StoreBalanceTransaction[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const table = useTable<StoreBalance, StoreBalanceSearchParams>(
    async q => {
      const res = await foodApi.post<FoodTableResponse<StoreBalance>>('admin/store-balances/search', {
        page: q.page,
        pageSize: q.pageSize,
        searchParams: q.filter,
      });
      return { rows: withIndex(res.items ?? [], q.page, q.pageSize), totalPages: pageCount(res.totalRecords, q.pageSize), totalRecords: res.totalRecords };
    },
    { filter: {} },
  );

  const openSettle = async (store: StoreBalance) => {
    setAmount(String(Math.abs(store.balance)));
    setNote('');
    setSettling(store);

    if (store.balance < 0) {
      setSettings(null);
      try {
        const res = await foodApi.get<FoodResponse<SystemSettings>>('admin/system-settings');
        setSettings(res.data ?? null);
      } catch (err) {
        toast.error(errorMessage(err, 'Không tải được tài khoản hệ thống'));
      }
    }
  };

  const openHistory = async (store: StoreBalance) => {
    setHistoryStore(store);
    setHistory([]);
    setHistoryLoading(true);
    try {
      const res = await foodApi.post<FoodTableResponse<StoreBalanceTransaction>>('admin/store-balances/transactions/search', {
        page: 1,
        pageSize: 50,
        searchParams: { storeRefCode: store.storeRefCode },
      });
      setHistory(res.items ?? []);
    } catch (err) {
      toast.error(errorMessage(err, 'Không tải được lịch sử'));
    } finally {
      setHistoryLoading(false);
    }
  };

  const columns: Column<StoreBalance>[] = [
    { key: 'stt', label: 'STT', width: 70, align: 'center' },
    {
      key: 'storeName',
      label: 'Cửa hàng',
      render: s => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-gray-800">{s.storeName}</p>
          <p className="truncate text-xs text-gray-400">{s.ownerName || '—'}</p>
        </div>
      ),
    },
    {
      key: 'bank',
      label: 'Tài khoản nhận',
      render: s =>
        s.accountNumber ? (
          <div className="min-w-0">
            <p className="truncate text-gray-800">
              {s.accountNumber} · {s.bankCode || s.bankName}
            </p>
            <p className="truncate text-xs text-gray-400">{s.accountHolderName}</p>
          </div>
        ) : (
          <span className="text-xs text-red-500">Chưa cấu hình ngân hàng</span>
        ),
    },
    {
      key: 'balance',
      label: 'Số dư',
      align: 'right',
      render: s => (
        <div>
          <p className={`font-semibold ${s.balance < 0 ? 'text-red-600' : 'text-gray-800'}`}>{money(Math.abs(s.balance))}</p>
          <p className="text-xs text-gray-400">{s.balance < 0 ? 'Đại lý đang nợ hệ thống' : s.balance > 0 ? 'Hệ thống đang nợ đại lý' : 'Không còn nợ'}</p>
        </div>
      ),
    },
    { key: 'lastSettledAt', label: 'Quyết toán gần nhất', render: s => (s.lastSettledAt ? dateTime(s.lastSettledAt) : '—') },
    {
      key: 'actions',
      label: 'Thao tác',
      width: 120,
      align: 'center',
      render: s => (
        <div className="flex items-center justify-center gap-1.5" onClick={e => e.stopPropagation()}>
          <button
            type="button"
            title={s.balance < 0 ? 'Thu tiền từ đại lý' : 'Quyết toán'}
            disabled={s.balance === 0}
            onClick={() => openSettle(s)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-green-200 text-green-600 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {s.balance < 0 ? <Banknote className="h-4 w-4" /> : <HandCoins className="h-4 w-4" />}
          </button>
          <button
            type="button"
            title="Lịch sử số dư"
            onClick={() => openHistory(s)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-gray-200 text-gray-600 transition hover:bg-gray-50"
          >
            <History className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const collecting = (settling?.balance ?? 0) < 0;
  const maxAmount = Math.abs(settling?.balance ?? 0);
  const bank = collecting
    ? { code: settings?.topupBankCode, name: settings?.topupBankName, number: settings?.topupAccountNumber, holder: settings?.topupAccountName }
    : { code: settling?.bankCode, name: settling?.bankName, number: settling?.accountNumber, holder: settling?.accountHolderName };
  const amountValue = Number(amount.replace(/\D/g, '')) || 0;

  const confirmSettle = async () => {
    if (!settling) return;
    if (amountValue <= 0 || amountValue > maxAmount) {
      toast.error('Số tiền phải lớn hơn 0 và không vượt quá số tiền đang nợ');
      return;
    }

    setActing(true);
    try {
      const res = await foodApi.post<FoodResponse<string>>(`admin/store-balances/${encodeURIComponent(settling.storeRefCode)}/${collecting ? 'collect' : 'settle'}`, {
        amount: amountValue,
        note: note.trim() || null,
      });

      if (res.isSuccess === false) {
        toast.error(res.message || 'Thao tác thất bại');
        return;
      }

      toast.success(collecting ? `Đã thu ${money(amountValue)} từ ${settling.storeName}` : `Đã ghi nhận quyết toán ${money(amountValue)} cho ${settling.storeName}`);
      setSettling(null);
      table.reload();
    } catch (err) {
      toast.error(errorMessage(err, 'Thao tác thất bại'));
    } finally {
      setActing(false);
    }
  };

  const qrUrl =
    bank.code && bank.number && amountValue > 0
      ? `https://img.vietqr.io/image/${bank.code}-${bank.number}-compact2.png?amount=${amountValue}&addInfo=${encodeURIComponent(
          collecting ? 'NOP TIEN FOODEMOLITE' : 'QUYET TOAN FOODEMOLITE',
        )}&accountName=${encodeURIComponent(bank.holder ?? '')}`
      : null;

  return (
    <div className="p-1">
      <PageHeader title="Quyết toán đại lý" subtitle="Chuyển tiền khách trả bằng ví cho đại lý, hoặc thu lại khi đại lý đang nợ hệ thống" />

      <div className="mb-4">
        <FilterBar
          fields={[
            { key: 'keyword', label: 'Tìm kiếm', type: 'text', placeholder: 'Tên cửa hàng, chủ cửa hàng...' },
            {
              key: 'onlyPositive',
              label: 'Số dư',
              type: 'select',
              options: [
                { label: 'Cần quyết toán', value: 'true' },
                { label: 'Cần thu tiền', value: 'false' },
              ],
            },
          ]}
          onChange={v => table.setFilter({ keyword: v.keyword, onlyPositive: v.onlyPositive ? v.onlyPositive === 'true' : undefined })}
        />
      </div>

      <DataTable columns={columns} {...table.tableProps} emptyText="Không có cửa hàng nào" onPageChange={table.setPage} onPageSizeChange={table.setPageSize} />

      <Modal open={!!settling} title={collecting ? 'Thu tiền từ đại lý' : 'Quyết toán cho đại lý'} subtitle={settling?.storeName} onClose={() => !acting && setSettling(null)}>
        {settling && (
          <div className="space-y-4">
            {collecting ? (
              <p className="text-sm leading-6 text-gray-600">
                Cửa hàng đang nợ hệ thống <b>{money(maxAmount)}</b>. Khi đã nhận được tiền, bấm <b>Đã thu tiền</b> để giảm nợ.
              </p>
            ) : (
              <p className="text-sm leading-6 text-gray-600">
                Hệ thống đang nợ cửa hàng <b>{money(settling.balance)}</b>. Chuyển khoản cho đại lý trước, sau đó bấm <b>Đã quyết toán</b> để trừ số dư.
              </p>
            )}

            {bank.number ? (
              <div className="flex gap-4 rounded-xl border border-gray-100 bg-gray-50 p-3">
                {qrUrl && <img src={qrUrl} alt="QR chuyển khoản" className="h-36 w-36 shrink-0 rounded-lg bg-white object-contain" />}
                <div className="space-y-1 text-sm text-gray-700">
                  <p>
                    <span className="text-gray-400">Ngân hàng:</span> {bank.name}
                  </p>
                  <p>
                    <span className="text-gray-400">Số tài khoản:</span> <b>{bank.number}</b>
                  </p>
                  <p>
                    <span className="text-gray-400">Chủ tài khoản:</span> {bank.holder}
                  </p>
                </div>
              </div>
            ) : (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{collecting ? 'Chưa có tài khoản hệ thống, cấu hình ở trang Cấu Hình Hệ Thống.' : 'Đại lý chưa cấu hình tài khoản ngân hàng.'}</p>
            )}

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-gray-700">{collecting ? 'Số tiền thu' : 'Số tiền quyết toán'}</span>
              <input
                className={inputClass}
                inputMode="numeric"
                value={amountValue ? new Intl.NumberFormat('vi-VN').format(amountValue) : ''}
                onChange={e => setAmount(e.target.value)}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-gray-700">Ghi chú</span>
              <input className={inputClass} value={note} placeholder="VD: Mã giao dịch ngân hàng" onChange={e => setNote(e.target.value)} />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button className={buttonSecondary} disabled={acting} onClick={() => setSettling(null)}>
                Hủy
              </button>
              <button className={buttonPrimary} disabled={acting} onClick={confirmSettle}>
                {acting ? 'Đang xử lý...' : collecting ? 'Đã thu tiền' : 'Đã quyết toán'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!historyStore} title="Lịch sử số dư" subtitle={historyStore?.storeName} width="max-w-2xl" onClose={() => setHistoryStore(null)}>
        {historyLoading ? (
          <p className="py-6 text-center text-sm text-gray-400">Đang tải...</p>
        ) : history.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-400">Chưa có giao dịch</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs text-gray-400">
                <th className="py-2 font-medium">Thời gian</th>
                <th className="py-2 font-medium">Loại</th>
                <th className="py-2 font-medium">Đơn</th>
                <th className="py-2 text-right font-medium">Số tiền</th>
                <th className="py-2 text-right font-medium">Số dư sau</th>
              </tr>
            </thead>
            <tbody>
              {history.map(t => (
                <tr key={t.id} className="border-b border-gray-50" title={t.note ?? ''}>
                  <td className="py-2 text-gray-500">{dateTime(t.createdAt)}</td>
                  <td className="py-2 text-gray-700">{STORE_BALANCE_TRANSACTION_TEXT[t.type]}</td>
                  <td className="py-2 text-gray-500">{t.orderCode || '—'}</td>
                  <td className={`py-2 text-right font-medium ${t.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {t.amount > 0 ? '+' : ''}
                    {money(t.amount)}
                  </td>
                  <td className="py-2 text-right text-gray-700">{money(t.balanceAfter)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Modal>
    </div>
  );
}
