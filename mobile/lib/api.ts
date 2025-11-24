const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';

let authToken: string | null = null;

type RequestOptions = RequestInit & {
  skipAuth?: boolean;
};

type ApiResponse<T> = {
  data: T;
};

const buildHeaders = (options?: RequestOptions) => {
  const headers = new Headers(options?.headers);
  headers.set('Content-Type', 'application/json');
  if (!options?.skipAuth && authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }
  return headers;
};

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (response.status === 204) {
    return {} as T;
  }

  const text = await response.text();
  const json = text ? (JSON.parse(text) as T) : ({} as T);

  if (!response.ok) {
    const message = (json as { message?: string }).message ?? 'Request failed';
    throw new Error(message);
  }

  return json;
};

const apiFetch = async <T>(path: string, options?: RequestOptions): Promise<T> => {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: buildHeaders(options),
  });
  return handleResponse<T>(response);
};

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

type RegisterPayload = {
  email: string;
  password: string;
  displayName: string;
  role: 'farmer' | 'dealer';
  phone?: string;
  dealerProfile?: {
    shopName: string;
    address: string;
    lat: number;
    lng: number;
    radiusKm?: number;
    contactPhone?: string;
  };
};

type AuthResponse = {
  token: string;
  user: {
    id: string;
    email: string;
    displayName: string;
    role: 'FARMER' | 'DEALER';
  };
};

export const AuthApi = {
  register: (payload: RegisterPayload) =>
    apiFetch<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        ...payload,
        role: payload.role === 'farmer' ? 'FARMER' : 'DEALER',
      }),
      skipAuth: true,
    }),
  login: (email: string, password: string) =>
    apiFetch<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      skipAuth: true,
    }),
  me: () => apiFetch<{ user: AuthResponse['user'] & { dealerProfile?: unknown } }>('/api/auth/me'),
};

type FarmerFieldResponse = {
  id: string;
  name: string;
  sizeHa: number;
  stage: string;
  lat?: number | null;
  lng?: number | null;
  ward?: string | null;
};

export const FarmerApi = {
  listFields: async () => {
    const response = await apiFetch<{ fields: FarmerFieldResponse[] }>('/api/farmers/fields');
    return response.fields;
  },
  createField: async (payload: { name: string; sizeHa: number; stage: string; lat?: number; lng?: number; ward?: string }) => {
    const response = await apiFetch<{ field: FarmerFieldResponse }>('/api/farmers/fields', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response.field;
  },
};

type NearbyDealerResponse = {
  id: string;
  shopName: string;
  address?: string | null;
  lat?: number | null;
  lng?: number | null;
  radiusKm: number;
  contactPhone?: string | null;
  distanceKm: number;
  user: {
    id: string;
    displayName: string;
    email: string;
    phone?: string | null;
  };
  products: {
    id: string;
    name: string;
    sku: string;
    unit: string;
    priceUsd: number;
    availability?: number | null;
    location?: string;
  }[];
};

export const DealerApi = {
  findNearby: async (payload: { lat: number; lng: number; radiusKm?: number }) => {
    const query = new URLSearchParams({
      lat: String(payload.lat),
      lng: String(payload.lng),
      radiusKm: String(payload.radiusKm ?? 60),
    });
    const response = await apiFetch<{ dealers: NearbyDealerResponse[] }>(`/api/dealers/nearby?${query.toString()}`);
    return response.dealers;
  },
};

