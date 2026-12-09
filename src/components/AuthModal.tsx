import React, { useEffect, useState } from 'react';
import { Lock, Mail, ShieldCheck, UserPlus, X } from 'lucide-react';
import { api, setAuthToken } from '../lib/api.ts';
import type { PublicUser, UserRole } from '../types.ts';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'login' | 'register';
  adminConfigured: boolean;
  envPasscodeActive: boolean;
  onClose: () => void;
  onAuthenticated: (user: PublicUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  adminConfigured,
  envPasscodeActive,
  onClose,
  onAuthenticated,
}) => {
  const needsAdminClaim = !adminConfigured && !envPasscodeActive;
  const [mode, setMode] = useState<'claim' | 'login' | 'register'>(
    needsAdminClaim && initialMode === 'login' ? 'claim' : initialMode,
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (needsAdminClaim && initialMode === 'login') {
      setMode('claim');
    } else {
      setMode(initialMode);
    }
  }, [isOpen, initialMode, needsAdminClaim]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'claim') {
        const res = await api.claimAdmin({ fullName, email, password });
        setAuthToken(res.token);
        onAuthenticated(res.user);
      } else if (mode === 'register') {
        const res = await api.register({ fullName, email, password, role });
        setAuthToken(res.token);
        onAuthenticated(res.user);
      } else {
        const res = await api.login({ email, password });
        setAuthToken(res.token);
        onAuthenticated(res.user);
      }
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div>
            <h2 id="auth-modal-title" className="text-lg font-bold text-slate-900">
              {mode === 'claim'
                ? 'First-Run Admin Setup'
                : mode === 'register'
                  ? 'Create Academic Account'
                  : 'Sign In to Portal'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {mode === 'claim'
                ? 'Set the primary administrator credentials to unlock the dashboard.'
                : mode === 'register'
                  ? 'Register as a faculty member or student.'
                  : 'Access student records, attendance, grades, and fees.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors"
            aria-label="Close authentication modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pt-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {needsAdminClaim && (
              <button
                type="button"
                onClick={() => {
                  setMode('claim');
                  setError('');
                }}
                className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'claim' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Admin Setup
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'login' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'register' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {mode === 'claim' && (
            <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900 leading-relaxed">
              This workspace has no administrator yet. Choose your admin email and password below to claim full portal
              access with sample student, teacher, attendance, exam, and fee records ready to explore.
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          {(mode === 'claim' || mode === 'register') && (
            <div>
              <label htmlFor="auth-fullname" className="block text-xs font-medium text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                id="auth-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. Jordan Mercer"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@institution.edu"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label htmlFor="auth-role" className="block text-xs font-medium text-slate-700 mb-1.5">
                Account Role
              </label>
              <select
                id="auth-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher / Faculty</option>
                {needsAdminClaim && <option value="admin">Administrator</option>}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="auth-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
          >
            {mode === 'claim' ? (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>{submitting ? 'Setting Up...' : 'Claim Admin & Enter Dashboard'}</span>
              </>
            ) : mode === 'register' ? (
              <>
                <UserPlus className="w-4 h-4" />
                <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
