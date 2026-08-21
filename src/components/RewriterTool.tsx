import React, { useState } from 'react';
import {
  RefreshCw,
  Sparkles,
  Copy,
  Check,
  ArrowRight,
  Sliders,
  FileText,
  Save,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Document, Workspace } from '../types';
import { api } from '../services/api';
import { storage } from '../services/storage';
import { firebaseService } from '../services/firebase';

interface RewriterToolProps {
  workspace: Workspace;
  onOpenDocument?: (doc: Document) => void;
  onOpenPricing: () => void;
  onOpenAuth?: () => void;
}

const REWRITE_MODES = [
  {
    id: 'serp_match',
    label: 'SERP Competitor Match',
    desc: 'Restructure to match top Google ranking format with headings & tables',
    badge: 'Popular',
  },
  {
    id: 'expand',
    label: 'Expand Depth (+75%)',
    desc: 'Add step-by-step nuances, data points, and real-world tactical examples',
  },
  {
    id: 'shorten',
    label: 'Shorten & Make Punchy',
    desc: 'Eliminate fluff, passive voice, and redundant phrases',
  },
  {
    id: 'humanize',
    label: 'Humanize AI Text',
    desc: 'Remove robotic cadence and repetitive synthetic phrasing',
    badge: 'High Quality',
  },
  {
    id: 'tone_shift',
    label: 'Tone Shift',
    desc: 'Convert to Executive, Conversational, or Technical register',
  },
];

export const RewriterTool: React.FC<RewriterToolProps> = ({
  workspace,
  onOpenDocument,
  onOpenPricing,
  onOpenAuth,
}) => {
  const [originalText, setOriginalText] = useState(
    `Modern cloud computing allows companies to scale servers quickly. However, managing Kubernetes clusters can be very complicated. Many engineers spend too much time fixing YAML configurations and handling ingress controllers. Using managed container services can help solve these problems and make deployment faster.`
  );
  const [mode, setMode] = useState('serp_match');
  const [targetKeyword, setTargetKeyword] = useState('managed Kubernetes services');
  const [targetTone, setTargetTone] = useState('Authoritative & Tactical');
  const [customInstructions, setCustomInstructions] = useState('');

  const [rewrittenText, setRewrittenText] = useState('');
  const [isRewriting, setIsRewriting] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const originalWordCount = originalText.split(/\s+/).filter(Boolean).length;
  const newWordCount = rewrittenText.split(/\s+/).filter(Boolean).length;

  const handleRewrite = async () => {
    if (!originalText.trim()) return;

    // Check user authentication
    const currentUser = storage.getUser();
    if (!currentUser.email || currentUser.id === 'usr_guest') {
      if (onOpenAuth) {
        onOpenAuth();
      }
      return;
    }

    // Check user quota & credits
    const usageCheck = await firebaseService.recordArticleUsage(
      currentUser.id || workspace.id,
      currentUser.email || 'user@example.com',
      currentUser.name || 'User'
    );

    if (!usageCheck.allowed) {
      alert(usageCheck.message || 'Free article trial limit reached (2/2 articles used). Please upgrade or add credits via NayaPay to continue.');
      onOpenPricing();
      return;
    }

    if (usageCheck.updatedUser) {
      storage.setUser(usageCheck.updatedUser);
    }

    setIsRewriting(true);
    storage.deductCredits(workspace.id, 1, `AI Rewriter (${mode})`);

    try {
      const res = await api.rewriteContent({
        originalText,
        mode,
        targetKeyword,
        targetTone,
        customInstructions,
      });
      setRewrittenText(res.rewrittenText);
    } catch (err) {
      console.error('Rewrite failed:', err);
    } finally {
      setIsRewriting(false);
    }
  };

  const handleSaveDoc = () => {
    if (!rewrittenText) return;
    const doc: Document = {
      id: 'doc_' + Date.now(),
      workspaceId: workspace.id,
      title: `Rewritten: ${targetKeyword || 'Article Draft'}`,
      content: rewrittenText,
      status: 'draft',
      keyword: targetKeyword || 'general rewrite',
      secondaryKeywords: [],
      language: 'English (US)',
      wordCount: newWordCount,
      seoScore: 88,
      metaTitle: `Rewritten: ${targetKeyword}`,
      metaDescription: `Optimized version rewritten for SERP rankings.`,
      slug: (targetKeyword || 'rewritten-draft').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storage.saveDocument(doc);
    if (onOpenDocument) onOpenDocument(doc);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
      {/* Header */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-violet-50 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-1.5 border border-violet-200 dark:border-violet-800">
          <Sparkles className="w-3.5 h-3.5" />
          <span>SERP-Informed Content Transformer</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          AI SEO Content Rewriter
        </h1>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
          Paste existing drafts or competitor copy to transform them with structured H2s, tables, human cadence, and target keyword optimization.
        </p>
      </div>

      {/* Mode Selector */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500">
          Select Rewriting Goal
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {REWRITE_MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`p-3 rounded-xl border text-left transition-all ${
                mode === m.id
                  ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 shadow-sm'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-900 dark:text-white">{m.label}</span>
                {m.badge && (
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 font-bold">
                    {m.badge}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-zinc-500 mt-1 leading-snug">{m.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Inputs Strip */}
      <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Target Keyword (Optional)
          </label>
          <input
            type="text"
            value={targetKeyword}
            onChange={(e) => setTargetKeyword(e.target.value)}
            placeholder="e.g., managed Kubernetes services"
            className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Desired Tone
          </label>
          <input
            type="text"
            value={targetTone}
            onChange={(e) => setTargetTone(e.target.value)}
            placeholder="e.g., Tactical, engaging, data-rich"
            className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Custom Instructions (Optional)
          </label>
          <input
            type="text"
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            placeholder="e.g., Add a pros/cons comparison matrix"
            className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Side-by-Side Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Original Text */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-zinc-800 dark:text-zinc-200">Original Text</span>
            <span className="text-zinc-500">{originalWordCount} words</span>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 min-h-[400px]">
            <textarea
              value={originalText}
              onChange={(e) => setOriginalText(e.target.value)}
              rows={16}
              className="w-full h-full bg-transparent border-none text-xs font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none resize-none leading-relaxed"
              placeholder="Paste original content here..."
            />
          </div>
        </div>

        {/* Right: Rewritten Output */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-zinc-800 dark:text-zinc-200 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Transformed Output</span>
            </span>
            <div className="flex items-center space-x-2">
              <span className="text-zinc-500">{newWordCount} words</span>
              {rewrittenText && (
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(rewrittenText);
                    setIsCopied(true);
                    setTimeout(() => setIsCopied(false), 2000);
                  }}
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
                >
                  {isCopied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{isCopied ? 'Copied' : 'Copy'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-zinc-50/80 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 min-h-[400px] overflow-y-auto">
            {isRewriting ? (
              <div className="h-full flex flex-col items-center justify-center p-12 text-center space-y-3">
                <RefreshCw className="w-6 h-6 text-indigo-600 animate-spin" />
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  Rewriting with Advanced Neural Engine...
                </span>
              </div>
            ) : rewrittenText ? (
              <div className="prose prose-zinc dark:prose-invert max-w-none text-xs leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{rewrittenText}</ReactMarkdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-12 text-center text-zinc-400 text-xs">
                Click "Run AI Rewrite" to generate optimized content
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex justify-between items-center pt-2">
        <div className="text-xs text-zinc-500">
          Cost: <strong>1 Credit</strong> per rewrite
        </div>

        <div className="flex items-center space-x-3">
          {rewrittenText && (
            <button
              onClick={handleSaveDoc}
              className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center space-x-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaved ? 'Saved as Doc!' : 'Save as New Doc'}</span>
            </button>
          )}

          <button
            onClick={handleRewrite}
            disabled={!originalText.trim() || isRewriting}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs shadow-md shadow-indigo-600/30 transition-all flex items-center space-x-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isRewriting ? 'Processing...' : 'Run AI Rewrite'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
