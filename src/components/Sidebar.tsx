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
  CreditCard,
  Globe,
  Zap,
  X,
} from 'lucide-react';
import { Workspace } from '../types';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  documentCount: number;
  workspace?: Workspace;
  onOpenPricing?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  documentCount,
  workspace,
  onOpenPricing,
  isOpen = false,
  onClose,
}) => {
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
    {
      id: 'landing',
      label: 'Pricing & ROI Showcase',
      icon: Globe,
    },
  ];

  const creditsRemaining = workspace?.creditsRemaining ?? 50;
  const creditsTotal = workspace?.creditsTotal ?? 100;
  const creditPct = Math.min(100, Math.max(0, Math.round((creditsRemaining / creditsTotal) * 100)));

  const handleNavClick = (id: string) => {
    onNavigate(id);
    if (onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Navigation Drawer */}
      <aside
        className={`fixed md:sticky top-0 md:top-16 left-0 z-50 md:z-30 w-72 md:w-64 bg-white border-r border-slate-200 flex flex-col justify-between flex-shrink-0 h-full md:h-[calc(100vh-4rem)] transition-transform duration-300 ease-in-out overflow-y-auto ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-6">
          {/* Mobile Top Header */}
          <div className="flex items-center justify-between md:hidden pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-bold text-sm text-slate-900">ContentForge AI</span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Menu */}
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">
              Main Menu
            </div>
            <nav className="space-y-1">
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-colors ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded-md font-semibold ${
                          isActive
                            ? 'bg-indigo-200/70 text-indigo-800'
                            : 'bg-slate-100 text-slate-500'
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
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">
              Integrations & Assets
            </div>
            <nav className="space-y-1">
              {toolsNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-colors ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.count !== undefined && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                          isActive ? 'bg-indigo-200/70 text-indigo-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Credit Status Widget in Sidebar Footer (High Density Slate Theme) */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <div className="bg-slate-900 rounded-xl p-4 text-white shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-medium text-slate-400">Credits</span>
              <span className="text-xs font-bold text-white">
                {creditsRemaining} / {creditsTotal}
              </span>
            </div>
            <div className="w-full bg-slate-700 h-1.5 rounded-full mb-3 overflow-hidden">
              <div
                className="bg-indigo-500 h-1.5 rounded-full transition-all"
                style={{ width: `${creditPct}%` }}
              ></div>
            </div>
            <button
              onClick={() => {
                if (onOpenPricing) onOpenPricing();
                if (onClose) onClose();
              }}
              className="w-full bg-white text-slate-900 text-xs font-bold py-2 rounded-lg hover:bg-slate-100 transition-colors shadow-xs"
            >
              Upgrade Plan
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
