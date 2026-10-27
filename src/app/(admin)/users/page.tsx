'use client';

import { useState } from 'react';
import { Column, DataTable } from '@/components/DataTable';
import { DetailPanel, DetailRow, StatusBadge } from '@/components/DetailPanel';
import { FilterBar } from '@/components/FilterBar';
import { PageHeader } from '@/components/PageHeader';
import { SongMiniList } from '@/components/SongMiniList';
import { FoodTableResponse } from '@/dtos/food/base';
import { FoodAccountProfile, FoodUser, FoodUserSearchParams } from '@/dtos/food/account';
import { Album } from '@/dtos/music/album';
import { MusicTableResponse } from '@/dtos/music/base';
import { Song } from '@/dtos/music/song';
import { MusicUser, UserSearchParams } from '@/dtos/music/user';
import { foodApi, musicApi } from '@/lib/api';
import { formatDate, formatDateTime } from '@/lib/format';
import { boolFilter, pageCount, useTable, withIndex } from '@/lib/useTable';

const musicColumns: Column<MusicUser>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'uri', label: 'Ảnh', type: 'image', width: 100, align: 'center' },
  { key: 'username', label: 'Tên tài khoản' },
  { key: 'fullName', label: 'Họ tên' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Số điện thoại' },
  { key: 'gender', label: 'Giới tính', align: 'center' },
  {
    key: 'isPremium',
    label: 'Loại tài khoản',
    type: 'badge',
    align: 'center',
    badge: { trueLabel: 'Premium', falseLabel: 'Free Plan', trueClass: 'bg-amber-100 text-amber-700', falseClass: 'bg-gray-100 text-gray-600' },
  },
  { key: 'isActived', label: 'Trạng thái', type: 'status', align: 'center' },
  { key: 'createdAt', label: 'Ngày tạo', type: 'date', sortable: true },
];

const foodColumns: Column<FoodUser>[] = [
  { key: 'stt', label: 'STT', width: 80, align: 'center' },
  { key: 'avatarUrl', label: 'Ảnh', type: 'image', width: 100 },
  { key: 'username', label: 'Tên đăng nhập' },
  { key: 'fullName', label: 'Họ tên' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Số điện thoại' },
  { key: 'isActived', label: 'Trạng thái', type: 'status', align: 'center' },
];

const genderLabel = (g?: string) => (g === 'male' ? 'Nam' : g === 'female' ? 'Nữ' : g);

function Avatar({ src, name }: { src?: string; name: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="h-16 w-16 rounded-full object-cover" />
  ) : (
    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-xl font-semibold text-white">{name.charAt(0).toUpperCase() || '?'}</div>
  );
}

export default function UsersPage() {
  const [tab, setTab] = useState<'music' | 'food'>('music');
  const [selected, setSelected] = useState<MusicUser | null>(null);
  const [selectedFood, setSelectedFood] = useState<FoodUser | null>(null);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [likedSongs, setLikedSongs] = useState<Song[]>([]);
  const [loadingAlbums, setLoadingAlbums] = useState(false);
  const [loadingSongs, setLoadingSongs] = useState(false);

  const music = useTable<MusicUser, UserSearchParams>(
    async q => {
      const res = await musicApi.post<MusicTableResponse<MusicUser>>('admin/users/search', {
        page: q.page,
        pageSize: q.pageSize,
        asc: q.asc,
        searchParams: { ...q.filter, sortBy: q.sortBy },
      });
      const rows = (res.data ?? []).map(u => ({ ...u, gender: genderLabel(u.gender), isPremium: u.userType === 2 }));
      return { rows: withIndex(rows, q.page, q.pageSize), totalPages: res.totalPages, totalRecords: res.totalRecords };
    },
    { filter: { isActived: true }, sortBy: 'createdAt' },
  );

  const food = useTable<FoodUser, FoodUserSearchParams>(
    async q => {
      const res = await foodApi.post<FoodTableResponse<FoodAccountProfile>>('admin/users/search', {
        page: q.page,
        pageSize: q.pageSize,
        searchParams: q.filter,
      });
      const rows: FoodUser[] = (res.items ?? []).map(item => ({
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
      }));
      return { rows: withIndex(rows, q.page, q.pageSize), totalPages: pageCount(res.totalRecords, q.pageSize), totalRecords: res.totalRecords };
    },
    { filter: {} },
  );

  const openMusicUser = async (user: MusicUser) => {
    setSelected(user);
    setAlbums([]);
    setLikedSongs([]);
    const body = { page: 1, pageSize: 50, asc: false, searchParams: {} };

    setLoadingAlbums(true);
    musicApi
      .post<MusicTableResponse<Album>>(`admin/albums/by-user/${user.id}`, body)
      .then(r => setAlbums(r.data ?? []))
      .catch(console.error)
      .finally(() => setLoadingAlbums(false));

    setLoadingSongs(true);
    musicApi
      .post<MusicTableResponse<Song>>(`admin/songs/liked-by-user/${user.id}`, body)
      .then(r => setLikedSongs(r.data ?? []))
      .catch(console.error)
      .finally(() => setLoadingSongs(false));
  };

  const tabClass = (active: boolean) =>
    `rounded-lg px-4 py-2 text-sm font-medium transition ${active ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`;

  return (
    <div className="p-1">
      <PageHeader title="Quản lý người dùng" subtitle="Danh sách người dùng của MusicEmolite và FoodEmolite" />

      <div className="mb-4 flex gap-2">
        <button className={tabClass(tab === 'music')} onClick={() => setTab('music')}>
          MusicEmolite
        </button>
        <button className={tabClass(tab === 'food')} onClick={() => setTab('food')}>
          FoodEmolite
        </button>
      </div>

      {tab === 'music' ? (
        <>
          <div className="mb-4">
            <FilterBar
              fields={[
                { key: 'keyword', label: 'Tìm kiếm', type: 'text', placeholder: 'Tìm kiếm...' },
                {
                  key: 'isActived',
                  label: 'Trạng thái',
                  type: 'select',
                  options: [
                    { label: 'Hoạt động', value: 'true' },
                    { label: 'Không hoạt động', value: 'false' },
                  ],
                },
                {
                  key: 'gender',
                  label: 'Giới tính',
                  type: 'select',
                  options: [
                    { label: 'Nam', value: 'male' },
                    { label: 'Nữ', value: 'female' },
                  ],
                },
                {
                  key: 'userType',
                  label: 'Loại tài khoản',
                  type: 'select',
                  options: [
                    { label: 'Free Plan', value: '1' },
                    { label: 'Premium', value: '2' },
                  ],
                },
              ]}
              initialValues={{ isActived: 'true' }}
              onChange={v =>
                music.setFilter({
                  keyword: v.keyword,
                  isActived: boolFilter(v.isActived),
                  gender: v.gender || undefined,
                  userType: v.userType ? Number(v.userType) : undefined,
                })
              }
            />
          </div>
          <DataTable
            columns={musicColumns}
            {...music.tableProps}
            emptyText="Chưa có dữ liệu người dùng"
            onSort={music.sort}
            onPageChange={music.setPage}
            onPageSizeChange={music.setPageSize}
            onRowDoubleClick={openMusicUser}
          />
        </>
      ) : (
        <>
          <div className="mb-4">
            <FilterBar
              fields={[{ key: 'keyword', label: 'Tìm kiếm', type: 'text', placeholder: 'Tên đăng nhập, họ tên hoặc email...' }]}
              onChange={v => food.setFilter({ keyword: v.keyword })}
            />
          </div>
          <DataTable
            columns={foodColumns}
            {...food.tableProps}
            emptyText="Chưa có dữ liệu người dùng FoodEmolite"
            onPageChange={food.setPage}
            onPageSizeChange={food.setPageSize}
            onRowDoubleClick={setSelectedFood}
          />
        </>
      )}

      <DetailPanel open={!!selected} title="Chi tiết người dùng" onClose={() => setSelected(null)}>
        {selected && (
          <>
            <div className="mb-6 flex items-center gap-4">
              <Avatar src={selected.uri} name={selected.fullName || selected.username || '?'} />
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-gray-900">{selected.fullName || selected.username}</p>
                <p className="text-sm text-gray-500">@{selected.username}</p>
              </div>
            </div>
            <DetailRow label="Email" value={selected.email} />
            {selected.phone && <DetailRow label="Số điện thoại" value={selected.phone} />}
            <DetailRow
              label="Loại tài khoản"
              value={
                <span className={`rounded-md px-2.5 py-1 text-xs ${selected.userType === 2 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                  {selected.userTypeName}
                </span>
              }
            />
            <DetailRow label="Trạng thái" value={<StatusBadge active={selected.isActived} />} />
            <DetailRow label="Ngày tạo" value={formatDateTime(selected.createdAt)} />

            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold text-gray-700">Album đã tạo ({albums.length})</p>
              {loadingAlbums ? (
                <p className="text-sm text-gray-400">Đang tải...</p>
              ) : albums.length === 0 ? (
                <p className="text-sm text-gray-400">Người dùng chưa tạo album nào</p>
              ) : (
                <div className="space-y-2">
                  {albums.map(album => (
                    <div key={album.id} className="flex items-center gap-3 rounded-lg border border-gray-100 p-2">
                      {album.uri ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={album.uri} alt="" className="h-10 w-10 rounded-md object-cover" />
                      ) : (
                        <div className="h-10 w-10 rounded-md bg-gray-100" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-800">{album.title}</p>
                        <p className="text-xs text-gray-400">{album.albumTypeName}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <SongMiniList title="Bài hát đã thích" songs={likedSongs} loading={loadingSongs} emptyText="Người dùng chưa thích bài hát nào" />
          </>
        )}
      </DetailPanel>

      <DetailPanel open={!!selectedFood} title="Chi tiết người dùng (FoodEmolite)" onClose={() => setSelectedFood(null)}>
        {selectedFood && (
          <>
            <div className="mb-6 flex items-center gap-4">
              <Avatar src={selectedFood.avatarUrl} name={selectedFood.fullName || selectedFood.username || '?'} />
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-gray-900">{selectedFood.fullName || selectedFood.username}</p>
                <p className="text-sm text-gray-500">@{selectedFood.username}</p>
              </div>
            </div>
            <DetailRow label="Email" value={selectedFood.email} />
            {selectedFood.phone && <DetailRow label="Số điện thoại" value={selectedFood.phone} />}
            {selectedFood.gender && <DetailRow label="Giới tính" value={selectedFood.gender} />}
            {selectedFood.dateOfBirth && <DetailRow label="Ngày sinh" value={formatDate(selectedFood.dateOfBirth)} />}
            {selectedFood.address && <DetailRow label="Địa chỉ" value={selectedFood.address} />}
            <DetailRow label="Trạng thái" value={<StatusBadge active={!!selectedFood.isActived} />} />
          </>
        )}
      </DetailPanel>
    </div>
  );
}
