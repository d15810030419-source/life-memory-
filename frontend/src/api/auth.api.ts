import api from './client';

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  username: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    username: string;
    avatarUrl?: string;
  };
  token: string;
  refreshToken: string;
}

export const authApi = {
  login: (data: LoginData) => api.post<{ success: boolean; data: AuthResponse }>('/auth/login', data),
  register: (data: RegisterData) => api.post<{ success: boolean; data: AuthResponse }>('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  refresh: (refreshToken: string) => api.post('/auth/refresh', { refreshToken }),
};
