import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ArticleGenerator } from './components/ArticleGenerator';
import { BulkGenerator } from './components/BulkGenerator';
import { SeoOptimizer } from './components/SeoOptimizer';
import { RewriterTool } from './components/RewriterTool';
import { AffiliateRoundupTool } from './components/AffiliateRoundupTool';
import { BrandVoiceStudio } from './components/BrandVoiceStudio';
import { IntegrationsManager } from './components/IntegrationsManager';
import { DocumentLibrary } from './components/DocumentLibrary';
import { PricingModal } from './components/PricingModal';
import { SerpResearchModal } from './components/SerpResearchModal';
import { LandingPage } from './components/LandingPage';
import { AnalyticsView } from './components/AnalyticsView';
import { AdminPanel } from './components/AdminPanel';
import { AuthModal } from './components/AuthModal';
import { BrandVoice, Document, Integration, Workspace, User } from './types';
import { storage } from './services/storage';
import { firebaseService, auth } from './services/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { Sparkles, Layers, SearchCheck, FileText, Menu, TrendingUp, ShieldCheck } from 'lucide-react';

export default function App() {
  // Global State
  const [currentView, setCurrentView] = useState<string>('generator');
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [brandVoices, setBrandVoices] = useState<BrandVoice[]>([]);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeDocument, setActiveDocument] = useState<Document | undefined>(undefined);
  const [currentUser, setCurrentUser] = useState<User>(storage.getUser());

  // Responsive Mobile Navigation Drawer State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Modals
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(() => {
    const usr = storage.getUser();
    return !usr?.email || usr?.id === 'usr_guest';
  });
  const [serpModalKeyword, setSerpModalKeyword] = useState<string | null>(null);

  // Initial load
  const reloadData = () => {
    const wsList = storage.getWorkspaces();
    setWorkspaces(wsList);

    const currentWs = storage.getActiveWorkspace();
    setActiveWorkspace(currentWs);

    const usr = storage.getUser();
    setCurrentUser(usr);

    if (currentWs) {
      setBrandVoices(storage.getBrandVoices(currentWs.id));
      setIntegrations(storage.getIntegrations(currentWs.id));
      setDocuments(storage.getDocuments(currentWs.id));
    }
  };

  useEffect(() => {
    reloadData();

    // Listen to Firebase Auth state change (Google login / persistent sessions)
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await firebaseService.getUserProfile(
            fbUser.uid,
            fbUser.email || undefined,
            fbUser.displayName || undefined
          );
          if (fbUser.photoURL && profile) {
            profile.avatarUrl = fbUser.photoURL;
          }
          storage.setUser(profile);
          setCurrentUser(profile);
        } catch (e) {
          console.warn('Firebase user profile auth sync notice:', e);
        }
      } else {
        const usr = storage.getUser();
        if (usr && usr.email && usr.id !== 'usr_guest') {
          firebaseService.getUserProfile(usr.id, usr.email, usr.name).then((profile) => {
            storage.setUser(profile);
            setCurrentUser(profile);
          }).catch((e) => {
            console.warn('Profile load notice:', e);
          });
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const handleWorkspaceChange = (ws: Workspace) => {
    storage.setActiveWorkspace(ws.id);
    setActiveWorkspace(ws);
    setBrandVoices(storage.getBrandVoices(ws.id));
    setIntegrations(storage.getIntegrations(ws.id));
    setDocuments(storage.getDocuments(ws.id));
  };

  const handleOpenDocumentInOptimizer = (doc: Document) => {
    setActiveDocument(doc);
    setCurrentView('seo');
  };

  const handleUserUpdated = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    storage.setUser(updatedUser);
    reloadData();
  };

  if (!activeWorkspace) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white text-sm">
        Initializing ContentForge AI Workspace...
      </div>
    );
  }

  // If user switches to landing page view
  if (currentView === 'landing') {
    return (
      <LandingPage
        onEnterApp={() => setCurrentView('generator')}
        onOpenPricing={() => setIsPricingOpen(true)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased">
      {/* Top Navigation */}
      <Navbar
        user={currentUser}
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={(id) => {
          const ws = storage.getWorkspace(id);
          if (ws) handleWorkspaceChange(ws);
        }}
        onOpenPricing={() => setIsPricingOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onNewArticle={() => {
          setCurrentView('generator');
          setIsMobileMenuOpen(false);
        }}
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          setIsMobileMenuOpen(false);
        }}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />

      {/* Main Responsive SaaS Layout: Sidebar & Page Canvas */}
      <div className="flex-1 flex flex-col md:flex-row w-full min-h-[calc(100vh-4rem)]">
        {/* Responsive Sidebar / Mobile Drawer */}
        <Sidebar
          currentView={currentView}
          onNavigate={(view) => {
            setCurrentView(view);
            setIsMobileMenuOpen(false);
          }}
          documentCount={documents.length}
          workspace={activeWorkspace}
          user={currentUser}
          onOpenPricing={() => setIsPricingOpen(true)}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />

        {/* Dynamic Main Workspace Content Canvas */}
        <main className="flex-1 min-w-0 py-6 md:py-8 px-3 sm:px-6 lg:px-10 max-w-[1440px] w-full mx-auto pb-28 md:pb-20">
          {currentView === 'generator' && (
            <ArticleGenerator
              workspace={activeWorkspace}
              brandVoices={brandVoices}
              integrations={integrations}
              onDocumentCreated={(doc) => {
                reloadData();
                setActiveDocument(doc);
              }}
              onOpenDocument={handleOpenDocumentInOptimizer}
              onOpenPricing={() => setIsPricingOpen(true)}
              onOpenAuth={() => setIsAuthModalOpen(true)}
              onOpenSerpModal={(kw) => setSerpModalKeyword(kw)}
              onNavigate={setCurrentView}
            />
          )}

          {currentView === 'bulk' && (
            <BulkGenerator
              workspace={activeWorkspace}
              brandVoices={brandVoices}
              integrations={integrations}
              onOpenDocument={handleOpenDocumentInOptimizer}
              onOpenPricing={() => setIsPricingOpen(true)}
              onOpenAuth={() => setIsAuthModalOpen(true)}
            />
          )}

          {currentView === 'seo' && (
            <SeoOptimizer
              workspace={activeWorkspace}
              initialDocument={activeDocument}
              onSaveDocument={(doc) => {
                reloadData();
                setActiveDocument(doc);
              }}
            />
          )}

          {currentView === 'analytics' && (
            <AnalyticsView
              workspace={activeWorkspace}
              documents={documents}
              onOpenDocument={handleOpenDocumentInOptimizer}
              onNewArticle={() => setCurrentView('generator')}
            />
          )}

          {currentView === 'admin' && (
            <AdminPanel
              currentUser={currentUser}
              workspace={activeWorkspace}
              onRefreshData={reloadData}
              onAdminLoginSuccess={handleUserUpdated}
            />
          )}

          {currentView === 'rewriter' && (
            <RewriterTool
              workspace={activeWorkspace}
              onOpenDocument={handleOpenDocumentInOptimizer}
              onOpenPricing={() => setIsPricingOpen(true)}
              onOpenAuth={() => setIsAuthModalOpen(true)}
            />
          )}

          {currentView === 'affiliate' && (
            <AffiliateRoundupTool
              workspace={activeWorkspace}
              onOpenDocument={handleOpenDocumentInOptimizer}
              onOpenPricing={() => setIsPricingOpen(true)}
              onOpenAuth={() => setIsAuthModalOpen(true)}
            />
          )}

          {currentView === 'brand-voice' && (
            <BrandVoiceStudio
              workspace={activeWorkspace}
              brandVoices={brandVoices}
              onVoicesUpdated={reloadData}
            />
          )}

          {currentView === 'documents' && (
            <DocumentLibrary
              workspace={activeWorkspace}
              documents={documents}
              integrations={integrations}
              onOpenDocument={handleOpenDocumentInOptimizer}
              onNewArticle={() => setCurrentView('generator')}
              onRefreshDocuments={reloadData}
            />
          )}

          {currentView === 'integrations' && (
            <IntegrationsManager
              workspace={activeWorkspace}
              integrations={integrations}
              onIntegrationsUpdated={reloadData}
            />
          )}
        </main>
      </div>

      {/* Mobile Quick Action Bottom Tab Bar (<md screens) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 py-2 px-3 flex items-center justify-around shadow-lg">
        <button
          onClick={() => {
            setCurrentView('generator');
            setIsMobileMenuOpen(false);
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            currentView === 'generator' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Generator</span>
        </button>

        <button
          onClick={() => {
            setCurrentView('analytics');
            setIsMobileMenuOpen(false);
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            currentView === 'analytics' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Analytics</span>
        </button>

        <button
          onClick={() => {
            setCurrentView('bulk');
            setIsMobileMenuOpen(false);
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            currentView === 'bulk' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Bulk</span>
        </button>

        <button
          onClick={() => {
            setCurrentView('admin');
            setIsMobileMenuOpen(false);
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            currentView === 'admin' ? 'text-amber-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Admin</span>
        </button>

        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            isMobileMenuOpen ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Menu className="w-4 h-4" />
          <span>More</span>
        </button>
      </div>

      {/* Global Modals */}
      <PricingModal
        workspace={activeWorkspace}
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
        onPlanUpdated={reloadData}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        onUserChanged={handleUserUpdated}
        onOpenPricing={() => {
          setIsAuthModalOpen(false);
          setIsPricingOpen(true);
        }}
        workspaceId={activeWorkspace.id}
      />

      <SerpResearchModal
        keyword={serpModalKeyword || ''}
        isOpen={!!serpModalKeyword}
        onClose={() => setSerpModalKeyword(null)}
        onSelectKeywordToGenerate={(kw) => {
          setCurrentView('generator');
        }}
      />
    </div>
  );
}
