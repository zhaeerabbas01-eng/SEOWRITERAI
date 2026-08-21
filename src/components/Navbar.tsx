import React, { useState } from 'react';
import {
  Sparkles,
  Zap,
  CreditCard,
  PlusCircle,
  CheckCircle2,
  ChevronDown,
  Building2,
  Search,
  Menu,
  X,
  ShieldCheck,
  User as UserIcon,
  TrendingUp,
} from 'lucide-react';
import { User, Workspace } from '../types';
import { firebaseService } from '../services/firebase';

interface NavbarProps {
  user: User;
  activeWorkspace: Workspace;
  workspaces: Workspace[];
  onSelectWorkspace: (id: string) => void;
  onOpenPricing: () => void;
  onOpenAuth?: () => void;
  onNewArticle: () => void;
  currentView: string;
  onNavigate: (view: string) => void;
  isMobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeWorkspace,
  workspaces,
  onSelectWorkspace,
  onOpenPricing,
  onOpenAuth,
  onNewArticle,
  currentView,
  onNavigate,
  isMobileMenuOpen = false,
  onToggleMobileMenu,
}) => {
  const [showWsMenu, setShowWsMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const isAdmin = firebaseService.isAdmin(user.email) || user.role === 'admin';
  const freeUsed = user.freeArticlesUsed || 0;
  const freeRemaining = Math.max(0, 2 - freeUsed);

  // User initials
  const initials = user.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'US';

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-3 sm:px-6 md:px-8 flex items-center justify-between sticky top-0 z-40">
      {/* Brand, Mobile Hamburger & Workspace Switcher */}
      <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
        {/* Mobile Hamburger Menu Toggle */}
        <button
          onClick={onToggleMobileMenu}
          aria-label="Toggle Navigation Menu"
          className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors focus:outline-none"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <button
          onClick={() => onNavigate('generator')}
          className="flex items-center gap-2 text-left group focus:outline-none"
        >
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-xs group-hover:bg-indigo-700 transition-colors flex-shrink-0">
            <div className="w-3.5 h-3.5 border-2 border-white rounded-xs transform rotate-45"></div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
              ContentForge<span className="text-indigo-600">AI</span>
            </span>
          </div>
        </button>

        {/* Free Quota / Admin Status Pill */}
        {isAdmin ? (
          <button
            onClick={() => onNavigate('admin')}
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-300 text-amber-800 text-[10px] font-black rounded-md uppercase tracking-wider shadow-2xs hover:bg-amber-100 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>Master Admin</span>
          </button>
        ) : (
          <button
            onClick={onOpenPricing}
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-bold rounded-md uppercase tracking-wider shadow-2xs hover:bg-indigo-100 transition-colors"
          >
            <Zap className="w-3 h-3 text-indigo-600" />
            <span>{freeRemaining > 0 ? `${freeRemaining}/2 Free Articles Left` : `Credits: ${user.credits || 0}`}</span>
          </button>
        )}

        {/* Analytics Quick Link */}
        <button
          onClick={() => onNavigate('analytics')}
          className={`hidden sm:flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
            currentView === 'analytics' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
          <span>Analytics</span>
        </button>
      </div>

      {/* Right Controls: Search bar & User Avatar */}
      <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
        {/* Search documents input */}
        <div className="relative hidden md:block">
          <input
            type="text"
            placeholder="Search documents..."
            onClick={() => onNavigate('documents')}
            className="pl-9 pr-4 py-1.5 bg-slate-100 border-none rounded-full text-xs w-36 lg:w-56 focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-800 placeholder-slate-400 cursor-pointer"
            readOnly
          />
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
        </div>

        {/* Pricing / Upgrade Trigger */}
        <button
          onClick={onOpenPricing}
          className="hidden sm:inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors shadow-2xs"
        >
          <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
          <span>Plans</span>
        </button>

        {/* Quick New Article Button */}
        <button
          onClick={onNewArticle}
          className="inline-flex items-center space-x-1 sm:space-x-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span className="hidden xs:inline sm:inline">New Article</span>
          <span className="xs:hidden sm:hidden text-[11px]">New</span>
        </button>

        {/* User initials avatar & Auth dropdown */}
        <div className="relative">
          {!user.email || user.id === 'usr_guest' ? (
            <button
              onClick={() => {
                if (onOpenAuth) onOpenAuth();
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition-all border border-indigo-200 shadow-2xs cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5 text-indigo-600" />
              <span>Sign In / Register</span>
            </button>
          ) : (
            <button
              onClick={() => {
                if (onOpenAuth) onOpenAuth();
                else setShowUserMenu(!showUserMenu);
              }}
              className="flex items-center gap-1.5 pl-2 border-l border-slate-200 group focus:outline-none cursor-pointer"
            >
              <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs transition-all ${
                isAdmin ? 'bg-amber-100 border-amber-300 text-amber-900' : 'bg-indigo-100 border-indigo-200 text-indigo-700'
              }`}>
                {initials}
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-slate-600" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
