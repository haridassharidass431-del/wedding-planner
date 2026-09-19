import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { UserRole } from '../../types/auth';
import { useAuth } from '../../context/AuthContext';
import { User, Store, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: UserRole;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultRole = 'customer'
}) => {
  const { role: currentRole, switchRole, login } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>(defaultRole);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const navigate = useNavigate();

  const handleRoleQuickLogin = (role: UserRole) => {
    switchRole(role);
    onClose();
    if (role === 'vendor') {
      navigate('/vendor');
    } else if (role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/profile');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email || `${selectedRole}@haventra.test`, selectedRole, name || undefined);
    onClose();
    if (selectedRole === 'vendor') {
      navigate('/vendor');
    } else if (selectedRole === 'admin') {
      navigate('/admin');
    } else {
      navigate('/profile');
    }
  };

  const roleCards = [
    {
      role: 'customer' as UserRole,
      title: 'Customer',
      icon: User,
      desc: 'Browse wedding & party halls, check dates, send booking enquiries & save favorites.',
      badgeColor: 'bg-plum-100 text-plum-900 border-plum-200',
      activeBorder: 'border-plum-600 bg-plum-50/50',
    },
    {
      role: 'vendor' as UserRole,
      title: 'Wedding Vendor',
      icon: Store,
      desc: 'Manage venue profile, update pricing, view customer enquiries & mark date calendar.',
      badgeColor: 'bg-gold-100 text-gold-900 border-gold-200',
      activeBorder: 'border-gold-600 bg-gold-50/50',
    },
    {
      role: 'admin' as UserRole,
      title: 'Platform Admin',
      icon: ShieldCheck,
      desc: 'Supervise demo vendors (Add/Edit/Delete), monitor bookings, manage categories & locations.',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-200',
      activeBorder: 'border-emerald-600 bg-emerald-50/50',
    }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Haventra Account Portal"
      subtitle="Select your persona to test the platform as a Customer, Vendor, or Admin"
      maxWidth="lg"
    >
      <div className="space-y-6">
        {/* Role Selector Grid */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Select Account Role
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {roleCards.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedRole === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => setSelectedRole(item.role)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all relative flex flex-col justify-between ${
                    isSelected ? item.activeBorder : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-xl ${item.badgeColor} border`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-5 h-5 text-plum-700 flex-shrink-0" />
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 mb-1">{item.title}</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{item.desc}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100/80">
                    <span 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRoleQuickLogin(item.role);
                      }}
                      className="text-[11px] font-semibold text-plum-700 hover:text-plum-900 inline-flex items-center gap-1 hover:underline"
                    >
                      Quick Login →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Sign In / Sign Up Form */}
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80">
          <div className="flex items-center justify-between mb-4">
            <h5 className="font-bold text-sm text-slate-900">
              {isSignUp ? `Create ${selectedRole.toUpperCase()} Account` : `Sign In as ${selectedRole.toUpperCase()}`}
            </h5>
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-xs text-plum-700 hover:text-plum-900 font-semibold underline"
            >
              {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name / Business Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Meenakshi Sundaram"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-plum-600 focus:border-transparent"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={`${selectedRole}.demo@haventra.test`}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-plum-600 focus:border-transparent"
              />
              <span className="text-[11px] text-slate-400">Leave blank to use default demo test credentials.</span>
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-2.5 px-4 bg-plum-900 hover:bg-plum-950 text-white text-sm font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <span>{isSignUp ? 'Create Account & Enter' : `Sign In as ${selectedRole.toUpperCase()}`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Current status note */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <span>Active Role: <strong className="text-plum-900 capitalize">{currentRole}</strong></span>
          <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
            Mock Auth Service • Supabase Ready
          </span>
        </div>
      </div>
    </Modal>
  );
};
