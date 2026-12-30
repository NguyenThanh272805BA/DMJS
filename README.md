# DummyJSON Auth Demo — FE Intern Tuần 1

Dự án thực hành **Next.js (App Router, TypeScript, Tailwind CSS, `src/`)** kết nối trực tiếp API Authentication của [DummyJSON](https://dummyjson.com/docs/auth) để nắm vững luồng đăng nhập, bảo vệ trang bằng Bearer Token và tự động làm mới token khi hết hạn.

## 1. Cấu trúc thư mục chính

```text
├── .env.example              # Mẫu biến môi trường (commit lên Git)
├── .env.local                # Biến môi trường chạy local (được chặn trong .gitignore)
├── src/
│   ├── types/
│   │   └── auth.ts           # Interface TypeScript: LoginRequest, LoginResponse, UserProfile...
│   ├── lib/
│   │   └── api.ts            # Lớp ApiError và các hàm loginApi, getMeApi, refreshTokenApi
│   ├── components/
│   │   └── Navbar.tsx        # Thanh điều hướng Trang chủ / Login / Profile
│   └── app/
│       ├── layout.tsx        # Root Layout tích hợp Navbar
│       ├── page.tsx          # Trang chủ giới thiệu ngắn dự án
│       ├── login/
│       │   └── page.tsx      # Trang đăng nhập ('use client')
│       └── profile/
│           └── page.tsx      # Trang hồ sơ cá nhân + tự động refresh token ('use client')
└── README.md
```

## 2. Cách cài đặt và chạy dự án

### Yêu cầu môi trường
- Node.js >= 20
- npm

### Các bước chạy local

1. Cài đặt dependencies:
   ```bash
   npm install
   ```

2. Tạo file `.env.local` từ `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   Nội dung `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=https://dummyjson.com
   ```

3. Chạy server development:
   ```bash
   npm run dev
   ```
   Mở trình duyệt tại [http://localhost:3000](http://localhost:3000).

4. Kiểm tra TypeScript và build production:
   ```bash
   npx tsc --noEmit
   npm run build
   ```

## 3. Tài khoản test (DummyJSON)

| Trường | Giá trị |
| --- | --- |
| **Username** | `emilys` |
| **Password** | `emilyspass` |

*(Trang `/login` có sẵn nút **Điền nhanh** để nhập tài khoản này khi test.)*

## 4. Mô tả ngắn luồng Auth

1. **Đăng nhập (`/login`):**
   - Kiểm tra dữ liệu rỗng phía client trước khi gọi API.
   - Gọi `POST /auth/login` với `{ username, password }`.
   - Hiển thị trạng thái loading + disable nút khi đang xử lý; hiển thị thông báo lỗi rõ ràng nếu sai tài khoản (`ApiError`).
   - Lưu tạm `accessToken` và `refreshToken` vào `localStorage`, sau đó chuyển hướng sang `/profile`.
2. **Truy xuất hồ sơ (`/profile`):**
   - Nếu không có token trong `localStorage`, lập tức đẩy về `/login`.
   - Gọi `GET /auth/me` kèm header `Authorization: Bearer <accessToken>`.
   - Hiển thị đầy đủ các trạng thái `loading`, `error` và `success`.
3. **Tự động Refresh Token khi gặp HTTP 401:**
   - Khi `GET /auth/me` trả về `401` (token sai hoặc hết hạn), ứng dụng tự động gọi `POST /auth/refresh` với `refreshToken`.
   - Nếu refresh thành công: cập nhật cặp token mới vào `localStorage` và tự động retry `GET /auth/me`.
   - Nếu refresh thất bại: xóa sạch token khỏi `localStorage` và đẩy người dùng về `/login`.
4. **Đăng xuất:**
   - Nhấn nút **Đăng xuất** ở `/profile` để xóa token khỏi `localStorage` và quay về `/login`.

> **Mẹo demo nhanh luồng 401 → Refresh Token cho Mentor:**
> 1. Đăng nhập thành công và vào `/profile`.
> 2. Mở **DevTools → Application → Local Storage**, sửa giá trị `dummyjson_access_token` thành một chuỗi bất kỳ (ví dụ `expired_token`), giữ nguyên `dummyjson_refresh_token`.
> 3. Nhấn **Tải lại** (hoặc F5) và mở tab **Network**: bạn sẽ thấy `GET /auth/me` trả `401` → tự động gọi `POST /auth/refresh` (`200`) → gọi lại `GET /auth/me` (`200`) và hiện thông báo đã tự động làm mới token.

> **Lưu ý bảo mật (Production):**
> Dự án Tuần 1 dùng `localStorage` để lưu token nhằm dễ quan sát và học luồng Auth. Trong dự án thực tế (production), nên lưu token trong **HttpOnly, Secure, SameSite Cookie** (do backend hoặc Next.js Route Handler BFF quản lý) để tránh rủi ro XSS đánh cắp token.

## 5. Bảng mẫu ghi chép lỗi gặp phải (Báo cáo Tuần 1)

| STT | Ngày | Khu vực / File | Mô tả lỗi gặp phải | Nguyên nhân | Cách khắc phục | Trạng thái |
| :-: | --- | --- | --- | --- | --- | :-: |
| 1 | `DD/MM/YYYY` | `.gitignore` / `.env.example` | File `.env.example` bị Git bỏ qua không commit được | Rule `.env*` trong `.gitignore` chặn toàn bộ file bắt đầu bằng `.env` | Thêm dòng `!.env.example` ngay sau `.env*` trong `.gitignore` | Đã xử lý |
| 2 | `DD/MM/YYYY` | `next.config.ts` / `profile/page.tsx` | Ảnh avatar từ `dummyjson.com` bị lỗi `Invalid src prop` khi dùng `next/image` | Chưa khai báo domain ảnh ngoài trong `images.remotePatterns` | Cấu hình `remotePatterns` cho `https://dummyjson.com` trong `next.config.ts` | Đã xử lý |
| 3 | `DD/MM/YYYY` | *(Ghi thêm lỗi bạn gặp khi thực hành)* | | | | |
