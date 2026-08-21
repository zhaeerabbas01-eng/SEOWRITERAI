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
  CreditCard,
  History,
  TrendingUp,
  AlertTriangle,
  Building,
  LogOut,
  RefreshCw,
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { User as UserType, CreditTransaction } from '../types';
import { firebaseService, ADMIN_EMAILS, ADMIN_DEFAULT_PASSWORD } from '../services/firebase';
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
  const [activeTab, setActiveTab] = useState<'profile' | 'signin' | 'signup' | 'admin'>(
    isLoggedIn ? 'profile' : 'signin'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const logged = currentUser && currentUser.email && currentUser.id !== 'usr_guest';
      setActiveTab(logged ? 'profile' : 'signin');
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
      // Re-sync latest from Firebase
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

  const handleAdminQuickFill = () => {
    setActiveTab('admin');
    setEmail('zhaeerabbas01@gmail.com');
    setPassword(ADMIN_DEFAULT_PASSWORD);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const isAdmin = ADMIN_EMAILS.includes(cleanEmail);

    if (activeTab === 'admin') {
      if (!isAdmin) {
        setError('Unauthorized: Only zhaeerabbas01@gmail.com has master administrative access.');
        return;
      }
      if (password !== ADMIN_DEFAULT_PASSWORD) {
        setError('Incorrect administrator password.');
        return;
      }

      const adminUser: UserType = {
        id: 'usr_admin_master',
        name: 'MUHAMMAD USMAN ZAHEER (Admin)',
        email: cleanEmail,
        role: 'admin',
        freeArticlesUsed: 0,
        freeArticlesLimit: 2,
        credits: 9999,
        plan: 'Master Administrator',
      };

      storage.setUser(adminUser);
      onUserChanged(adminUser);
      confetti({ particleCount: 50, spread: 60 });
      setSuccessMsg('Authenticated successfully as Master Administrator!');
      setTimeout(() => {
        onClose();
      }, 900);
      return;
    }

    // Standard User Sign In / Sign Up
    if (!cleanEmail) {
      setError('Please provide a valid email address.');
      return;
    }

    const newUser: UserType = {
      id: 'usr_' + Math.random().toString(36).substring(2, 9),
      name: name || cleanEmail.split('@')[0],
      email: cleanEmail,
      role: isAdmin ? 'admin' : 'user',
      freeArticlesUsed: 0,
      freeArticlesLimit: 2,
      credits: isAdmin ? 9999 : 0,
      plan: isAdmin ? 'Master Administrator' : 'Free Trial (2 Articles)',
    };

    try {
      const profile = await firebaseService.getUserProfile(newUser.id, cleanEmail, newUser.name);
      storage.setUser(profile);
      onUserChanged(profile);
      confetti({ particleCount: 40, spread: 50 });
      setSuccessMsg(activeTab === 'signup' ? 'Account created! You have 2 Free Articles.' : 'Signed in successfully!');
      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err) {
      storage.setUser(newUser);
      onUserChanged(newUser);
      onClose();
    }
  };

  const handleSignOut = () => {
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
    setActiveTab('signin');
    onClose();
  };

  const isAdmin = firebaseService.isAdmin(currentUser.email) || currentUser.role === 'admin';
  const freeUsed = currentUser.freeArticlesUsed || 0;
  const freeLimit = currentUser.freeArticlesLimit || 2;
  const freeRemaining = Math.max(0, freeLimit - freeUsed);
  const paidCredits = currentUser.credits || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl p-5 sm:p-7 max-w-lg w-full border border-slate-200 shadow-2xl relative space-y-5 my-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3">
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold shadow-xs ${
            isAdmin ? 'bg-amber-100 text-amber-800' : 'bg-indigo-50 text-indigo-600'
          }`}>
            {activeTab === 'profile' ? (
              <UserIcon className="w-5 h-5" />
            ) : activeTab === 'admin' ? (
              <ShieldCheck className="w-6 h-6 text-amber-700" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 leading-tight">
              {activeTab === 'profile'
                ? 'User Profile & Credit Dashboard'
                : activeTab === 'admin'
                ? 'Master Admin Authentication'
                : activeTab === 'signup'
                ? 'Create ContentForge Account'
                : 'Account Sign In'}
            </h2>
            <p className="text-xs text-slate-500">
              {activeTab === 'profile'
                ? 'Real-time daily usage, trial quota, and active plan credits'
                : activeTab === 'admin'
                ? 'Authorized access for zhaeerabbas01@gmail.com'
                : 'Access 1-Click Generator, SEO Optimizer & 2 Free Articles'}
            </p>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
          {isLoggedIn && (
            <button
              type="button"
              onClick={() => {
                setActiveTab('profile');
                setError('');
                loadUserAnalysis();
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1 ${
                activeTab === 'profile' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Profile & Usage</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setActiveTab('signin');
              setError('');
            }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'signin' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isLoggedIn ? 'Switch Account' : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('signup');
              setError('');
            }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'signup' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign Up (2 Free)
          </button>

          <button
            type="button"
            onClick={handleAdminQuickFill}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1 ${
              activeTab === 'admin' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>Admin</span>
          </button>
        </div>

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

        {/* TAB 1: User Profile & Credit Usage Analytics */}
        {activeTab === 'profile' && isLoggedIn ? (
          <div className="space-y-4">
            {/* Account Card */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs ${
                    isAdmin ? 'bg-amber-100 text-amber-900' : 'bg-indigo-100 text-indigo-700'
                  }`}>
                    {currentUser.name
                      ? currentUser.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                      : 'US'}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{currentUser.name || 'Account User'}</h4>
                    <p className="text-xs text-slate-500 font-mono">{currentUser.email}</p>
                  </div>
                </div>

                <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                  isAdmin
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : (currentUser.plan || '').toLowerCase().includes('pending')
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}>
                  {isAdmin ? 'Master Admin' : currentUser.plan || 'Free Trial'}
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
                      <span className={`font-mono font-bold text-xs ${
                        tx.amount > 0 ? 'text-emerald-600' : 'text-slate-600'
                      }`}>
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

            {/* Quick Actions */}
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
          /* Sign In / Sign Up / Admin Auth Form */
          <div className="space-y-4">
            {/* Free Trial Banner */}
            {activeTab !== 'admin' && (
              <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-900 space-y-1">
                <div className="font-bold flex items-center space-x-1.5 text-indigo-950">
                  <Zap className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Free Trial: 2 Free Articles Included</span>
                </div>
                <p className="text-[11px] text-indigo-700 leading-snug">
                  Every user gets <strong>2 free full-length articles</strong>. To continue generating afterward, submit payment via <strong>NayaPay / Direct Bank</strong> for immediate Admin approval.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {activeTab === 'signup' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Usman Zaheer"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:border-indigo-600 outline-none"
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
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:border-indigo-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {activeTab === 'admin' ? 'Master Admin Password (9022#Ali)' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:border-indigo-600 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 text-white shadow-sm transition-all ${
                  activeTab === 'admin'
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                <span>
                  {activeTab === 'admin'
                    ? 'Login as Master Admin'
                    : activeTab === 'signup'
                    ? 'Claim 2 Free Articles & Start'
                    : 'Sign In'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Quick Fill Master Admin */}
            {activeTab !== 'admin' && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-800">Master Admin Portal</span>
                  <p className="text-[10px] text-slate-500">zhaeerabbas01@gmail.com</p>
                </div>
                <button
                  type="button"
                  onClick={handleAdminQuickFill}
                  className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold text-[11px] transition-colors"
                >
                  Autofill Admin
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
