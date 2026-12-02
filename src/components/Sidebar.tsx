'use client';

import {
  Activity,
  BarChart3,
  ChartColumn,
  Disc3,
  HandCoins,
  LayoutGrid,
  LogOut,
  Music,
  PenLine,
  Settings,
  ShieldAlert,
  Store,
  Tag,
  User,
  UserCheck,
  UserPlus,
  Users,
  UserStar,
  Utensils,
  Wallet,
  FileText,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export const MENU = [
  {
    title: 'Hệ thống',
    items: [
      { label: 'Tổng Quan', url: '/dashboard', icon: LayoutGrid },
      { label: 'Thông Tin Cá Nhân', url: '/profile', icon: User },
      { label: 'Cấu Hình Hệ Thống', url: '/food/system-settings', icon: Settings },
    ],
  },
  {
    title: 'Quản Lý Khách Hàng',
    items: [
      { label: 'Danh Sách Người Dùng', url: '/users', icon: Users },
      { label: 'Danh Sách Nghệ Sĩ', url: '/artists', icon: UserStar },
      { label: 'Danh Sách Đại Lý', url: '/food/agents', icon: UserCheck },
      { label: 'Danh Sách Cửa Hàng', url: '/food/stores', icon: Store },
      { label: 'Danh Sách Khách Hàng', url: '/food/customers', icon: UserPlus },
      { label: 'Duyệt Nạp Ví', url: '/food/wallet-topups', icon: Wallet },
      { label: 'Quyết Toán Đại Lý', url: '/food/store-settlements', icon: HandCoins },
    ],
  },
  {
    title: 'Sản Phẩm & Dịch Vụ',
    items: [
      { label: 'Danh Sách Món Ăn', url: '/food/dishes', icon: Utensils },
      { label: 'Danh Sách Danh Mục', url: '/food/categories', icon: Tag },
      { label: 'Danh Sách Bài Hát', url: '/songs', icon: Music },
      { label: 'Danh Sách Album', url: '/albums', icon: Disc3 },
      { label: 'Sáng Tác', url: '/add-music', icon: PenLine },
      { label: 'Publish Lyrics', url: '/publish-lyrics', icon: FileText },
    ],
  },
  {
    title: 'Thống kê & Báo cáo',
    items: [
      { label: 'Báo Cáo Doanh Thu', url: '/reports/revenue', icon: BarChart3 },
      { label: 'Thống Kê', url: '/reports/statistics', icon: ChartColumn },
      { label: 'Tần Suất', url: '/reports/frequency', icon: Activity },
    ],
  },
  {
    title: 'Quyền Riêng Tư',
    items: [{ label: 'Lịch Sử Hoạt Động', url: '/privacy/activity-log', icon: ShieldAlert }],
  },
];

export function pageTitle(pathname: string) {
  for (const section of MENU) {
    const item = section.items.find(i => pathname.startsWith(i.url));
    if (item) return item.label;
  }
  return '';
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const displayName = user?.profile?.fullName || user?.username || '';

  return (
    <nav className="flex h-screen w-60 shrink-0 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-16 items-center border-b border-gray-100 px-3">
        <Link href="/dashboard" className="group flex w-full items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-violet-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logoMusic.png" alt="Emolite" className="h-10 w-10 shrink-0 rounded-xl object-cover shadow-sm ring-1 ring-black/5" />
          <p className="bg-linear-to-r from-violet-600 to-blue-600 bg-clip-text text-lg leading-none font-bold tracking-tight whitespace-nowrap text-transparent">
            Emolite Admin
          </p>
        </Link>
      </div>

      <div className="admin-scroll flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4">
        {MENU.map(section => (
          <div key={section.title}>
            <p className="mb-2 px-2 text-[12px] font-semibold tracking-widest text-gray-400 uppercase">{section.title}</p>
            <ul className="space-y-0.5">
              {section.items.map(item => {
                const active = pathname.startsWith(item.url);
                const Icon = item.icon;
                return (
                  <li key={item.url}>
                    <Link
                      href={item.url}
                      className={`flex items-center gap-3 px-2 py-2 text-sm transition-colors hover:bg-blue-50 ${
                        active ? '-ml-3 border-l-4 border-blue-600 bg-blue-50 pl-4 font-semibold text-anm-main' : 'text-gray-500'
                      }`}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-100 px-3 py-4">
        <div className="flex items-center gap-2.5 rounded-md px-2 py-2 transition-colors hover:bg-blue-50">
          <Link href="/profile" className="flex min-w-0 flex-1 items-center gap-2.5">
            {user?.profile?.uri ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.profile.uri} alt="" className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-600 text-xs font-semibold text-white">
                {displayName.charAt(0) || 'U'}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-800">{displayName}</p>
              <p className="truncate text-[11px] text-gray-400">{user?.userType}</p>
            </div>
          </Link>
          <button
            onClick={() => {
              logout();
              router.replace('/login');
            }}
            title="Đăng xuất"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </nav>
  );
}
