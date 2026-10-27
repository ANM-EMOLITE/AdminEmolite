'use client';

import { Camera, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Card, PageHeader, buttonPrimary, inputClass } from '@/components/PageHeader';
import { useToast } from '@/components/Toast';
import { MusicResponse } from '@/dtos/music/base';
import { BankUser, BankUserRequest, UserProfile } from '@/dtos/music/profile';
import { Bank, VietQrBanksResponse } from '@/dtos/vietqr/bank';
import { errorMessage, musicApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';

const emptyBank: BankUserRequest = { bankCode: '', bankName: '', accountNo: '', accountName: '', vietQrUrl: '', qrImageUrl: '' };

function compressImage(file: File): Promise<File> {
  return new Promise(resolve => {
    const image = new Image();
    const reader = new FileReader();
    reader.onload = e => (image.src = e.target?.result as string);
    image.onload = () => {
      const maxWidth = 1000;
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(image.width, maxWidth);
      canvas.height = image.width > maxWidth ? image.height * (maxWidth / image.width) : image.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(file);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(blob => resolve(blob ? new File([blob], file.name, { type: 'image/jpeg', lastModified: Date.now() }) : file), 'image/jpeg', 0.7);
    };
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage() {
  const toast = useToast();
  const { user, reload } = useAuth();
  const [form, setForm] = useState({ fullName: '', phone: '', dateOfBirth: '', gender: '', bio: '' });
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [bank, setBank] = useState<BankUserRequest>(emptyBank);
  const [bankId, setBankId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    musicApi
      .get<MusicResponse<UserProfile>>('admin/profile')
      .then(r => {
        const p = r.data;
        if (!p) return;
        setPreview(p.uri ?? null);
        setForm({
          fullName: p.fullName ?? '',
          phone: p.phone ?? '',
          dateOfBirth: p.dateOfBirth ? p.dateOfBirth.split('T')[0] : '',
          gender: p.gender ?? '',
          bio: p.bio ?? '',
        });
      })
      .catch(console.error);
    fetch('https://api.vietqr.io/v2/banks')
      .then(r => r.json() as Promise<VietQrBanksResponse>)
      .then(r => setBanks(r.data ?? []))
      .catch(() => toast.error('Không tải được danh sách ngân hàng'));
    musicApi
      .get<MusicResponse<BankUser>>('admin/bank-user')
      .then(r => {
        if (!r.data) return;
        setBankId(r.data.id);
        const { id: _id, ...rest } = r.data;
        setBank({ ...emptyBank, ...rest });
      })
      .catch(console.error);
  }, []);

  const qrUrl =
    bank.bankCode && bank.accountNo
      ? `https://img.vietqr.io/image/${bank.bankCode}-${bank.accountNo}-compact2.png?accountName=${encodeURIComponent(bank.accountName || '')}`
      : '';

  const pickImage = async (f?: File) => {
    if (!f) return;
    const compressed = await compressImage(f);
    setFile(compressed);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(compressed);
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      if (file) data.append('uri', file);
      await musicApi.put('admin/profile', data);

      if (bank.bankCode && bank.accountNo && bank.accountName) {
        const payload = { ...bank, vietQrUrl: qrUrl, qrImageUrl: qrUrl };
        if (bankId) await musicApi.put(`admin/bank-user/${bankId}`, payload);
        else {
          const res = await musicApi.post<MusicResponse<BankUser>>('admin/bank-user', payload);
          if (res.data) setBankId(res.data.id);
        }
        setBank(payload);
      }

      await reload();
      toast.success('Đã lưu thông tin');
    } catch (err) {
      toast.error(errorMessage(err, 'Lưu thông tin thất bại'));
    } finally {
      setSaving(false);
    }
  };

  const label = 'mb-1 block text-sm font-medium text-gray-700';

  return (
    <div className="p-1">
      <PageHeader
        title="Thông tin cá nhân"
        subtitle="Cập nhật hồ sơ và tài khoản nhận tiền"
        actions={
          <button className={buttonPrimary} disabled={saving} onClick={saveAll}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Lưu thay đổi
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card title="Hồ sơ">
            <div className="mb-6 flex items-center gap-4">
              <label className="group relative cursor-pointer">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="" className="h-24 w-24 rounded-full object-cover" />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-600 text-3xl font-semibold text-white">
                    {(form.fullName || user?.username || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition group-hover:opacity-100">
                  <Camera className="h-6 w-6 text-white" />
                </span>
                <input type="file" accept="image/*" className="hidden" onChange={e => pickImage(e.target.files?.[0])} />
              </label>
              <div>
                <p className="text-lg font-semibold text-gray-900">{form.fullName || user?.username}</p>
                <p className="text-sm text-gray-500">{user?.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block">
                <span className={label}>Họ tên</span>
                <input className={inputClass} value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
              </label>
              <label className="block">
                <span className={label}>Số điện thoại</span>
                <input className={inputClass} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </label>
              <label className="block">
                <span className={label}>Ngày sinh</span>
                <input type="date" className={inputClass} value={form.dateOfBirth} onChange={e => setForm({ ...form, dateOfBirth: e.target.value })} />
              </label>
              <label className="block">
                <span className={label}>Giới tính</span>
                <select className={inputClass} value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                  <option value="">Chọn giới tính</option>
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                  <option value="other">Khác</option>
                </select>
              </label>
              <label className="block md:col-span-2">
                <span className={label}>Giới thiệu</span>
                <textarea rows={3} className={`${inputClass} h-auto py-2`} value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} />
              </label>
            </div>
          </Card>
        </div>

        <Card title="Tài khoản ngân hàng">
          <div className="space-y-4">
            <label className="block">
              <span className={label}>Ngân hàng</span>
              <select
                className={inputClass}
                value={bank.bankCode}
                onChange={e => {
                  const b = banks.find(x => x.bin === e.target.value);
                  setBank({ ...bank, bankCode: b?.bin ?? '', bankName: b ? b.shortName || b.name : '' });
                }}
              >
                <option value="">Chọn ngân hàng</option>
                {banks.map(b => (
                  <option key={b.bin} value={b.bin}>
                    {b.shortName || b.name} - {b.bin}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={label}>Số tài khoản</span>
              <input className={inputClass} value={bank.accountNo} onChange={e => setBank({ ...bank, accountNo: e.target.value })} />
            </label>
            <label className="block">
              <span className={label}>Tên chủ tài khoản</span>
              <input className={inputClass} value={bank.accountName} onChange={e => setBank({ ...bank, accountName: e.target.value.toUpperCase() })} />
            </label>
            {qrUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrUrl} alt="VietQR" className="mx-auto w-56 rounded-lg border border-gray-100" />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
