"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AUTH_STORAGE_KEYS,
  ApiError,
  getMeApi,
  refreshTokenApi,
} from "@/lib/api";
import type { UserProfile } from "@/types/auth";

type LoadStatus = "loading" | "refreshing" | "success" | "error";

export default function ProfilePage() {
  const router = useRouter();
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [wasTokenRefreshed, setWasTokenRefreshed] = useState(false);

  const clearTokensAndRedirect = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
    router.replace("/login");
  }, [router]);

  const fetchProfile = useCallback(async () => {
    const accessToken = localStorage.getItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN);
    const refreshToken = localStorage.getItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);

    if (!accessToken && !refreshToken) {
      router.replace("/login");
      return;
    }

    setStatus("loading");
    setErrorMessage(null);
    setWasTokenRefreshed(false);

    const tryRefreshAndRetry = async (currentRefreshToken: string | null) => {
      if (!currentRefreshToken) {
        clearTokensAndRedirect();
        return;
      }

      setStatus("refreshing");
      try {
        const refreshed = await refreshTokenApi(currentRefreshToken);
        localStorage.setItem(
          AUTH_STORAGE_KEYS.ACCESS_TOKEN,
          refreshed.accessToken
        );
        localStorage.setItem(
          AUTH_STORAGE_KEYS.REFRESH_TOKEN,
          refreshed.refreshToken
        );

        const retriedProfile = await getMeApi(refreshed.accessToken);
        setProfile(retriedProfile);
        setWasTokenRefreshed(true);
        setStatus("success");
      } catch (refreshError) {
        if (refreshError instanceof ApiError && refreshError.status === 0) {
          setErrorMessage(refreshError.message);
          setStatus("error");
          return;
        }
        clearTokensAndRedirect();
      }
    };

    if (!accessToken) {
      await tryRefreshAndRetry(refreshToken);
      return;
    }

    try {
      const user = await getMeApi(accessToken);
      setProfile(user);
      setStatus("success");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await tryRefreshAndRetry(refreshToken);
        return;
      }

      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : "Không thể tải thông tin hồ sơ. Vui lòng thử lại."
      );
      setStatus("error");
    }
  }, [clearTokensAndRedirect, router]);

  useEffect(() => {
    let active = true;

    const run = async () => {
      if (!active) return;
      await fetchProfile();
    };

    void run();

    return () => {
      active = false;
    };
  }, [fetchProfile]);

  const handleLogout = () => {
    clearTokensAndRedirect();
  };

  if (status === "loading" || status === "refreshing") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div
          aria-hidden="true"
          className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600"
        />
        <p className="mt-4 text-sm font-medium text-slate-700">
          {status === "refreshing"
            ? "Access token hết hạn (401) — Đang làm mới token và gọi lại /auth/me..."
            : "Đang tải thông tin hồ sơ từ GET /auth/me..."}
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-lg font-bold text-red-700">
          Không thể tải thông tin tài khoản
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {errorMessage ?? "Đã xảy ra lỗi khi gọi API /auth/me."}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void fetchProfile()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Thử lại
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Đăng xuất &amp; về trang Login
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  const fullName = `${profile.firstName} ${profile.lastName}`.trim();
  const addressText = [
    profile.address?.address,
    profile.address?.city,
    profile.address?.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {wasTokenRefreshed && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          Đã tự động làm mới <code>accessToken</code> qua{" "}
          <code>POST /auth/refresh</code> và gọi lại <code>GET /auth/me</code>{" "}
          thành công.
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <Image
              src={profile.image}
              alt={`Ảnh đại diện của ${fullName}`}
              width={64}
              height={64}
              className="h-16 w-16 rounded-full border border-slate-200 bg-slate-100 object-cover"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">{fullName}</h1>
                {profile.role && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
                    {profile.role}
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-500">@{profile.username}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchProfile()}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Tải lại
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-red-700"
            >
              Đăng xuất
            </button>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs font-medium text-slate-500">Email</dt>
            <dd className="mt-1 font-medium text-slate-900 break-all">
              {profile.email}
            </dd>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs font-medium text-slate-500">Số điện thoại</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {profile.phone || "Chưa cập nhật"}
            </dd>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs font-medium text-slate-500">
              Giới tính / Ngày sinh
            </dt>
            <dd className="mt-1 font-medium capitalize text-slate-900">
              {profile.gender}
              {profile.birthDate ? ` • ${profile.birthDate}` : ""}
            </dd>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs font-medium text-slate-500">Công ty</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {profile.company?.name
                ? `${profile.company.name}${
                    profile.company.title ? ` (${profile.company.title})` : ""
                  }`
                : "Chưa cập nhật"}
            </dd>
          </div>

          {addressText && (
            <div className="rounded-xl bg-slate-50 p-3.5 sm:col-span-2">
              <dt className="text-xs font-medium text-slate-500">Địa chỉ</dt>
              <dd className="mt-1 font-medium text-slate-900">{addressText}</dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}
