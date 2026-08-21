import React, { useState, useEffect } from 'react';
import {
  User as UserIcon,
  Lock,
  Mail,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Zap,
  X,
  ArrowRight,
  History,
  AlertTriangle,
  LogOut,
  RefreshCw,
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { User as UserType, CreditTransaction } from '../types';
import { firebaseService } from '../services/firebase';
import { storage } from '../services/storage';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserType;
  onUserChanged: (user: UserType) => void;
  onOpenPricing?: () => void;
  workspaceId?: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserChanged,
  onOpenPricing,
  workspaceId,
}) => {
  const isLoggedIn = currentUser && currentUser.email && currentUser.id !== 'usr_guest';
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [showProfileTab, setShowProfileTab] = useState(isLoggedIn);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const logged = currentUser && currentUser.email && currentUser.id !== 'usr_guest';
      setShowProfileTab(logged);
      setError('');
      setSuccessMsg('');
      if (logged) {
        loadUserAnalysis();
      }
    }
  }, [isOpen, currentUser]);

  const loadUserAnalysis = async () => {
    setIsLoadingProfile(true);
    try {
      if (workspaceId) {
        const txs = storage.getCreditTransactions(workspaceId);
        setTransactions(txs);
      }
      if (currentUser.id && currentUser.email) {
        const profile = await firebaseService.getUserProfile(
          currentUser.id,
          currentUser.email,
          currentUser.name
        );
        if (profile) {
          storage.setUser(profile);
          onUserChanged(profile);
        }
      }
    } catch (err) {
      console.error('Failed to sync profile analysis:', err);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setError('');
    setSuccessMsg('');
    setIsLoading(true);
    try {
      const user = await firebaseService.signInWithGoogle();
      storage.setUser(user);
      onUserChanged(user);
      confetti({ particleCount: 50, spread: 60 });
      const isAdmin = firebaseService.isAdmin(user.email);
      setSuccessMsg(isAdmin ? 'Welcome Master Admin! Logged in with Google.' : 'Signed in with Google! 2 Free Articles ready.');
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error('Google Sign-in failed:', err);
      setError(err.message || 'Google sign-in was closed or failed. Please enter your email and password below.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please provide a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsLoading(true);
    try {
      const user = await firebaseService.loginUnified(
        cleanEmail,
        password,
        authMode === 'signup',
        name.trim() || undefined
      );

      storage.setUser(user);
      onUserChanged(user);
      confetti({ particleCount: 50, spread: 60 });

      const isAdmin = user.role === 'admin' || firebaseService.isAdmin(user.email);
      if (isAdmin) {
        setSuccessMsg('Authenticated successfully as Master Administrator!');
      } else if (authMode === 'signup') {
        setSuccessMsg('Account created successfully! You have 2 Free Articles.');
      } else {
        setSuccessMsg('Signed in successfully!');
      }

      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    await firebaseService.signOutUser();
    const defaultGuest: UserType = {
      id: 'usr_guest',
      name: 'Guest User',
      email: 'guest@example.com',
      role: 'user',
      freeArticlesUsed: 0,
      freeArticlesLimit: 2,
      credits: 0,
      plan: 'Free Trial',
    };
    storage.setUser(defaultGuest);
    onUserChanged(defaultGuest);
    setShowProfileTab(false);
    setAuthMode('signin');
    onClose();
  };

  const isCurrentAdmin = firebaseService.isAdmin(currentUser.email) || currentUser.role === 'admin';
  const freeUsed = currentUser.freeArticlesUsed || 0;
  const freeLimit = currentUser.freeArticlesLimit || 2;
  const freeRemaining = Math.max(0, freeLimit - freeUsed);
  const paidCredits = currentUser.credits || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl p-5 sm:p-7 max-w-lg w-full border border-slate-200 shadow-2xl relative space-y-5 my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          type="button"
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold shadow-xs ${
              isCurrentAdmin ? 'bg-amber-100 text-amber-800' : 'bg-indigo-50 text-indigo-600'
            }`}
          >
            {showProfileTab ? (
              <UserIcon className="w-5 h-5" />
            ) : isCurrentAdmin ? (
              <ShieldCheck className="w-6 h-6 text-amber-700" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 leading-tight">
              {showProfileTab
                ? 'User Profile & Credit Dashboard'
                : authMode === 'signup'
                ? 'Create ContentForge Account'
                : 'Account Sign In'}
            </h2>
            <p className="text-xs text-slate-500">
              {showProfileTab
                ? 'Real-time daily usage, trial quota, and active plan credits'
                : 'Sign in with Google or your Email to access 1-Click Generator & Free Articles'}
            </p>
          </div>
        </div>

        {/* If logged in: Toggle between Profile and Auth Switch */}
        {isLoggedIn && (
          <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
            <button
              type="button"
              onClick={() => {
                setShowProfileTab(true);
                setError('');
                loadUserAnalysis();
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1 ${
                showProfileTab ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Current Profile</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowProfileTab(false);
                setError('');
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                !showProfileTab ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Switch / Login Another Account
            </button>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 flex items-center space-x-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* VIEW 1: Logged-in Profile Details */}
        {showProfileTab && isLoggedIn ? (
          <div className="space-y-4">
            {/* Account Card */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs overflow-hidden ${
                      isCurrentAdmin ? 'bg-amber-100 text-amber-900' : 'bg-indigo-100 text-indigo-700'
                    }`}
                  >
                    {currentUser.avatarUrl && currentUser.avatarUrl.startsWith('http') ? (
                      <img src={currentUser.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      (currentUser.name || 'US').slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{currentUser.name || 'Account User'}</h4>
                    <p className="text-xs text-slate-500 font-mono">{currentUser.email}</p>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                    isCurrentAdmin
                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {isCurrentAdmin ? 'Master Admin' : currentUser.plan || 'Free Trial'}
                </span>
              </div>
            </div>

            {/* Credit Breakdown Grid */}
            <div className="grid grid-cols-2 gap-3">
              {/* Free Trial Quota Box */}
              <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-indigo-900 flex items-center space-x-1">
                    <Zap className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Free Trial</span>
                  </span>
                  <span className="text-[10px] font-extrabold text-indigo-700">
                    {freeUsed >= 2 ? 'Exhausted' : `${freeRemaining} Left`}
                  </span>
                </div>
                <div className="flex items-baseline space-x-1">
                  <span className="text-2xl font-black text-indigo-950 font-mono">{freeUsed}</span>
                  <span className="text-xs text-indigo-700 font-medium">/ 2 Articles Used</span>
                </div>
                <div className="w-full bg-indigo-200 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full transition-all"
                    style={{ width: `${Math.min(100, (freeUsed / 2) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Paid Credits Box */}
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-emerald-950 flex items-center space-x-1">
                    <Award className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Paid Credits</span>
                  </span>
                  <span className="text-[10px] font-extrabold text-emerald-800">
                    {paidCredits > 0 ? 'Active' : '0 Available'}
                  </span>
                </div>
                <div className="flex items-baseline space-x-1">
                  <span className="text-2xl font-black text-emerald-950 font-mono">{paidCredits}</span>
                  <span className="text-xs text-emerald-800 font-medium">Articles Ready</span>
                </div>
                <p className="text-[10px] text-emerald-700">
                  {paidCredits > 0 ? 'Approved by Admin' : 'Submit NayaPay to get credits'}
                </p>
              </div>
            </div>

            {/* Daily Usage History & Recent Activity */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-800">
                  <History className="w-4 h-4 text-indigo-600" />
                  <span>Recent Credit & Article Activity</span>
                </div>
                <button
                  type="button"
                  onClick={loadUserAnalysis}
                  className="text-slate-400 hover:text-slate-700 p-1"
                  title="Refresh Log"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingProfile ? 'animate-spin' : ''}`} />
                </button>
              </div>

              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {transactions.length > 0 ? (
                  transactions.slice(0, 5).map((tx) => (
                    <div
                      key={tx.id}
                      className="p-2 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-800 block text-[11px]">{tx.reason}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <span
                        className={`font-mono font-bold text-xs ${
                          tx.amount > 0 ? 'text-emerald-600' : 'text-slate-600'
                        }`}
                      >
                        {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-3 rounded-xl bg-white border border-slate-100 text-center text-xs text-slate-500">
                    {freeUsed > 0
                      ? `${freeUsed} free trial article(s) generated today`
                      : 'No articles generated yet. Ready to start!'}
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  if (onOpenPricing) onOpenPricing();
                  onClose();
                }}
                className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-1.5"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Buy Credits / Upgrade (NayaPay)</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 font-bold text-xs transition-colors flex items-center space-x-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          /* VIEW 2: UNIFIED AUTHENTICATION (Google + Email/Password for both User & Admin) */
          <div className="space-y-4">
            {/* 1-Click Google Sign-In Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-2xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 bg-white text-slate-800 font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-3 cursor-pointer"
            >
              {/* Google G Logo SVG */}
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Divider */}
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Or with email & password
              </span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            {/* Standard Manual Login Form (Used by all Users & Admins) */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Usman Zaheer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-indigo-600 outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="name@company.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 text-xs font-medium outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 text-xs font-medium outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all cursor-pointer"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>
                      {authMode === 'signup' ? 'Claim 2 Free Articles & Create Account' : 'Sign In'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Switch between Sign In / Sign Up */}
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
                  setError('');
                }}
                className="text-xs text-slate-600 hover:text-indigo-600 font-semibold"
              >
                {authMode === 'signin' ? (
                  <span>
                    Don't have an account? <strong className="text-indigo-600 underline">Sign Up (2 Free Articles)</strong>
                  </span>
                ) : (
                  <span>
                    Already have an account? <strong className="text-indigo-600 underline">Sign In</strong>
                  </span>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
