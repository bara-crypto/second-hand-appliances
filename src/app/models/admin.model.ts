export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  createdAt?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  admin?: AdminUser;
  setupRequired?: boolean;
}
