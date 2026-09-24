import { User, UserRole, LoginCredentials, SignUpCredentials, AuthResult } from '../types/auth';
import { getStorageItem, setStorageItem, subscribeStorage } from './storageService';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const USER_STORAGE_KEY = 'haventra_auth_user';
const TOKEN_STORAGE_KEY = 'haventra_auth_session';
const LOCAL_ACCOUNTS_KEY = 'haventra_registered_accounts';

// Simple client-side one-way hash for local offline demo accounts to ensure passwords are NEVER stored in plain text
function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return `h_${Math.abs(hash).toString(16)}_${password.length * 31}`;
}

interface StoredAccount {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  phone?: string;
  role: UserRole;
  location?: string;
  address?: string;
  weddingDate?: string;
  avatarUrl?: string;
  vendorId?: string;
  createdAt: string;
}

// Initial demo seed accounts (stored with hashed passwords)
const DEFAULT_ACCOUNTS: StoredAccount[] = [
  {
    id: 'cust-demo-1',
    email: 'customer@haventra.com',
    passwordHash: hashPassword('Customer@123'),
    name: 'Karthik & Priya',
    phone: '+91 98400 12345',
    role: 'customer',
    location: 'Thiruvarur',
    address: '14 Temple South Street, Thiruvarur',
    weddingDate: '2026-12-15',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'vend-demo-1',
    email: 'vendor@haventra.com',
    passwordHash: hashPassword('Vendor@123'),
    name: 'Sundaram (Royal Cauvery Mahal)',
    phone: '+91 94431 88920',
    role: 'vendor',
    vendorId: 'hall-thiruvarur-royal',
    location: 'Thiruvarur',
    address: 'Bazaar Street, Near Thyagaraja Temple, Thiruvarur',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    createdAt: '2026-01-10T00:00:00Z',
  },
  {
    id: 'admin-demo-1',
    email: 'admin@haventra.com',
    passwordHash: hashPassword('Admin@123'),
    name: 'Haventra Super Admin',
    phone: '+91 98000 00099',
    role: 'admin',
    location: 'Thanjavur Regional Office',
    address: 'Artigence Ai Hub, Technology Park, Tamil Nadu',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    createdAt: '2026-01-01T00:00:00Z',
  },
];

export const authService = {
  /**
   * Initializes local storage accounts if not yet set
   */
  initAccounts(): StoredAccount[] {
    const existing = getStorageItem<StoredAccount[] | null>(LOCAL_ACCOUNTS_KEY, null);
    if (!existing || existing.length === 0) {
      setStorageItem(LOCAL_ACCOUNTS_KEY, DEFAULT_ACCOUNTS);
      return DEFAULT_ACCOUNTS;
    }
    return existing;
  },

  getCurrentUser(): User | null {
    return getStorageItem<User | null>(USER_STORAGE_KEY, null);
  },

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  },

  hasRole(role: UserRole): boolean {
    const current = this.getCurrentUser();
    return current?.role === role;
  },

  /**
   * Authenticate user with Email & Password
   */
  async login(credentials: LoginCredentials): Promise<AuthResult> {
    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;

    if (!email || !password) {
      return { success: false, message: 'Please enter both email address and password.' };
    }

    // 1. Try Supabase Auth if configured
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          return { success: false, message: error.message };
        }

        if (data.user) {
          // Fetch user profile from Supabase database
          const { data: profile } = await supabase
            .from('users')
            .select('*')
            .eq('id', data.user.id)
            .single();

          const userRole: UserRole = (profile?.role as UserRole) || (data.user.user_metadata?.role as UserRole) || 'customer';

          // If expected role is specified and doesn't match, decline access (except for admin users)
          if (credentials.expectedRole && credentials.expectedRole !== userRole && userRole !== 'admin') {
            await supabase.auth.signOut();
            return {
              success: false,
              message: `This account is registered as a ${userRole.toUpperCase()}, not a ${credentials.expectedRole.toUpperCase()}.`,
            };
          }

          const user: User = {
            id: data.user.id,
            email: data.user.email || email,
            name: profile?.full_name || data.user.user_metadata?.name || 'Haventra User',
            phone: profile?.phone || data.user.user_metadata?.phone,
            role: userRole,
            location: profile?.location || 'Thiruvarur',
            avatarUrl: profile?.avatar_url || data.user.user_metadata?.avatar_url,
            createdAt: data.user.created_at || new Date().toISOString(),
          };

          setStorageItem(USER_STORAGE_KEY, user);
          setStorageItem(TOKEN_STORAGE_KEY, data.session?.access_token || 'sb_active_session');
          return { success: true, user };
        }
      } catch (err: any) {
        console.warn('Supabase auth attempt failed, checking local accounts:', err.message);
      }
    }

    // 2. Local resilient account check
    const accounts = this.initAccounts();
    const account = accounts.find(a => a.email.toLowerCase() === email);

    if (!account) {
      return {
        success: false,
        message: 'No account found with this email address. Please check or sign up.',
      };
    }

    if (account.passwordHash !== hashPassword(password)) {
      return {
        success: false,
        message: 'Incorrect password. Please try again or use Forgot Password.',
      };
    }

    // Role check (allow admin accounts to authenticate smoothly from any public tab)
    if (credentials.expectedRole && credentials.expectedRole !== account.role && account.role !== 'admin') {
      return {
        success: false,
        message: `This account is registered as a ${account.role.toUpperCase()}. Please switch to the ${account.role.toUpperCase()} tab to sign in.`,
      };
    }

    const authenticatedUser: User = {
      id: account.id,
      name: account.name,
      email: account.email,
      phone: account.phone,
      role: account.role,
      location: account.location,
      address: account.address,
      weddingDate: account.weddingDate,
      avatarUrl: account.avatarUrl,
      vendorId: account.vendorId,
      createdAt: account.createdAt,
    };

    setStorageItem(USER_STORAGE_KEY, authenticatedUser);
    setStorageItem(TOKEN_STORAGE_KEY, `local_token_${Date.now()}`);
    return { success: true, user: authenticatedUser };
  },

  /**
   * Register a new user
   */
  async signUp(credentials: SignUpCredentials): Promise<AuthResult> {
    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;

    if (!email || !password || !credentials.name) {
      return { success: false, message: 'Please provide all required registration fields.' };
    }

    if (password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters long.' };
    }

    // 1. Supabase Auth signup if configured
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name: credentials.name,
              phone: credentials.phone,
              role: credentials.role,
              location: credentials.location || 'Thiruvarur',
            },
          },
        });

        if (error) {
          return { success: false, message: error.message };
        }

        if (data.user) {
          const newUser: User = {
            id: data.user.id,
            email,
            name: credentials.name,
            phone: credentials.phone,
            role: credentials.role,
            location: credentials.location || 'Thiruvarur',
            address: credentials.address,
            weddingDate: credentials.weddingDate,
            createdAt: new Date().toISOString(),
          };

          setStorageItem(USER_STORAGE_KEY, newUser);
          setStorageItem(TOKEN_STORAGE_KEY, data.session?.access_token || 'sb_active_session');
          return { success: true, user: newUser };
        }
      } catch (err: any) {
        console.warn('Supabase signup fallback to local account manager:', err.message);
      }
    }

    // 2. Local resilient account registration
    const accounts = this.initAccounts();
    const existing = accounts.find(a => a.email.toLowerCase() === email);
    if (existing) {
      return { success: false, message: 'An account with this email address already exists. Please sign in.' };
    }

    const newAccount: StoredAccount = {
      id: `user-${Date.now()}`,
      email,
      passwordHash: hashPassword(password),
      name: credentials.name,
      phone: credentials.phone,
      role: credentials.role,
      location: credentials.location || 'Thiruvarur',
      address: credentials.address,
      weddingDate: credentials.weddingDate,
      vendorId: credentials.role === 'vendor' ? `vendor-${Date.now()}` : undefined,
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(credentials.name)}`,
      createdAt: new Date().toISOString(),
    };

    setStorageItem(LOCAL_ACCOUNTS_KEY, [...accounts, newAccount]);

    const newUser: User = {
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      phone: newAccount.phone,
      role: newAccount.role,
      location: newAccount.location,
      address: newAccount.address,
      weddingDate: newAccount.weddingDate,
      vendorId: newAccount.vendorId,
      avatarUrl: newAccount.avatarUrl,
      createdAt: newAccount.createdAt,
    };

    setStorageItem(USER_STORAGE_KEY, newUser);
    setStorageItem(TOKEN_STORAGE_KEY, `local_token_${Date.now()}`);
    return { success: true, user: newUser };
  },

  /**
   * Request password reset
   */
  async forgotPassword(email: string): Promise<AuthResult> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      return { success: false, message: 'Please enter your account email address.' };
    }

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) return { success: false, message: error.message };
        return {
          success: true,
          message: 'Password reset instructions have been sent to your email address.',
        };
      } catch (err: any) {
        console.warn('Supabase resetPassword error:', err.message);
      }
    }

    const accounts = this.initAccounts();
    const account = accounts.find(a => a.email.toLowerCase() === cleanEmail);
    if (!account) {
      return { success: false, message: 'No registered Haventra account found with this email.' };
    }

    return {
      success: true,
      message: `Password reset link sent to ${cleanEmail}. Check your inbox or use default demo credentials.`,
    };
  },

  /**
   * Update current user profile fields (excluding email)
   */
  updateProfile(updates: Partial<Omit<User, 'id' | 'email' | 'role'>>): User {
    const current = this.getCurrentUser();
    if (!current) throw new Error('No authenticated user session');

    const updated: User = { ...current, ...updates };
    setStorageItem(USER_STORAGE_KEY, updated);

    // Update in local accounts list
    const accounts = this.initAccounts();
    const idx = accounts.findIndex(a => a.id === current.id);
    if (idx >= 0) {
      accounts[idx] = { ...accounts[idx], ...updates };
      setStorageItem(LOCAL_ACCOUNTS_KEY, accounts);
    }

    // Sync to Supabase if configured
    if (isSupabaseConfigured) {
      supabase
        .from('users')
        .update({
          full_name: updated.name,
          phone: updated.phone || null,
          location: updated.location || null,
          avatar_url: updated.avatarUrl || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', updated.id)
        .then(({ error }) => {
          if (error) console.warn('Supabase profile update notice:', error.message);
        });
    }

    return updated;
  },

  /**
   * Quick role switch helper for testing / development
   */
  quickSwitchRole(role: UserRole): User {
    const accounts = this.initAccounts();
    const matched = accounts.find(a => a.role === role) || DEFAULT_ACCOUNTS.find(a => a.role === role)!;
    const user: User = {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      phone: matched.phone,
      role: matched.role,
      location: matched.location,
      address: matched.address,
      weddingDate: matched.weddingDate,
      avatarUrl: matched.avatarUrl,
      vendorId: matched.vendorId,
      createdAt: matched.createdAt,
    };
    setStorageItem(USER_STORAGE_KEY, user);
    setStorageItem(TOKEN_STORAGE_KEY, `quick_${role}_${Date.now()}`);
    return user;
  },

  /**
   * Log out current session
   */
  async logout(): Promise<void> {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn('Supabase signOut notice:', e);
      }
    }
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  },

  subscribe(callback: (user: User | null) => void): () => void {
    return subscribeStorage(USER_STORAGE_KEY, callback);
  }
};
