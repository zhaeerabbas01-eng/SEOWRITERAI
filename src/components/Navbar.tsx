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
} from 'lucide-react';
import { User, Workspace } from '../types';

interface NavbarProps {
  user: User;
  activeWorkspace: Workspace;
  workspaces: Workspace[];
  onSelectWorkspace: (id: string) => void;
  onOpenPricing: () => void;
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
  onNewArticle,
  currentView,
  onNavigate,
  isMobileMenuOpen = false,
  onToggleMobileMenu,
}) => {
  const [showWsMenu, setShowWsMenu] = useState(false);

  // User initials
  const initials = user.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'AI';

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

        {/* Status pill from High Density Theme */}
        <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[10px] font-bold rounded-md uppercase tracking-wider shadow-2xs">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
          Neural Core Active
        </span>

        {/* Workspace Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowWsMenu(!showWsMenu)}
            className="hidden sm:flex items-center space-x-1.5 sm:space-x-2 px-2 sm:px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
          >
            <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="max-w-[80px] sm:max-w-[120px] truncate">{activeWorkspace.name}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          </button>

          {showWsMenu && (
            <div className="absolute left-0 mt-1.5 w-60 rounded-xl bg-white border border-slate-200 shadow-xl py-2 z-50 animate-in fade-in">
              <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Workspaces
              </div>
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => {
                    onSelectWorkspace(ws.id);
                    setShowWsMenu(false);
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between text-xs hover:bg-slate-50 ${
                    ws.id === activeWorkspace.id
                      ? 'text-indigo-600 font-semibold bg-indigo-50/60'
                      : 'text-slate-700'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <Building2 className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
                    <span className="truncate">{ws.name}</span>
                  </div>
                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                    {ws.planId || 'free'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Controls: Search bar & User Avatar */}
      <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
        {/* Search documents input */}
        <div className="relative hidden md:block">
          <input
            type="text"
            placeholder="Search documents..."
            onClick={() => onNavigate('documents')}
            className="pl-9 pr-4 py-1.5 bg-slate-100 border-none rounded-full text-xs w-40 lg:w-64 focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-800 placeholder-slate-400 cursor-pointer"
            readOnly
          />
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
        </div>

        {/* Quick New Article Button */}
        <button
          onClick={onNewArticle}
          className="inline-flex items-center space-x-1 sm:space-x-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span className="hidden xs:inline sm:inline">New Article</span>
          <span className="xs:hidden sm:hidden text-[11px]">New</span>
        </button>

        {/* User initials avatar from High Density Theme */}
        <div className="flex items-center gap-2 sm:gap-3 border-l pl-2 sm:pl-4 border-slate-200">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-xs">
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
};
