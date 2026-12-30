import Link from "next/link";

const AUTH_STEPS = [
  {
    step: "01",
    title: "Đăng nhập (POST /auth/login)",
    description:
      "Gửi username & password tới DummyJSON để nhận cặp accessToken và refreshToken.",
  },
  {
    step: "02",
    title: "Lấy hồ sơ (GET /auth/me)",
    description:
      "Đính kèm Authorization: Bearer <accessToken> trong header để truy xuất thông tin user.",
  },
  {
    step: "03",
    title: "Tự động làm mới (POST /auth/refresh)",
    description:
      "Nếu gặp HTTP 401, tự động đổi refreshToken lấy token mới và gọi lại /auth/me.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          FE Intern • Mục tiêu Tuần 1
        </span>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Thực hành luồng Authentication với Next.js &amp; DummyJSON
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
          Dự án minh họa cách kết nối trực tiếp API Auth của{" "}
          <span className="font-medium text-slate-800">DummyJSON</span> bằng
          Next.js App Router, TypeScript và Tailwind CSS: xử lý đăng nhập, bảo
          vệ trang hồ sơ cá nhân, bắt lỗi HTTP chuẩn bằng{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
            ApiError
          </code>{" "}
          và tự động refresh token khi phiên hết hạn.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            Đi tới trang Đăng nhập
          </Link>
          <Link
            href="/profile"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Xem trang Profile
          </Link>
        </div>
      </section>

      <section aria-labelledby="auth-flow-heading" className="space-y-4">
        <h2
          id="auth-flow-heading"
          className="text-sm font-semibold uppercase tracking-wider text-slate-500"
        >
          Tóm tắt luồng Auth được triển khai
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          {AUTH_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <span className="font-mono text-xs font-semibold text-indigo-600">
                BƯỚC {item.step}
              </span>
              <h3 className="mt-2 text-sm font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
