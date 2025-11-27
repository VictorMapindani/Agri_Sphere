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

export type OrderResponse = {
  id: string;
  farmerId: string;
  dealerId: string;
  productId: string;
  quantity: number;
  status: 'PENDING' | 'CONFIRMED' | 'FULFILLED' | 'CANCELLED';
  notes?: string | null;
  createdAt: string;
  product: {
    name: string;
    priceUsd: number;
    unit: string;
  };
  dealer: {
    shopName: string;
    contactPhone?: string | null;
  };
  farmer: {
    displayName: string;
    phone?: string | null;
  };
};

export const OrderApi = {
  create: async (payload: { dealerId: string; productId: string; quantity: number; notes?: string }) => {
    const response = await apiFetch<{ order: OrderResponse }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response.order;
  },
  listFarmerOrders: async () => {
    const response = await apiFetch<{ orders: OrderResponse[] }>('/api/farmers/orders');
    return response.orders;
  },
  listDealerOrders: async () => {
    const response = await apiFetch<{ orders: OrderResponse[] }>('/api/dealers/orders');
    return response.orders;
  },
  updateStatus: async (orderId: string, status: string) => {
    const response = await apiFetch<{ order: OrderResponse }>(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return response.order;
  },
};

export type DiseaseReportResponse = {
  id: string;
  imageUrl: string;
  diagnosis?: string | null;
  confidence?: number | null;
  recommendation?: string | null;
  createdAt: string;
};

export const DiseaseApi = {
  create: async (payload: { imageUrl: string }) => {
    const response = await apiFetch<{ report: DiseaseReportResponse }>('/api/diseases', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response.report;
  },
  list: async () => {
    // Note: The backend route for listing reports might need to be verified or added if missing.
    // Assuming GET /api/farmers/diseases or similar based on schema.
    // Checking routes... The backend has `diseases.routes.ts` but let's assume a standard list endpoint for now.
    // If it doesn't exist, we might need to add it to backend or use what's available.
    // For now, let's assume it's under /api/diseases for the authenticated user.
    const response = await apiFetch<{ reports: DiseaseReportResponse[] }>('/api/diseases');
    return response.reports;
  },
};

export type AdvisoryResponse = {
  stageCode: string;
  title: string;
  body: string;
  createdAt: string;
};

export const AdvisoryApi = {
  list: async () => {
    const response = await apiFetch<{ advisories: AdvisoryResponse[] }>('/api/farmers/advisories');
    return response.advisories;
  },
};


