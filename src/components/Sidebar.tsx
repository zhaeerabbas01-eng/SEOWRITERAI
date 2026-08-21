import React from 'react';
import {
  Sparkles,
  Layers,
  SearchCheck,
  RefreshCw,
  ShoppingBag,
  FileText,
  Mic,
  Share2,
  Zap,
  X,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react';
import { Workspace, User } from '../types';
import { firebaseService } from '../services/firebase';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  documentCount: number;
  workspace?: Workspace;
  user?: User;
  onOpenPricing?: () => void;
  onOpenAuth?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  documentCount,
  workspace,
  user,
  onOpenPricing,
  onOpenAuth,
  isOpen = false,
  onClose,
}) => {
  const isAdmin = user ? firebaseService.isAdmin(user.email) || user.role === 'admin' : false;

  const mainNavItems = [
    {
      id: 'generator',
      label: '1-Click Generator',
      icon: Sparkles,
      badge: 'Core',
    },
    {
      id: 'bulk',
      label: 'Bulk Generation',
      icon: Layers,
      badge: 'Async',
    },
    {
      id: 'seo',
      label: 'SEO Optimizer',
      icon: SearchCheck,
      badge: 'Score 0-100',
    },
    {
      id: 'analytics',
      label: 'Analytics & SERP',
      icon: TrendingUp,
      badge: 'Live',
    },
    {
      id: 'rewriter',
      label: 'SERP AI Rewriter',
      icon: RefreshCw,
    },
    {
      id: 'affiliate',
      label: 'Amazon & Affiliate',
      icon: ShoppingBag,
    },
  ];

  const toolsNavItems = [
    {
      id: 'documents',
      label: 'Document Library',
      icon: FileText,
      count: documentCount,
    },
    {
      id: 'brand-voice',
      label: 'Brand Voice Studio',
      icon: Mic,
    },
    {
      id: 'integrations',
      label: 'WordPress & CMS Sync',
      icon: Share2,
    },
    ...(isAdmin
      ? [
          {
            id: 'admin',
            label: 'Admin Control Panel',
            icon: ShieldCheck,
            badge: 'Admin',
          },
        ]
      : []),
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    if (onClose) {
      onClose();
    }
  };

  const navContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="p-4 sm:p-5 space-y-6">
        {/* Mobile Top Header */}
        <div className="flex items-center justify-between md:hidden pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm text-slate-900">ContentForge AI</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Menu */}
        <div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2.5">
            Creation Suite
          </div>
          <nav className="space-y-1">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white font-bold shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-md font-extrabold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Workspace & Tools */}
        <div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2.5">
            Management & Settings
          </div>
          <nav className="space-y-1">
            {toolsNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white font-bold shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.count !== undefined && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                  {item.badge && item.count === undefined && (
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-md font-bold ${
                        isActive ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Credit Status Widget in Sidebar Footer */}
      <div className="p-4 border-t border-slate-200/80 bg-slate-50/50">
        <div className="bg-slate-900 rounded-2xl p-4 text-white shadow-sm space-y-3">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Plan & Quota</span>
              <span className="text-xs font-bold text-white truncate max-w-[130px] block">
                {user?.plan || 'Free Trial'}
              </span>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              (user?.credits || 0) > 0
                ? 'bg-emerald-500/20 text-emerald-300'
                : (user?.freeArticlesUsed || 0) < 2
                ? 'bg-indigo-500/20 text-indigo-300'
                : 'bg-rose-500/20 text-rose-300'
            }`}>
              {(user?.credits || 0) > 0 ? `${user?.credits} Credits` : `${Math.max(0, 2 - (user?.freeArticlesUsed || 0))}/2 Free`}
            </span>
          </div>

          <div className="text-[11px] text-slate-300 space-y-1">
            <div className="flex justify-between text-slate-400 text-[10px]">
              <span>Trial Articles:</span>
              <span className="font-mono text-slate-200">{user?.freeArticlesUsed || 0}/2 used</span>
            </div>
            <div className="flex justify-between text-slate-400 text-[10px]">
              <span>Paid Credits:</span>
              <span className="font-mono text-emerald-400 font-bold">{user?.credits || 0} left</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!user?.email || user?.id === 'usr_guest') {
                if (onOpenAuth) onOpenAuth();
              } else {
                if (onOpenPricing) onOpenPricing();
              }
              if (onClose) onClose();
            }}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-xs flex items-center justify-center space-x-1.5 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>
              {!user?.email || user?.id === 'usr_guest'
                ? 'Sign In & Get 2 Free Articles'
                : (user?.credits || 0) > 0
                ? 'Buy More (NayaPay)'
                : 'Upgrade / Buy Credits'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 md:hidden transition-opacity"
        />
      )}

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white flex flex-col justify-between shadow-2xl transition-transform duration-300 ease-out md:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {navContent}
      </div>

      {/* Desktop Integrated Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 shrink-0 bg-white border-r border-slate-200/90 self-stretch min-h-[calc(100vh-4rem)] md:sticky md:top-16 md:h-[calc(100vh-4rem)] overflow-y-auto">
        {navContent}
      </aside>
    </>
  );
};
