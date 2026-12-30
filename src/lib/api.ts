import type {
  LoginRequest,
  LoginResponse,
  RefreshTokenResponse,
  UserProfile,
} from "@/types/auth";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://dummyjson.com"
).replace(/\/+$/, "");

/**
 * Key lưu token tạm thời trong localStorage cho bài thực hành Tuần 1.
 * LƯU Ý BẢO MẬT (Production): Không nên lưu accessToken/refreshToken trong localStorage
 * vì dễ bị tấn công XSS đánh cắp token. Trong môi trường production, nên dùng
 * HttpOnly, Secure, SameSite Cookie do backend (hoặc Next.js Route Handler BFF) cấp.
 */
export const AUTH_STORAGE_KEYS = {
  ACCESS_TOKEN: "dummyjson_access_token",
  REFRESH_TOKEN: "dummyjson_refresh_token",
} as const;

export class ApiError extends Error {
  public readonly status: number;
  public readonly data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

interface ErrorBody {
  message?: string;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      "Không thể kết nối đến máy chủ API. Vui lòng kiểm tra kết nối mạng.",
      0
    );
  }

  let payload: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  } else {
    try {
      const text = await response.text();
      payload = text || null;
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const serverMessage =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof (payload as ErrorBody).message === "string"
        ? (payload as ErrorBody).message
        : undefined;

    const fallbackMessage =
      response.status === 401
        ? "Phiên đăng nhập không hợp lệ hoặc đã hết hạn."
        : `Yêu cầu thất bại (HTTP ${response.status}).`;

    throw new ApiError(serverMessage || fallbackMessage, response.status, payload);
  }

  return payload as T;
}

/**
 * Đăng nhập lấy accessToken và refreshToken từ DummyJSON.
 * POST /auth/login
 */
export async function loginApi(
  credentials: LoginRequest
): Promise<LoginResponse> {
  return request<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      username: credentials.username,
      password: credentials.password,
      expiresInMins: credentials.expiresInMins ?? 30,
    }),
  });
}

/**
 * Lấy thông tin user hiện tại bằng Bearer accessToken.
 * GET /auth/me
 */
export async function getMeApi(accessToken: string): Promise<UserProfile> {
  return request<UserProfile>("/auth/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });
}

/**
 * Làm mới cặp accessToken / refreshToken khi accessToken hết hạn (401).
 * POST /auth/refresh
 */
export async function refreshTokenApi(
  refreshToken: string,
  expiresInMins = 30
): Promise<RefreshTokenResponse> {
  return request<RefreshTokenResponse>("/auth/refresh", {
    method: "POST",
    body: JSON.stringify({
      refreshToken,
      expiresInMins,
    }),
  });
}
