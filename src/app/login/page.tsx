'use client';

import { AlertCircle, BarChart3, Eye, EyeOff, Loader2, Lock, Music, ShieldCheck, User, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { errorMessage } from '@/lib/api';
import { isAdmin, useAuth } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading, login } = useAuth();
  const [form, setForm] = useState({ userName: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && isAdmin(user)) router.replace('/dashboard');
  }, [authLoading, user, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.userName.trim() || !form.password.trim()) return setError('Vui lòng nhập đầy đủ thông tin');

    setLoading(true);
    try {
      await login(form.userName, form.password);
      router.replace('/dashboard');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const field =
    'w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';

  return (
    <div className="flex min-h-screen w-full bg-gray-50">
      <div className="relative hidden w-1/2 overflow-hidden bg-linear-to-br from-violet-600 via-indigo-600 to-blue-600 text-white lg:flex">
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 -bottom-40 h-112 w-md rounded-full bg-fuchsia-400/20 blur-3xl" />
        <div className="relative z-10 flex w-full flex-col justify-between p-12">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logoMusic.png" alt="Emolite" className="h-11 w-11 rounded-xl object-cover shadow-lg ring-2 ring-white/30" />
            <span className="text-xl font-bold tracking-tight">Emolite Admin</span>
          </div>
          <div className="max-w-md">
            <h2 className="mb-4 text-4xl leading-tight font-bold">
              Trung tâm quản trị
              <br />
              Emolite
            </h2>
            <p className="text-base leading-relaxed text-white/75">
              Quản lý người dùng, nghệ sĩ, bài hát, album, cửa hàng và theo dõi doanh thu của Music lẫn Food tại một nơi.
            </p>
            <div className="mt-10 grid grid-cols-3 gap-4">
              {[
                { icon: Users, label: 'Người dùng' },
                { icon: Music, label: 'Âm nhạc' },
                { icon: BarChart3, label: 'Báo cáo' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                  <Icon className="mb-2 h-6 w-6 text-white/90" />
                  <p className="text-sm font-medium">{label}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="text-sm text-white/50">© Emolite · Khu vực dành riêng cho quản trị viên</p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Quản trị viên
          </div>
          <h1 className="mb-2 text-3xl font-bold text-gray-900">Đăng nhập quản trị</h1>
          <p className="mb-8 text-gray-500">Vui lòng đăng nhập bằng tài khoản quản trị để tiếp tục.</p>

          {error && (
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={submit}>
            <div>
              <label htmlFor="userName" className="mb-1.5 block text-sm font-medium text-gray-700">
                Tên đăng nhập
              </label>
              <div className="relative">
                <User className="absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="userName"
                  autoComplete="username"
                  value={form.userName}
                  onChange={e => {
                    setForm({ ...form, userName: e.target.value });
                    setError('');
                  }}
                  placeholder="Nhập tên đăng nhập"
                  className={`${field} pr-4`}
                />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gray-700">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={e => {
                    setForm({ ...form, password: e.target.value });
                    setError('');
                  }}
                  placeholder="Nhập mật khẩu"
                  className={`${field} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-gray-400 transition hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-blue-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Đang đăng nhập...
                </>
              ) : (
                'Đăng nhập'
              )}
            </button>
          </form>
          <p className="mt-8 text-center text-xs text-gray-400">Mọi truy cập vào khu vực quản trị đều được ghi lại.</p>
        </div>
      </div>
    </div>
  );
}
