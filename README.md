# Emolite Admin

Trang quản trị chung cho **MusicEmolite** và **FoodEmolite**. Web chạy hoàn toàn phía trình duyệt, gọi thẳng API admin của hai backend, deploy lên Vercel.

## Công nghệ

| Phần | Dùng |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 + TypeScript |
| Giao diện | Tailwind CSS 4, icon `lucide-react` |
| Biểu đồ | ApexCharts (`react-apexcharts`) |
| Deploy | Vercel |

## Chạy local

Yêu cầu Node.js 18.18 trở lên (khuyên dùng 20+).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Mở http://localhost:3000 và đăng nhập bằng tài khoản Music có quyền admin (`RoleCode` chứa `ADMIN`).

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy chế độ phát triển, tự reload khi sửa code |
| `npm run build` | Build bản production (kèm kiểm tra type và lint) |
| `npm start` | Chạy bản đã build, phải `npm run build` trước |

> Đừng chạy `npm run build` khi `npm run dev` đang chạy, vì hai lệnh dùng chung thư mục `.next`.

## Biến môi trường

| Biến | Ví dụ | Ý nghĩa |
|---|---|---|
| `NEXT_PUBLIC_MUSIC_API_URL` | `https://musicemolite-be.onrender.com/api` | Base URL API MusicEmolite |
| `NEXT_PUBLIC_FOOD_API_URL` | `https://foodemolite-be.onrender.com/api` | Base URL API FoodEmolite |

Biến có tiền tố `NEXT_PUBLIC_` được đóng gói vào bundle lúc build, nên sau khi đổi giá trị phải build hoặc deploy lại.

## Cấu trúc thư mục

```
src/
├── app/
│   ├── login/                 Trang đăng nhập
│   └── (admin)/               Các trang cần đăng nhập, dùng chung layout có sidebar
│       ├── layout.tsx         Chặn người không phải admin, chuyển về /login
│       ├── dashboard/         Tổng quan Music + Food
│       ├── profile/           Hồ sơ admin + tài khoản ngân hàng (VietQR)
│       ├── users/             Người dùng Music và Food (2 tab)
│       ├── artists/  albums/  songs/
│       ├── add-music/         Tạo bài hát kèm lyrics
│       ├── publish-lyrics/    Sync lyrics và publish lên LRCLIB
│       ├── food/              agents, stores, customers, dishes, categories
│       ├── reports/           revenue, statistics, frequency
│       └── privacy/activity-log/
├── components/                DataTable, FilterBar, DetailPanel, Modal, Chart, Toast, Sidebar...
├── dtos/                      Kiểu dữ liệu request/response, tách theo từng API
│   ├── music/
│   ├── food/
│   └── vietqr/
└── lib/
    ├── api.ts                 musicApi / foodApi: gắn token, tự refresh token khi gặp 401
    ├── auth.tsx               Đăng nhập, đăng xuất, thông tin admin hiện tại
    ├── useTable.ts            Hook dùng chung cho bảng: phân trang, sắp xếp, bộ lọc
    ├── useStoreOptions.ts     Danh sách cửa hàng Food cho ô lọc
    └── format.ts              Định dạng số, tiền, ngày giờ
```

Quy ước: mỗi type dữ liệu của API đặt trong `src/dtos/<tên-api>/`, trang chỉ import từ đó, không khai báo interface trong file trang.

## Đăng nhập và phân quyền

- Đăng nhập qua `POST {MUSIC}/auth/login`, sau đó gọi `GET {MUSIC}/auth/current-user` để kiểm tra `roleCode` có chứa `ADMIN`.
- `accessToken` và `refreshToken` lưu ở `localStorage`. Khi API Music trả 401, web tự gọi `auth/refresh-token` một lần. Nếu vẫn lỗi thì đăng xuất và về `/login`.
- API admin của Music (`/api/admin/*`) yêu cầu token có quyền admin, bị chặn bởi bộ lọc `[AdminOnly]` phía BE.
- API admin của Food (`/api/admin/*`) hiện **không yêu cầu đăng nhập** (AllowAnonymous).

## API đang gọi

### MusicEmolite (`/api/admin`)

| Trang | Endpoint |
|---|---|
| Tổng quan, Tần suất | `GET dashboard/summary`, `GET dashboard/trend` |
| Bài hát | `POST songs/search`, `POST songs/sync`, `GET songs/sync/status` |
| Sáng tác | `POST songs`, `POST lyrics/search`, `GET lyrics/{id}`, `POST albums/search`, `POST artists/search` |
| Publish Lyrics | `POST lyrics/publish` |
| Người dùng | `POST users/search`, `POST albums/by-user/{id}`, `POST songs/liked-by-user/{id}` |
| Nghệ sĩ, Album | `POST artists/search`, `POST albums/search` |
| Thông tin cá nhân | `GET/PUT profile`, `GET/POST bank-user`, `PUT bank-user/{id}` |
| Lịch sử hoạt động | `POST activity-logs/search` |

### FoodEmolite (`/api/admin`)

| Trang | Endpoint |
|---|---|
| Tổng quan, Báo cáo doanh thu | `GET revenue` |
| Thống kê | `GET revenue/top-products`, `POST revenue/products/search`, `POST orders/search` |
| Người dùng (tab Food) | `POST users/search` |
| Đại lý | `POST agents/search`, `POST agents`, `POST stores/owner/search` |
| Cửa hàng | `POST stores/search`, `POST stores` (multipart) |
| Món ăn, Danh mục, Khách hàng | `POST store-foods/search`, `POST categories/search`, `POST customers/search` |
| Lịch sử hoạt động | `POST activity-logs/search` |

Các API search nhận body dạng `{ page, pageSize, sortBy, asc, searchParams }`.

### Bên ngoài

- `GET https://api.vietqr.io/v2/banks`: danh sách ngân hàng ở trang Thông tin cá nhân.
- `https://img.vietqr.io/image/...`: ảnh mã QR tài khoản ngân hàng.

## Deploy lên Vercel

1. Đẩy repo lên GitHub.
2. Trên Vercel chọn **Add New → Project**, import repo. Vercel tự nhận Next.js, không cần sửa lệnh build.
3. Vào **Settings → Environment Variables**, thêm `NEXT_PUBLIC_MUSIC_API_URL` và `NEXT_PUBLIC_FOOD_API_URL`.
4. Deploy. Mỗi lần push lên nhánh chính, Vercel tự build lại.

Hai backend đang bật CORS `AllowAnyOrigin`, nên domain Vercel gọi được ngay mà không cần cấu hình thêm.
