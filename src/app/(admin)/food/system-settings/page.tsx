'use client';

import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageHeader, buttonPrimary, inputClass } from '@/components/PageHeader';
import { useToast } from '@/components/Toast';
import { FoodResponse } from '@/dtos/food/base';
import { SystemSettings } from '@/dtos/food/wallet';
import { errorMessage, foodApi } from '@/lib/api';

type Bank = { code: string; shortName: string; name: string };

const emptySettings: SystemSettings = {
  topupBankCode: '',
  topupBankName: '',
  topupAccountNumber: '',
  topupAccountName: '',
  refundToWalletByDefault: true,
  storeNegativeLimit: 500000,
};

export default function SystemSettingsPage() {
  const toast = useToast();
  const [form, setForm] = useState<SystemSettings>(emptySettings);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    foodApi
      .get<FoodResponse<SystemSettings>>('admin/system-settings')
      .then(res => res.data && setForm({ ...emptySettings, ...res.data }))
      .catch(err => toast.error(errorMessage(err, 'Không tải được cấu hình')))
      .finally(() => setLoading(false));

    fetch('https://api.vietqr.io/v2/banks')
      .then(r => r.json())
      .then(res => setBanks(res.data ?? []))
      .catch(() => setBanks([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const qrPreview =
    form.topupBankCode && form.topupAccountNumber
      ? `https://img.vietqr.io/image/${form.topupBankCode}-${form.topupAccountNumber}-compact2.png?amount=10000&addInfo=VIDEMO&accountName=${encodeURIComponent(form.topupAccountName ?? '')}`
      : '';

  const save = async () => {
    if (!form.topupBankCode || !form.topupAccountNumber?.trim() || !form.topupAccountName?.trim()) {
      toast.error('Vui lòng nhập đủ ngân hàng, số tài khoản và chủ tài khoản');
      return;
    }

    setSaving(true);
    try {
      const res = await foodApi.put<FoodResponse<string>>('admin/system-settings', form);
      if (res.isSuccess === false) {
        toast.error(res.message || 'Lưu cấu hình thất bại');
        return;
      }
      toast.success('Đã lưu cấu hình');
    } catch (err) {
      toast.error(errorMessage(err, 'Lưu cấu hình thất bại'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-1">
      <PageHeader
        title="Cấu hình hệ thống"
        subtitle="Tài khoản nhận tiền nạp ví và quy tắc hoàn tiền của FoodEmolite"
        actions={
          <button className={buttonPrimary} disabled={saving || loading} onClick={save}>
            <Save className="h-4 w-4" />
            {saving ? 'Đang lưu...' : 'Lưu cấu hình'}
          </button>
        }
      />

      {loading ? (
        <p className="py-10 text-center text-sm text-gray-400">Đang tải cấu hình...</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 lg:col-span-2">
            <div>
              <h2 className="text-base font-semibold text-gray-800">Tài khoản nhận nạp ví</h2>
              <p className="mt-0.5 text-sm text-gray-500">Khách chuyển khoản vào tài khoản này khi nạp ví; admin đối soát rồi duyệt ở trang Duyệt nạp ví.</p>
            </div>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-gray-700">Ngân hàng</span>
              <select
                className={inputClass}
                value={form.topupBankCode ?? ''}
                onChange={e => {
                  const bank = banks.find(b => b.code === e.target.value);
                  setForm({ ...form, topupBankCode: e.target.value, topupBankName: bank ? bank.shortName : '' });
                }}
              >
                <option value="">Chọn ngân hàng</option>
                {form.topupBankCode && !banks.some(b => b.code === form.topupBankCode) && (
                  <option value={form.topupBankCode}>{form.topupBankName || form.topupBankCode}</option>
                )}
                {banks.map(b => (
                  <option key={b.code} value={b.code}>
                    {b.shortName} — {b.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-gray-700">Số tài khoản</span>
                <input
                  className={inputClass}
                  value={form.topupAccountNumber ?? ''}
                  onChange={e => setForm({ ...form, topupAccountNumber: e.target.value.replace(/\s/g, '') })}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-gray-700">Chủ tài khoản</span>
                <input
                  className={`${inputClass} uppercase`}
                  value={form.topupAccountName ?? ''}
                  onChange={e => setForm({ ...form, topupAccountName: e.target.value.toUpperCase() })}
                />
              </label>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-base font-semibold text-gray-800">Hoàn tiền khi huỷ đơn đã thanh toán</h2>
              <label className="mt-3 flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 cursor-pointer accent-blue-600"
                  checked={form.refundToWalletByDefault}
                  onChange={e => setForm({ ...form, refundToWalletByDefault: e.target.checked })}
                />
                <span>
                  <span className="block text-sm font-medium text-gray-800">Mặc định hoàn tiền vào ví khách</span>
                  <span className="block text-sm text-gray-500">
                    Khi đại lý huỷ đơn đã thanh toán, lựa chọn “Hoàn vào ví cá nhân của khách” được chọn sẵn. Đại lý vẫn có thể đổi sang tự hoàn.
                  </span>
                </span>
              </label>

              <label className="mt-4 block">
                <span className="mb-1 block text-sm font-medium text-gray-700">Hạn mức âm của cửa hàng (đ)</span>
                <input
                  className={inputClass}
                  inputMode="numeric"
                  value={form.storeNegativeLimit.toLocaleString('vi-VN')}
                  onChange={e => setForm({ ...form, storeNegativeLimit: Number(e.target.value.replace(/\D/g, '')) })}
                />
                <span className="mt-1 block text-sm text-gray-500">
                  Số dư cửa hàng được âm tối đa bao nhiêu khi hoàn tiền vào ví khách. Vượt mức này đại lý phải tự trả khách (ghi nợ) hoặc nộp tiền cho hệ thống trước.
                </span>
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 text-center">
            <h2 className="text-base font-semibold text-gray-800">Xem trước mã QR</h2>
            {qrPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrPreview} alt="QR xem trước" className="mx-auto mt-4 w-full max-w-60 rounded-lg border border-gray-100" />
            ) : (
              <div className="mx-auto mt-4 flex aspect-square w-full max-w-60 items-center justify-center rounded-lg border border-dashed border-gray-300 text-sm text-gray-400">
                Chọn ngân hàng và nhập số tài khoản
              </div>
            )}
            <p className="mt-3 text-sm text-gray-500">Mẫu 10.000đ, nội dung VIDEMO</p>
          </div>
        </div>
      )}
    </div>
  );
}
