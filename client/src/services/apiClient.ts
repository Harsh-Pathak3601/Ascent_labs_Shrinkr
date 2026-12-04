import type {
  AnalyticsSummary,
  DateRangeOption,
  PaginationMeta,
  ShortLink,
  UserProfile,
} from '../types';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

const TOKEN_KEY = 'shrinkr_auth_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      json.message || 'Request failed. Please try again.',
      res.status,
      json.code || 'API_ERROR'
    );
  }

  return json.data as T;
}

export const authApi = {
  async register(payload: { name: string; email: string; password: string }) {
    const data = await request<{ user: UserProfile; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(data.token);
    return data;
  },

  async login(payload: { email: string; password: string; rememberMe?: boolean }) {
    const data = await request<{ user: UserProfile; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(data.token);
    return data;
  },

  async logout() {
    try {
      await request('/api/auth/logout', { method: 'POST' });
    } finally {
      setStoredToken(null);
    }
  },

  async me() {
    return request<{ user: UserProfile }>('/api/auth/me');
  },

  async updateProfile(payload: { name?: string; email?: string; profileImage?: string | null }) {
    return request<{ user: UserProfile }>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async changePassword(payload: { currentPassword: string; newPassword: string }) {
    return request('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async forgotPassword(email: string) {
    const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const json = await res.json();
    if (!res.ok) throw new ApiError(json.message || 'Request failed', res.status, json.code);
    return json as { success: boolean; message: string; previewResetToken?: string };
  },

  async resetPassword(payload: { token: string; newPassword: string }) {
    return request('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async deleteAccount() {
    try {
      await request('/api/auth/account', { method: 'DELETE' });
    } finally {
      setStoredToken(null);
    }
  },
};

export interface CreateLinkPayload {
  originalUrl: string;
  customAlias?: string;
  title?: string;
  description?: string;
  expirationPreset?: 'none' | '1d' | '7d' | '30d' | 'custom';
  expiresAt?: string | null;
  password?: string;
}

export const linksApi = {
  async shortenPublic(originalUrl: string) {
    return request<{ link: ShortLink }>('/api/links/shorten', {
      method: 'POST',
      body: JSON.stringify({ originalUrl }),
    });
  },

  async list(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'all' | 'active' | 'expired' | 'inactive';
    sort?: 'newest' | 'oldest' | 'most_clicks' | 'least_clicks';
  }) {
    const qs = new URLSearchParams();
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.search) qs.set('search', params.search);
    if (params.status) qs.set('status', params.status);
    if (params.sort) qs.set('sort', params.sort);
    return request<{ items: ShortLink[]; pagination: PaginationMeta }>(
      `/api/links?${qs.toString()}`
    );
  },

  async create(payload: CreateLinkPayload) {
    return request<{ link: ShortLink }>('/api/links', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async update(
    id: string,
    payload: Partial<CreateLinkPayload> & { isActive?: boolean; password?: string | null }
  ) {
    return request<{ link: ShortLink }>(`/api/links/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async delete(id: string) {
    return request(`/api/links/${id}`, { method: 'DELETE' });
  },

  async toggle(id: string) {
    return request<{ link: ShortLink }>(`/api/links/${id}/toggle`, { method: 'POST' });
  },

  async getQrDataUrl(id: string) {
    return request<{ shortUrl: string; qrDataUrl: string }>(`/api/links/${id}/qr`);
  },
};

export const analyticsApi = {
  async getSummary(params: {
    range: DateRangeOption;
    linkId?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const qs = new URLSearchParams();
    qs.set('range', params.range);
    if (params.startDate) qs.set('startDate', params.startDate);
    if (params.endDate) qs.set('endDate', params.endDate);
    if (params.linkId && params.linkId !== 'all') {
      return request<AnalyticsSummary>(
        `/api/analytics/links/${params.linkId}?${qs.toString()}`
      );
    }
    return request<AnalyticsSummary>(`/api/analytics?${qs.toString()}`);
  },
};
