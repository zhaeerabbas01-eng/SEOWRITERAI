import React, { useState } from 'react';
import {
  ShoppingBag,
  Plus,
  Trash2,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Save,
  Table,
  CheckCircle2,
  Star,
  Zap,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import confetti from 'canvas-confetti';
import { Document, Workspace } from '../types';
import { api } from '../services/api';
import { storage } from '../services/storage';
import { firebaseService } from '../services/firebase';

interface AffiliateRoundupToolProps {
  workspace: Workspace;
  onOpenDocument?: (doc: Document) => void;
  onOpenPricing: () => void;
  onOpenAuth?: () => void;
}

interface ProductItem {
  name: string;
  bestFor: string;
  priceRange: string;
  keyFeatures: string;
  pros: string;
  cons: string;
}

export const AffiliateRoundupTool: React.FC<AffiliateRoundupToolProps> = ({
  workspace,
  onOpenDocument,
  onOpenPricing,
  onOpenAuth,
}) => {
  const [productCategory, setProductCategory] = useState('Compact Espresso Machines');
  const [targetKeyword, setTargetKeyword] = useState('best compact espresso machines');
  const [language, setLanguage] = useState('English (US)');

  const [products, setProducts] = useState<ProductItem[]>([
    {
      name: 'Breville Bambino Plus',
      bestFor: 'Best Overall Compact',
      priceRange: '$$$ ($499)',
      keyFeatures: '3-second ThermoJet heatup, automatic microfoam milk texturing, 54mm portafilter',
      pros: 'Super fast heatup, excellent auto milk frothing, compact 7.7-inch footprint',
      cons: 'Plastic tamper included in box, smaller 64oz water reservoir',
    },
    {
      name: 'De’Longhi Dedica Deluxe',
      bestFor: 'Best Budget Slim Pick',
      priceRange: '$ ($299)',
      keyFeatures: '15-bar pump, 6-inch ultra-narrow design, adjustable manual milk frother',
      pros: 'Extremely narrow fit for tight countertops, great entry-level price, durable stainless chassis',
      cons: 'Manual milk frother takes practice, lighter weight slides on smooth counters',
    },
    {
      name: 'Gaggia Classic Pro',
      bestFor: 'Best for Home Barista Enthusiasts',
      priceRange: '$$$ ($449)',
      keyFeatures: 'Commercial 58mm portafilter, 3-way solenoid valve, commercial steam wand',
      pros: 'Standard 58mm accessories fit, heavy-duty build quality, easily moddable',
      cons: 'Longer 4-minute warmup time, traditional single boiler requires temp surfing',
    },
  ]);

  const [generatedContent, setGeneratedContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleAddProduct = () => {
    setProducts([
      ...products,
      {
        name: '',
        bestFor: 'Best Value',
        priceRange: '$$',
        keyFeatures: '',
        pros: '',
        cons: '',
      },
    ]);
  };

  const handleRemoveProduct = (idx: number) => {
    setProducts(products.filter((_, i) => i !== idx));
  };

  const handleProductChange = (idx: number, field: keyof ProductItem, val: string) => {
    const updated = [...products];
    updated[idx][field] = val;
    setProducts(updated);
  };

  const handleGenerate = async () => {
    if (!productCategory || !targetKeyword || products.length === 0) return;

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
      alert(usageCheck.message || 'Free trial limit reached (2/2 articles used). Please upgrade or add credits via NayaPay to continue generating.');
      onOpenPricing();
      return;
    }

    if (usageCheck.updatedUser) {
      storage.setUser(usageCheck.updatedUser);
    }

    setIsGenerating(true);
    storage.deductCredits(workspace.id, 1, `Affiliate Roundup: ${productCategory}`);

    try {
      const res = await api.generateAffiliateRoundup({
        productCategory,
        targetKeyword,
        products,
        language,
        tone: 'Objective Buyer Advocate & Gear Specialist',
      });

      setGeneratedContent(res.content);
      try {
        confetti({ particleCount: 70, spread: 70 });
      } catch (e) {}
    } catch (err) {
      console.error('Affiliate generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveDoc = () => {
    if (!generatedContent) return;

    const doc: Document = {
      id: 'doc_' + Date.now(),
      workspaceId: workspace.id,
      title: `Best ${productCategory} in 2026: Tested & Reviewed`,
      content: generatedContent,
      status: 'draft',
      keyword: targetKeyword,
      secondaryKeywords: ['buyer guide', 'pros and cons', 'comparison table', 'testing methodology'],
      language,
      wordCount: generatedContent.split(/\s+/).filter(Boolean).length,
      seoScore: 92,
      metaTitle: `Best ${productCategory} in 2026 | Reviewed & Tested`,
      metaDescription: `We tested top ${productCategory} for performance, build, and value. Check out our definitive top picks with comparison tables and buyer advice.`,
      slug: `best-${targetKeyword.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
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
        <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-1.5 border border-indigo-200 dark:border-indigo-800">
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>High-Converting Affiliate Engine</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Amazon & Affiliate Product Roundup Writer
        </h1>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
          Generate comprehensive product roundups with comparison matrix tables, "Best For" badges, detailed pros/cons, and buying guide chapters.
        </p>
      </div>

      {/* Top Config Form */}
      <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Product Category <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={productCategory}
            onChange={(e) => setProductCategory(e.target.value)}
            placeholder="e.g., Compact Espresso Machines"
            className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Primary Target Keyword <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={targetKeyword}
            onChange={(e) => setTargetKeyword(e.target.value)}
            placeholder="e.g., best compact espresso machines"
            className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-medium text-zinc-900 dark:text-white"
          >
            <option value="English (US)">English (US)</option>
            <option value="German (Deutsch)">German</option>
            <option value="Spanish (Español)">Spanish</option>
            <option value="French (Français)">French</option>
          </select>
        </div>
      </div>

      {/* Product Items List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500/20" />
            <span>Products to Include in Roundup ({products.length})</span>
          </h2>
          <button
            onClick={handleAddProduct}
            className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline flex items-center space-x-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Product</span>
          </button>
        </div>

        <div className="space-y-3">
          {products.map((p, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  #{idx + 1} Product Entry
                </span>
                {products.length > 1 && (
                  <button
                    onClick={() => handleRemoveProduct(idx)}
                    className="text-zinc-400 hover:text-rose-500"
                    title="Remove product"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-0.5">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={p.name}
                    onChange={(e) => handleProductChange(idx, 'name', e.target.value)}
                    placeholder="e.g. Breville Bambino Plus"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-0.5">
                    "Best For" Badge
                  </label>
                  <input
                    type="text"
                    value={p.bestFor}
                    onChange={(e) => handleProductChange(idx, 'bestFor', e.target.value)}
                    placeholder="e.g. Best Overall Compact"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-0.5">
                    Price Bracket
                  </label>
                  <input
                    type="text"
                    value={p.priceRange}
                    onChange={(e) => handleProductChange(idx, 'priceRange', e.target.value)}
                    placeholder="e.g. $$$ ($499)"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-0.5">
                    Key Features
                  </label>
                  <input
                    type="text"
                    value={p.keyFeatures}
                    onChange={(e) => handleProductChange(idx, 'keyFeatures', e.target.value)}
                    placeholder="3-sec heatup, 54mm portafilter"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 mb-0.5">
                    Pros (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={p.pros}
                    onChange={(e) => handleProductChange(idx, 'pros', e.target.value)}
                    placeholder="Fast heatup, compact, great milk foam"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-rose-500 mb-0.5">
                    Cons (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={p.cons}
                    onChange={(e) => handleProductChange(idx, 'cons', e.target.value)}
                    placeholder="Plastic tamper, small tank"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Generating Complete Buying Guide & Matrix...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate Full Affiliate Roundup (1 Credit)</span>
            </>
          )}
        </button>
      </div>

      {/* Generated Preview */}
      {generatedContent && (
        <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Generated Affiliate Buying Guide
            </h3>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(generatedContent);
                  setIsCopied(true);
                  setTimeout(() => setIsCopied(false), 2000);
                }}
                className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center space-x-1"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopied ? 'Copied' : 'Copy MD'}</span>
              </button>

              <button
                onClick={handleSaveDoc}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm flex items-center space-x-1"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaved ? 'Saved as Doc!' : 'Save to Library'}</span>
              </button>
            </div>
          </div>

          <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm prose prose-zinc dark:prose-invert max-w-none prose-table:border prose-th:bg-zinc-100 dark:prose-th:bg-zinc-800 prose-th:p-2 prose-td:p-2">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{generatedContent}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
};
