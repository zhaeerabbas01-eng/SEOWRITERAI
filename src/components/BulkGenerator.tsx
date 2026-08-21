import React, { useState } from 'react';
import {
  Layers,
  Upload,
  Play,
  Pause,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
  Share2,
  Trash2,
  Plus,
  RefreshCw,
  Clock,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  BrandVoice,
  BulkJob,
  BulkJobItem,
  Document,
  Integration,
  Workspace,
} from '../types';
import { api } from '../services/api';
import { storage } from '../services/storage';
import { firebaseService } from '../services/firebase';

interface BulkGeneratorProps {
  workspace: Workspace;
  brandVoices: BrandVoice[];
  integrations: Integration[];
  onOpenDocument: (doc: Document) => void;
  onOpenPricing: () => void;
  onOpenAuth?: () => void;
}

export const BulkGenerator: React.FC<BulkGeneratorProps> = ({
  workspace,
  brandVoices,
  integrations,
  onOpenDocument,
  onOpenPricing,
  onOpenAuth,
}) => {
  const [bulkInput, setBulkInput] = useState('');
  const [jobName, setJobName] = useState('New Bulk Article Batch');
  const [targetWordCount, setTargetWordCount] = useState(1500);
  const [language, setLanguage] = useState('English (US)');
  const [tone, setTone] = useState('Authoritative & Informative');
  const [selectedBrandVoiceId, setSelectedBrandVoiceId] = useState('');
  const [autoPublishWp, setAutoPublishWp] = useState(false);

  const [activeJob, setActiveJob] = useState<BulkJob | null>(() => {
    const jobs = storage.getBulkJobs(workspace.id);
    return jobs[0] || null;
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const sampleCsvData = `Top 10 Best Project Management Tools for Remote Teams, project management software, Asana vs Jira vs ClickUp
How to Optimize Core Web Vitals for WordPress Sites, core web vitals wordpress, LCP FID CLS speed optimization
The Complete Guide to Remote Team Collaboration in 2026, remote team collaboration, async communication frameworks
Best Ergonomic Standing Desks Under $500, best standing desks under 500, motorized standing desk review
Why TypeScript Dominates Enterprise Web Development, enterprise typescript, type safety scalable architecture`;

  const handleLoadSample = () => {
    setBulkInput(sampleCsvData);
    setJobName('B2B Tech & Remote Work Batch');
  };

  const handleCreateBatch = () => {
    if (!bulkInput.trim()) return;

    const lines = bulkInput
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) return;

    if (workspace.creditsRemaining < lines.length) {
      onOpenPricing();
      return;
    }

    const items: BulkJobItem[] = lines.map((line, idx) => {
      const parts = line.split(',').map((p) => p.trim());
      const title = parts[0] || `Article ${idx + 1}`;
      const targetKeyword = parts[1] || title;
      const secondaryKeywords = parts[2] || '';

      return {
        id: `item_${Date.now()}_${idx}`,
        title,
        targetKeyword,
        secondaryKeywords,
        wordCountTarget: targetWordCount,
        status: 'pending',
        progress: 0,
      };
    });

    const newJob: BulkJob = {
      id: `bulk_${Date.now()}`,
      workspaceId: workspace.id,
      name: jobName || 'Untitled Batch',
      status: 'queued',
      totalItems: items.length,
      completedItems: 0,
      items,
      autoPublishToWp: autoPublishWp,
      createdAt: new Date().toISOString(),
    };

    storage.saveBulkJob(newJob);
    setActiveJob(newJob);
  };

  const runBatchQueue = async () => {
    const currentUser = storage.getUser();
    if (!currentUser.email || currentUser.id === 'usr_guest') {
      if (onOpenAuth) {
        onOpenAuth();
      }
      return;
    }

    if (!activeJob || isProcessing) return;

    setIsProcessing(true);
    const updatedJob: BulkJob = { ...activeJob, status: 'running' };
    setActiveJob(updatedJob);
    storage.saveBulkJob(updatedJob);

    const wpIntegration = integrations.find((i) => i.type === 'wordpress' && i.status === 'connected');
    const activeBrandVoice = brandVoices.find((v) => v.id === selectedBrandVoiceId);

    for (let i = 0; i < updatedJob.items.length; i++) {
      const item = updatedJob.items[i];
      if (item.status === 'completed') continue;

      // Check quota/credits per item
      const currentUser = storage.getUser();
      const usageCheck = await firebaseService.recordArticleUsage(
        currentUser.id || workspace.id,
        currentUser.email || 'user@example.com',
        currentUser.name || 'User'
      );

      if (!usageCheck.allowed) {
        item.status = 'failed';
        item.error = 'Free trial or credits limit reached. Please upgrade via NayaPay.';
        updatedJob.status = 'paused';
        storage.saveBulkJob(updatedJob);
        setActiveJob({ ...updatedJob });
        setIsProcessing(false);
        alert('Credits Exhausted: You have used your available free trial / credits. Please upgrade or submit payment to continue.');
        onOpenPricing();
        return;
      }

      if (usageCheck.updatedUser) {
        storage.setUser(usageCheck.updatedUser);
      }

      item.status = 'processing';
      item.progress = 25;
      setActiveJob({ ...updatedJob });

      try {
        const result = await api.generateArticleSync({
          topic: item.title,
          targetKeyword: item.targetKeyword,
          secondaryKeywords: item.secondaryKeywords ? item.secondaryKeywords.split(';') : [],
          targetWordCount: item.wordCountTarget || targetWordCount,
          language,
          tone,
          brandVoiceStyle: activeBrandVoice?.styleProfile,
          includeTables: true,
          includeFaq: true,
          includeImages: true,
          enableSerpGrounding: true,
        });

        item.progress = 80;
        setActiveJob({ ...updatedJob });

        const newDoc: Document = {
          id: `doc_${Date.now()}_${i}`,
          workspaceId: workspace.id,
          title: result.metaTitle || item.title,
          content: result.fullContent,
          status: 'draft',
          keyword: item.targetKeyword,
          secondaryKeywords: item.secondaryKeywords ? item.secondaryKeywords.split(';') : [],
          language,
          wordCount: result.wordCount || 1500,
          seoScore: Math.min(95, Math.max(80, Math.round(75 + (result.wordCount > 1200 ? 15 : 5)))),
          metaTitle: result.metaTitle || item.title,
          metaDescription: result.metaDescription || '',
          slug: result.slug || item.targetKeyword.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          brandVoiceId: selectedBrandVoiceId || undefined,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        if (updatedJob.autoPublishToWp && wpIntegration?.siteUrl && wpIntegration?.username && wpIntegration?.appPassword) {
          try {
            const pub = await api.publishToWordPress({
              siteUrl: wpIntegration.siteUrl,
              username: wpIntegration.username,
              appPassword: wpIntegration.appPassword,
              title: newDoc.title,
              content: newDoc.content,
              status: 'draft',
              slug: newDoc.slug,
            });
            if (pub.success) {
              newDoc.status = 'published';
              newDoc.publishedTo = {
                platform: 'wordpress',
                url: pub.postUrl,
                publishedAt: new Date().toISOString(),
              };
            }
          } catch (pubErr) {
            console.error('Auto WP publish failed:', pubErr);
          }
        }

        storage.saveDocument(newDoc);

        item.status = 'completed';
        item.progress = 100;
        item.documentId = newDoc.id;
        updatedJob.completedItems += 1;
      } catch (err: any) {
        item.status = 'failed';
        item.error = err.message || 'Generation error';
      }

      storage.saveBulkJob(updatedJob);
      setActiveJob({ ...updatedJob });
    }

    updatedJob.status = 'completed';
    storage.saveBulkJob(updatedJob);
    setActiveJob({ ...updatedJob });
    setIsProcessing(false);

    try {
      confetti({ particleCount: 100, spread: 80 });
    } catch (e) {}
  };

  const handleExportAll = () => {
    if (!activeJob) return;
    const docs = activeJob.items
      .map((item) => (item.documentId ? storage.getDocument(item.documentId) : null))
      .filter(Boolean) as Document[];

    if (docs.length === 0) return;

    const fullExport = docs
      .map(
        (d) =>
          `==============================\nTITLE: ${d.title}\nKEYWORD: ${d.keyword}\nSLUG: ${d.slug}\n==============================\n\n${d.content}\n\n\n`
      )
      .join('\n');

    const blob = new Blob([fullExport], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeJob.name.replace(/\s+/g, '_')}_export.md`;
    a.click();
  };

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold mb-1.5 border border-emerald-200">
            <Layers className="w-3.5 h-3.5" />
            <span>High-Velocity Content Pipeline</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Bulk Article Generator
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload CSV spreadsheets or paste keyword lists to generate up to 50 comprehensive SEO articles asynchronously in parallel batches.
          </p>
        </div>
      </div>

      {/* Grid: Create Batch Form vs Active Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: 5 cols */}
        <div className="lg:col-span-5 space-y-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center space-x-2">
              <Upload className="w-4 h-4 text-emerald-600" />
              <span>Configure Batch</span>
            </h2>
            <button
              onClick={handleLoadSample}
              className="text-xs text-indigo-600 hover:underline flex items-center space-x-1"
            >
              <Sparkles className="w-3 h-3" />
              <span>Load 5 Demo Rows</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Batch Project Name
            </label>
            <input
              type="text"
              value={jobName}
              onChange={(e) => setJobName(e.target.value)}
              placeholder="e.g., Q3 Affiliate Pillar Pages"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              CSV Rows: Title, Target Keyword, Secondary Keywords
            </label>
            <textarea
              rows={6}
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              placeholder={`One article per line:\nTitle, Target Keyword, Secondary Keywords\ne.g. Best Noise Cancelling Headphones, best anc headphones, sony bose soundcore`}
              className="w-full p-3 rounded-lg border border-slate-200 bg-white text-xs font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-xs"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              {bulkInput.split('\n').filter((l) => l.trim()).length} articles ready to queue (1 credit each)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Word Count / Article
              </label>
              <select
                value={targetWordCount}
                onChange={(e) => setTargetWordCount(Number(e.target.value))}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value={1000}>1,000 words</option>
                <option value={1500}>1,500 words</option>
                <option value={2000}>2,000 words</option>
                <option value={2500}>2,500 words</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="English (US)">English (US)</option>
                <option value="Spanish (Español)">Spanish</option>
                <option value="German (Deutsch)">German</option>
                <option value="French (Français)">French</option>
              </select>
            </div>
          </div>

          {/* Brand voice & WordPress toggle */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Apply Brand Voice
              </label>
              <select
                value={selectedBrandVoiceId}
                onChange={(e) => setSelectedBrandVoiceId(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Default AI Voice</option>
                {brandVoices.map((v) => (
                  <option key={v.id} value={v.id}>
                    🎙️ {v.name}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center justify-between text-xs text-slate-700 pt-1 cursor-pointer">
              <span className="flex items-center space-x-2">
                <Share2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Auto-Publish Drafts to WordPress</span>
              </span>
              <input
                type="checkbox"
                checked={autoPublishWp}
                onChange={(e) => setAutoPublishWp(e.target.checked)}
                className="accent-emerald-600 rounded w-4 h-4"
              />
            </label>
          </div>

          <button
            onClick={handleCreateBatch}
            disabled={!bulkInput.trim()}
            className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 text-white font-semibold text-xs shadow-xs transition-all flex items-center justify-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Batch Queue</span>
          </button>
        </div>

        {/* Right Queue View: 7 cols */}
        <div className="lg:col-span-7 space-y-4">
          {activeJob ? (
            <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-sm font-bold text-slate-900">{activeJob.name}</h2>
                    <span
                      className={`text-[10px] px-2 py-0.2 rounded font-bold uppercase tracking-wider ${
                        activeJob.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : activeJob.status === 'running'
                          ? 'bg-amber-100 text-amber-700 animate-pulse'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {activeJob.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {activeJob.completedItems} of {activeJob.totalItems} articles completed
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  {activeJob.status !== 'completed' && (
                    <button
                      onClick={runBatchQueue}
                      disabled={isProcessing}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold shadow-xs flex items-center space-x-1.5"
                    >
                      {isProcessing ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Generating Batch...</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-white" />
                          <span>Start Bulk Generation</span>
                        </>
                      )}
                    </button>
                  )}

                  {activeJob.completedItems > 0 && (
                    <button
                      onClick={handleExportAll}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center space-x-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export All (.MD)</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Batch Completion Progress</span>
                  <span className="font-bold">
                    {Math.round((activeJob.completedItems / activeJob.totalItems) * 100)}%
                  </span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.round((activeJob.completedItems / activeJob.totalItems) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {activeJob.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5 flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-mono text-slate-400">#{idx + 1}</span>
                        <span className="font-bold text-slate-900 truncate">{item.title}</span>
                      </div>
                      <div className="flex items-center space-x-3 text-[11px] text-slate-500">
                        <span>Keyword: <strong className="text-slate-700">{item.targetKeyword}</strong></span>
                        <span>•</span>
                        <span>~{item.wordCountTarget} words</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 flex-shrink-0">
                      {item.status === 'completed' && (
                        <>
                          <span className="px-2 py-0.2 rounded bg-emerald-100 text-emerald-700 font-semibold text-[10px] flex items-center space-x-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Done</span>
                          </span>
                          {item.documentId && (
                            <button
                              onClick={() => {
                                const doc = storage.getDocument(item.documentId!);
                                if (doc) onOpenDocument(doc);
                              }}
                              className="p-1 rounded-lg border border-slate-200 hover:bg-white text-indigo-600"
                              title="Open in editor"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </>
                      )}

                      {item.status === 'processing' && (
                        <div className="flex items-center space-x-1 text-amber-600 font-semibold text-[11px]">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Generating...</span>
                        </div>
                      )}

                      {item.status === 'pending' && (
                        <span className="text-[10px] text-slate-400 flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>Queued</span>
                        </span>
                      )}

                      {item.status === 'failed' && (
                        <span className="text-[10px] text-rose-500 font-semibold flex items-center space-x-1">
                          <AlertCircle className="w-3 h-3" />
                          <span>Failed</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl bg-white border border-slate-200 space-y-3">
              <Layers className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900">No Active Bulk Queue</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Paste your titles or load the 5 demo rows on the left to start high-volume automated publishing.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
