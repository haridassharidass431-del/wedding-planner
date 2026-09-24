export type UserRole = 'customer' | 'vendor' | 'admin';

export interface User {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  role: UserRole;
  location?: string;
  address?: string;
  city?: string;
  district?: string;
  pincode?: string;
  dateOfBirth?: string;
  weddingDate?: string;
  avatarUrl?: string;
  preferredLanguage?: 'en' | 'ta';
  vendorId?: string; // Linked vendor profile if role is 'vendor'
  createdAt: string;
  bio?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  role: UserRole | null;
  loading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  expectedRole?: UserRole;
}

export interface SignUpCredentials {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role: UserRole;
  location?: string;
  address?: string;
  weddingDate?: string;
  businessName?: string;
}

export interface AuthResult {
  success: boolean;
  message?: string;
  user?: User;
}
