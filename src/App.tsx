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
import { BrandVoice, Document, Integration, Workspace } from './types';
import { storage } from './services/storage';
import { Sparkles, Layers, SearchCheck, FileText, Menu } from 'lucide-react';

export default function App() {
  // Global State
  const [currentView, setCurrentView] = useState<string>('generator');
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [brandVoices, setBrandVoices] = useState<BrandVoice[]>([]);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeDocument, setActiveDocument] = useState<Document | undefined>(undefined);

  // Responsive Mobile Navigation Drawer State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Modals
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [serpModalKeyword, setSerpModalKeyword] = useState<string | null>(null);

  // Initial load
  const reloadData = () => {
    const wsList = storage.getWorkspaces();
    setWorkspaces(wsList);

    const currentWs = storage.getActiveWorkspace();
    setActiveWorkspace(currentWs);

    if (currentWs) {
      setBrandVoices(storage.getBrandVoices(currentWs.id));
      setIntegrations(storage.getIntegrations(currentWs.id));
      setDocuments(storage.getDocuments(currentWs.id));
    }
  };

  useEffect(() => {
    reloadData();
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
        user={storage.getUser()}
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={(id) => {
          const ws = storage.getWorkspace(id);
          if (ws) handleWorkspaceChange(ws);
        }}
        onOpenPricing={() => setIsPricingOpen(true)}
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

      {/* Main App Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Responsive Sidebar / Mobile Drawer */}
        <Sidebar
          currentView={currentView}
          onNavigate={(view) => {
            setCurrentView(view);
            setIsMobileMenuOpen(false);
          }}
          documentCount={documents.length}
          workspace={activeWorkspace}
          onOpenPricing={() => setIsPricingOpen(true)}
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />

        {/* Dynamic Main Workspace Content Canvas */}
        <main className="flex-1 overflow-y-auto min-h-[calc(100vh-64px)] pb-24 md:pb-16 px-2 sm:px-4 md:px-6">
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

          {currentView === 'rewriter' && (
            <RewriterTool
              workspace={activeWorkspace}
              onOpenDocument={handleOpenDocumentInOptimizer}
              onOpenPricing={() => setIsPricingOpen(true)}
            />
          )}

          {currentView === 'affiliate' && (
            <AffiliateRoundupTool
              workspace={activeWorkspace}
              onOpenDocument={handleOpenDocumentInOptimizer}
              onOpenPricing={() => setIsPricingOpen(true)}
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
            setCurrentView('seo');
            setIsMobileMenuOpen(false);
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            currentView === 'seo' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <SearchCheck className="w-4 h-4" />
          <span>SEO</span>
        </button>

        <button
          onClick={() => {
            setCurrentView('documents');
            setIsMobileMenuOpen(false);
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            currentView === 'documents' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Library</span>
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
