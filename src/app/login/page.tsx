"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AUTH_STORAGE_KEYS, ApiError, loginApi } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFillTestAccount = () => {
    setUsername("emilys");
    setPassword("emilyspass");
    setErrorMessage(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      setErrorMessage("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
      return;
    }

    setIsLoading(true);

    try {
      const data = await loginApi({
        username: trimmedUsername,
        password: trimmedPassword,
      });

      /**
       * Lưu tạm accessToken và refreshToken vào localStorage để phục vụ demo Tuần 1.
       * LƯU Ý PRODUCTION: Không lưu token trong localStorage vì JavaScript có thể đọc được
       * (nguy cơ XSS). Trong thực tế nên lưu bằng HttpOnly Cookie (kèm Secure & SameSite)
       * thông qua backend hoặc Next.js Route Handler (BFF).
       */
      localStorage.setItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN, data.accessToken);
      localStorage.setItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN, data.refreshToken);

      router.push("/profile");
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 400 || error.status === 401) {
          setErrorMessage(
            `Đăng nhập thất bại: Sai tên đăng nhập hoặc mật khẩu (${error.message}).`
          );
        } else {
          setErrorMessage(error.message);
        }
      } else {
        setErrorMessage("Đã xảy ra lỗi không xác định. Vui lòng thử lại.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Đăng nhập DummyJSON
          </h1>
          <p className="text-sm text-slate-600">
            Nhập tài khoản để lấy{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs">
              accessToken
            </code>{" "}
            và chuyển tới trang Profile.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="username"
              className="block text-sm font-medium text-slate-700"
            >
              Tên đăng nhập (Username)
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              disabled={isLoading}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ví dụ: emilys"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700"
            >
              Mật khẩu (Password)
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              disabled={isLoading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400"
          >
            {isLoading ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
                <span>Đang đăng nhập...</span>
              </>
            ) : (
              "Đăng nhập"
            )}
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-800">
              Tài khoản test gợi ý (DummyJSON)
            </span>
            <button
              type="button"
              disabled={isLoading}
              onClick={handleFillTestAccount}
              className="font-medium text-indigo-600 hover:text-indigo-700 hover:underline disabled:opacity-50"
            >
              Điền nhanh
            </button>
          </div>
          <p className="mt-1.5 font-mono text-slate-700">
            Username: <strong>emilys</strong> | Password:{" "}
            <strong>emilyspass</strong>
          </p>
        </div>
      </div>

      <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
        <strong>Ghi chú bảo mật:</strong> Bài demo Tuần 1 lưu tạm{" "}
        <code>accessToken</code> và <code>refreshToken</code> trong{" "}
        <code>localStorage</code> để dễ quan sát luồng gọi API. Khi triển khai{" "}
        <strong>production</strong>, nên chuyển sang{" "}
        <strong>HttpOnly Cookie</strong> (Secure, SameSite) để phòng chống XSS.
      </p>
    </div>
  );
}
