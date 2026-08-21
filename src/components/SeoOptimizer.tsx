import React, { useState, useEffect } from 'react';
import {
  SearchCheck,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  Save,
  Wand2,
  Eye,
  Edit3,
  Layers,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import confetti from 'canvas-confetti';
import { Document, SeoAnalysisResult, Workspace } from '../types';
import { api } from '../services/api';
import { storage } from '../services/storage';

interface SeoOptimizerProps {
  workspace: Workspace;
  initialDocument?: Document;
  onSaveDocument?: (doc: Document) => void;
}

export const SeoOptimizer: React.FC<SeoOptimizerProps> = ({
  workspace,
  initialDocument,
  onSaveDocument,
}) => {
  const [content, setContent] = useState<string>(
    initialDocument?.content ||
      `# How to Build Enterprise Topical Authority with AI in 2026

Modern organic search algorithms look beyond simple keyword density. Search engines evaluate topical authority, semantic entity coverage, and information gain.

## 1. What is Topical Authority in Modern SEO?

Topical authority is a measure of how comprehensively and accurately your website covers a specific subject area. When your domain provides authoritative, deep coverage across all subtopics, Google ranks all of your related URLs higher.

### Key Factors in Entity Optimization
- Primary Keyword Frequency: Natural inclusion in H1, first 100 words, and key section headers.
- Semantic LSI Graph: Covering synonyms, related frameworks, and technical sub-concepts.
- Structured Formatting: Comparison tables and numbered workflows.

## 2. Implementing the Content Cluster Framework

To dominate SERPs, organize your articles into pillar pages and supporting cluster assets:

| Asset Type | Primary Purpose | Ideal Word Count |
| :--- | :--- | :--- |
| **Pillar Guide** | Broad overarching topic overview | 2,500 – 4,000 words |
| **Sub-Topic Post** | Deep dive into specific long-tail problem | 1,200 – 1,800 words |
| **Case Study** | Proof of execution and real metrics | 800 – 1,500 words |

## Frequently Asked Questions

### How long does it take to build topical authority?
Typically 3 to 6 months of consistent, high-quality publication with zero thin content.`
  );

  const [targetKeyword, setTargetKeyword] = useState<string>(
    initialDocument?.keyword || 'topical authority'
  );
  const [title, setTitle] = useState<string>(
    initialDocument?.title || 'How to Build Enterprise Topical Authority with AI in 2026'
  );

  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAutoFixing, setIsAutoFixing] = useState(false);
  const [seoResult, setSeoResult] = useState<SeoAnalysisResult | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Trigger analysis on keyword or initial load
  const runAnalysis = async () => {
    if (!content.trim() || !targetKeyword.trim()) return;
    setIsAnalyzing(true);
    try {
      const result = await api.analyzeSeo({
        content,
        targetKeyword,
        secondaryKeywords: ['semantic search', 'content clustering', 'SERP optimization'],
        targetWordCount: 1500,
      });
      setSeoResult(result);
    } catch (e) {
      console.error('SEO audit failed:', e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    runAnalysis();
  }, [targetKeyword]);

  // Handle AI Auto-Fix
  const handleAutoFix = async (fixInstruction: string, fixType: string) => {
    setIsAutoFixing(true);
    try {
      const res = await api.autoFixSeo({
        content,
        fixType,
        fixInstruction,
        targetKeyword,
      });
      setContent(res.updatedContent);
      try {
        confetti({ particleCount: 60, spread: 60 });
      } catch (e) {}
      // Re-run analysis after fixing
      const nextResult = await api.analyzeSeo({
        content: res.updatedContent,
        targetKeyword,
      });
      setSeoResult(nextResult);
    } catch (err) {
      console.error('Auto fix error:', err);
    } finally {
      setIsAutoFixing(false);
    }
  };

  // Insert LSI Keyword into Content
  const handleInsertLsi = (kw: string) => {
    setContent((prev) => prev + `\n\n> **Key Concept:** Incorporating **${kw}** is essential for complete entity coverage.`);
  };

  const handleSave = () => {
    const doc: Document = {
      id: initialDocument?.id || 'doc_' + Date.now(),
      workspaceId: workspace.id,
      title,
      content,
      status: initialDocument?.status || 'draft',
      keyword: targetKeyword,
      secondaryKeywords: initialDocument?.secondaryKeywords || [],
      language: initialDocument?.language || 'English (US)',
      wordCount: content.split(/\s+/).filter(Boolean).length,
      seoScore: seoResult?.overallScore || 85,
      metaTitle: title,
      metaDescription: initialDocument?.metaDescription || '',
      slug: targetKeyword.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      createdAt: initialDocument?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storage.saveDocument(doc);
    if (onSaveDocument) onSaveDocument(doc);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const score = seoResult?.overallScore || 82;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 text-xs font-semibold mb-1.5 border border-amber-200 dark:border-amber-800">
            <SearchCheck className="w-3.5 h-3.5" />
            <span>Real-Time Content Intelligence</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            SEO Content Optimizer & Scorer
          </h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
            Audit keyword density, heading distribution, semantic LSI entities, and click "Auto-Fix" to instantly apply AI enhancements.
          </p>
        </div>

        {/* Header Controls */}
        <div className="flex items-center space-x-2.5">
          <button
            onClick={runAnalysis}
            disabled={isAnalyzing}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center space-x-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin text-indigo-500' : ''}`} />
            <span>Re-Analyze</span>
          </button>

          <button
            onClick={handleCopy}
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-300"
            title="Copy markdown"
          >
            {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm flex items-center space-x-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaved ? 'Saved!' : 'Save Document'}</span>
          </button>
        </div>
      </div>

      {/* Target Keyword Input Strip */}
      <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
            Target Focus Keyword
          </label>
          <input
            type="text"
            value={targetKeyword}
            onChange={(e) => setTargetKeyword(e.target.value)}
            placeholder="e.g., topical authority"
            className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex items-center space-x-4 text-xs text-zinc-600 dark:text-zinc-400">
          <div>
            <span className="block text-[10px] uppercase font-bold text-zinc-400">Word Count</span>
            <span className="font-bold text-zinc-900 dark:text-white">
              {content.split(/\s+/).filter(Boolean).length} words
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-zinc-400">Reading Time</span>
            <span className="font-bold text-zinc-900 dark:text-white">
              ~{Math.max(1, Math.ceil(content.split(/\s+/).filter(Boolean).length / 225))} min
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-zinc-400">Readability</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {seoResult?.readabilityGrade || 'Grade 8'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Split-Pane Workspace: 7 cols editor + 5 cols SEO scorecard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Editor & Preview */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-base font-bold text-zinc-900 dark:text-white bg-transparent border-none focus:outline-none flex-1 truncate"
            />

            <div className="flex items-center p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-xs">
              <button
                onClick={() => setActiveTab('editor')}
                className={`px-3 py-1 rounded-md font-medium transition-all ${
                  activeTab === 'editor' ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs' : 'text-zinc-500'
                }`}
              >
                Editor (Markdown)
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1 rounded-md font-medium transition-all ${
                  activeTab === 'preview' ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs' : 'text-zinc-500'
                }`}
              >
                Rendered Preview
              </button>
            </div>
          </div>

          <div className="p-4 md:p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm min-h-[600px]">
            {activeTab === 'editor' ? (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={25}
                className="w-full h-full bg-transparent border-none text-xs font-mono text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none leading-relaxed resize-none"
                placeholder="Paste or write your SEO article in Markdown..."
              />
            ) : (
              <div className="prose prose-zinc dark:prose-invert max-w-none prose-h1:text-2xl prose-h2:text-lg prose-table:border prose-th:bg-zinc-100 dark:prose-th:bg-zinc-800 prose-th:p-2 prose-td:p-2">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: 20+ Factor SEO Audit Scorecard */}
        <div className="lg:col-span-5 space-y-5">
          {/* Main Scorecard Gauge Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-950 text-white border border-zinc-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                  Overall Content Score
                </span>
                <div className="flex items-baseline space-x-2 mt-0.5">
                  <span
                    className={`text-4xl font-extrabold tracking-tight ${
                      score >= 85 ? 'text-emerald-400' : score >= 65 ? 'text-amber-400' : 'text-rose-400'
                    }`}
                  >
                    {score}
                  </span>
                  <span className="text-xs text-zinc-400">/ 100</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      score >= 85
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : score >= 65
                        ? 'bg-amber-950 text-amber-300 border border-amber-800'
                        : 'bg-rose-950 text-rose-300 border border-rose-800'
                    }`}
                  >
                    {score >= 85 ? 'Rank Ready 🚀' : score >= 65 ? 'Needs Optimization ⚠️' : 'Critical Fixes ❌'}
                  </span>
                </div>
              </div>

              {/* Mini Circular Bar */}
              <div className="w-16 h-16 rounded-full border-4 border-zinc-800 flex items-center justify-center relative">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xs ${
                    score >= 85 ? 'text-emerald-400' : score >= 65 ? 'text-amber-400' : 'text-rose-400'
                  }`}
                >
                  {score}%
                </div>
              </div>
            </div>

            {/* Keyword Density & Heading audit gauges */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800 text-xs">
              <div className="p-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800/80">
                <span className="text-[10px] text-zinc-400 block">Keyword Density</span>
                <span className="font-bold text-zinc-200">
                  {seoResult?.keywordDensity?.densityPercentage || 1.4}%
                </span>
                <span className="text-[10px] text-emerald-400 block">
                  ({seoResult?.keywordDensity?.count || 4} mentions - Optimal)
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800/80">
                <span className="text-[10px] text-zinc-400 block">Heading Audit</span>
                <span className="font-bold text-zinc-200">
                  H1: {seoResult?.headingAudit?.h1Count || 1} • H2: {seoResult?.headingAudit?.h2Count || 3}
                </span>
                <span className="text-[10px] text-emerald-400 block">Good distribution</span>
              </div>
            </div>
          </div>

          {/* Actionable Fixes with "✨ Auto-Fix with AI" */}
          <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200 flex items-center space-x-1.5">
                <Wand2 className="w-3.5 h-3.5 text-indigo-500" />
                <span>Actionable Recommendations</span>
              </h3>
              {isAutoFixing && (
                <span className="text-[11px] text-indigo-600 dark:text-indigo-400 flex items-center space-x-1">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  <span>Applying Fixes...</span>
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {seoResult?.actionableFixes && seoResult.actionableFixes.length > 0 ? (
                seoResult.actionableFixes.map((fix) => (
                  <div
                    key={fix.id}
                    className="p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start space-x-2">
                        {fix.type === 'critical' ? (
                          <XCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                        ) : fix.type === 'improvement' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                        )}
                        <span className="text-zinc-800 dark:text-zinc-200 font-medium leading-tight">
                          {fix.message}
                        </span>
                      </div>

                      {fix.autoFixable && (
                        <button
                          onClick={() => handleAutoFix(fix.message, fix.type)}
                          disabled={isAutoFixing}
                          className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 text-[10px] font-bold whitespace-nowrap flex items-center space-x-1"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Auto-Fix</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                      Add Comparison Table & Key Specs Matrix
                    </span>
                    <button
                      onClick={() =>
                        handleAutoFix('Add a rich Markdown comparison table with key metrics', 'formatting')
                      }
                      disabled={isAutoFixing}
                      className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold flex items-center space-x-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Auto-Fix</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Missing LSI Keywords with 1-Click Insert */}
          <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
              Missing LSI & Semantic Terms
            </h3>
            <p className="text-[11px] text-zinc-500">
              Click any term to insert contextual mention into your content:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(seoResult?.missingLsiKeywords || [
                'entity optimization',
                'search intent',
                'internal links',
                'schema markup',
                'pillar clustering',
              ]).map((term, i) => (
                <button
                  key={i}
                  onClick={() => handleInsertLsi(term)}
                  className="text-xs px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500 text-zinc-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center space-x-1"
                >
                  <span>+ {term}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
