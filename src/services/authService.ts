import { User, UserRole } from '../types/auth';
import { getStorageItem, setStorageItem, subscribeStorage } from './storageService';

const STORAGE_KEY = 'haventra_auth_user';

export const DEMO_USERS: Record<UserRole, User> = {
  customer: {
    id: 'cust-demo-1',
    name: 'Karthik & Priya',
    email: 'karthik.priya.demo@haventra.test',
    phone: '+91 98000 00001',
    role: 'customer',
    location: 'Thiruvarur',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    createdAt: '2026-01-01T00:00:00Z',
  },
  vendor: {
    id: 'vend-demo-1',
    name: 'Sundaram (Royal Cauvery Mahal)',
    email: 'vendor.royal.demo@haventra.test',
    phone: '+91 98000 00010',
    role: 'vendor',
    vendorId: 'hall-thiruvarur-royal',
    location: 'Thiruvarur',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    createdAt: '2026-01-10T00:00:00Z',
  },
  admin: {
    id: 'admin-demo-1',
    name: 'Haventra Super Admin',
    email: 'admin@haventra.test',
    phone: '+91 98000 00099',
    role: 'admin',
    location: 'Tamil Nadu Head Office',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    createdAt: '2026-01-01T00:00:00Z',
  }
};

export const authService = {
  getCurrentUser(): User {
    const saved = getStorageItem<User | null>(STORAGE_KEY, null);
    if (saved) return saved;
    // Default to Customer for fresh visits
    setStorageItem(STORAGE_KEY, DEMO_USERS.customer);
    return DEMO_USERS.customer;
  },

  switchRole(role: UserRole): User {
    const user = DEMO_USERS[role];
    setStorageItem(STORAGE_KEY, user);
    return user;
  },

  login(email: string, role: UserRole, name?: string): User {
    const baseUser = DEMO_USERS[role];
    const user: User = {
      ...baseUser,
      email: email || baseUser.email,
      name: name || baseUser.name,
    };
    setStorageItem(STORAGE_KEY, user);
    return user;
  },

  updateProfile(updates: Partial<User>): User {
    const current = this.getCurrentUser();
    const updated = { ...current, ...updates };
    setStorageItem(STORAGE_KEY, updated);
    return updated;
  },

  logout(): void {
    setStorageItem(STORAGE_KEY, DEMO_USERS.customer);
  },

  subscribe(callback: (user: User) => void): () => void {
    return subscribeStorage(STORAGE_KEY, callback);
  }
};
