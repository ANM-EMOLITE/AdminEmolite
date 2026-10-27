'use client';

import { Loader2 } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Sidebar, pageTitle } from '@/components/Sidebar';
import { isAdmin, useAuth } from '@/lib/auth';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const allowed = isAdmin(user);

  useEffect(() => {
    if (!loading && !allowed) router.replace('/login');
  }, [loading, allowed, router]);

  if (loading || !allowed) {
    return (
      <div className="flex h-screen items-center justify-center text-gray-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#EDEFF0]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center border-b border-gray-200 bg-white px-6">
          <h1 className="text-lg font-semibold text-anm-title">{pageTitle(pathname)}</h1>
        </header>
        <main className="admin-scroll flex-1 overflow-y-auto p-4">{children}</main>
      </div>
    </div>
  );
}
