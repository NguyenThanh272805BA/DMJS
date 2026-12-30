export interface LoginRequest {
  username: string;
  password: string;
  expiresInMins?: number;
}

export interface LoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface UserAddress {
  address?: string;
  city?: string;
  state?: string;
  country?: string;
}

export interface UserCompany {
  department?: string;
  name?: string;
  title?: string;
}

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  maidenName?: string;
  age?: number;
  gender: string;
  email: string;
  phone?: string;
  username: string;
  birthDate?: string;
  image: string;
  university?: string;
  role?: string;
  address?: UserAddress;
  company?: UserCompany;
}
