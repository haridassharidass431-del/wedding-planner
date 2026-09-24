import React, { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/auth';
import { ShieldAlert, LogIn, Store, User as UserIcon } from 'lucide-react';
import { AuthModal } from './AuthModal';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { user, role, isAuthenticated } = useAuth();
  const location = useLocation();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // 1. Not Authenticated
  if (!isAuthenticated || !user || !role) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-3xl border border-plum-100 shadow-xl text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-plum-50 text-plum-900 flex items-center justify-center mx-auto border border-plum-200">
          <LogIn className="w-8 h-8" />
        </div>
        <div>
          <h3 className="font-display font-bold text-2xl text-slate-900">Sign In Required</h3>
          <p className="text-sm text-slate-600 mt-2">
            This section is protected. Please sign in to access your wedding planner portal.
          </p>
        </div>
        <button
          onClick={() => setAuthModalOpen(true)}
          className="w-full py-3.5 px-4 bg-plum-900 hover:bg-plum-950 text-white font-bold text-sm rounded-xl transition-all shadow-md active:scale-95"
        >
          Sign In Now
        </button>

        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          defaultRole={allowedRoles[0]}
        />
      </div>
    );
  }

  // 2. Role Not Permitted
  if (!allowedRoles.includes(role)) {
    return (
      <div className="max-w-lg mx-auto my-16 p-8 bg-white rounded-3xl border border-rose-100 shadow-xl text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold uppercase mb-2">
            Access Restricted
          </div>
          <h3 className="font-display font-bold text-2xl text-slate-900">
            {role.toUpperCase()} Role Unauthorized
          </h3>
          <p className="text-sm text-slate-600 mt-2 max-w-sm mx-auto">
            You are signed in as a <strong className="text-plum-950">{role.toUpperCase()}</strong>. 
            This portal is restricted strictly to {allowedRoles.map(r => r.toUpperCase()).join(' or ')} accounts.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-left space-y-2">
          <div className="flex justify-between font-semibold text-slate-700">
            <span>Current Session:</span>
            <span className="text-plum-900 font-mono">{user.email}</span>
          </div>
          <div className="flex justify-between font-semibold text-slate-700">
            <span>Required Role:</span>
            <span className="text-emerald-700">{allowedRoles.join(', ')}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => setAuthModalOpen(true)}
            className="px-5 py-2.5 bg-plum-900 hover:bg-plum-950 text-white font-semibold text-xs rounded-xl shadow transition-all"
          >
            Switch to {allowedRoles[0].toUpperCase()} Account
          </button>
          <button
            onClick={() => window.history.back()}
            className="px-5 py-2.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-xs rounded-xl transition-all"
          >
            Go Back
          </button>
        </div>

        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          defaultRole={allowedRoles[0]}
        />
      </div>
    );
  }

  // Authorized
  return <>{children}</>;
};
