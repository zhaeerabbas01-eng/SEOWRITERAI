import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Zap,
  TrendingDown,
  Layers,
  SearchCheck,
  Share2,
  Mic,
  CheckCircle2,
  Star,
  ExternalLink,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenPricing: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterApp,
  onOpenPricing,
}) => {
  const [articleVolume, setArticleVolume] = useState(100);

  // Price calculations
  const cfPrice = Math.round(articleVolume * 0.20);
  const compPrice = Math.round(articleVolume * 0.75);
  const savings = Math.max(0, compPrice - cfPrice);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/90 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="font-extrabold text-base tracking-tight text-slate-900">
                ContentForge<span className="text-indigo-600">AI</span>
              </span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 font-bold border border-indigo-200">
                Neural Core v3.7
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onOpenPricing}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Pricing (50% Off)
            </button>
            <button
              onClick={onEnterApp}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition-all flex items-center space-x-1.5"
            >
              <span>Launch Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-12 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-200 animate-in fade-in">
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          <span>The Next-Gen SEO Content Engine Powered by Advanced Neural Intelligence</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 leading-[1.15]">
          SERP-Ranked Long-Form Articles in 1 Click.{' '}
          <span className="text-indigo-600">
            At Half the Competitor Price.
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Generate factually accurate, structured blog posts, affiliate buyer roundups, and comparison matrices informed by real-time Google search competitor data.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={onEnterApp}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Start Generating Free (5 Credits Included)</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>
          <button
            onClick={onOpenPricing}
            className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-200 hover:bg-white text-slate-800 font-semibold text-xs transition-colors"
          >
            View Pricing Calculator
          </button>
        </div>

        {/* Social Proof Stats */}
        <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto text-center border-t border-slate-200">
          <div>
            <span className="block text-xl font-black text-slate-900">12,500+</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Articles Generated</span>
          </div>
          <div>
            <span className="block text-xl font-black text-emerald-600">54%</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Cost Reduction</span>
          </div>
          <div>
            <span className="block text-xl font-black text-slate-900">35+</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Languages Supported</span>
          </div>
          <div>
            <span className="block text-xl font-black text-indigo-600">92/100</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Average SEO Score</span>
          </div>
        </div>
      </section>

      {/* Feature Bento Grid */}
      <section className="py-14 bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Built for SEO Dominance
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Everything Needed to Scale Organic Traffic
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Card 1 */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">1-Click Long-Form Articles</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Stream 1,500 to 4,000-word articles in real-time with automatic markdown formatting, comparison tables, FAQ schema, and key takeaways.
              </p>
            </div>

            {/* Card 2 */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Async Bulk Generator</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Paste up to 50 keyword rows or upload CSVs to generate programmatic clusters with live queue progress and automatic WordPress push.
              </p>
            </div>

            {/* Card 3 */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
                <SearchCheck className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Live 20+ Factor SEO Scorer</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Audit keyword density, LSI entity coverage, and heading health with 1-Click AI Auto-Fix that repairs shortcomings automatically.
              </p>
            </div>

            {/* Card 4 */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center font-bold">
                <Mic className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Brand Voice Studio</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Train AI personas from your existing published blog posts to match your company’s exact cadence, vocabulary, and stylistic rules.
              </p>
            </div>

            {/* Card 5 */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                <Share2 className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">WordPress & Webflow Sync</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Connect your WordPress REST API or Webflow CMS collections for automated draft publication with featured image tags and meta titles.
              </p>
            </div>

            {/* Card 6 */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Anti-AI Detector Cadence</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Our proprietary neural engine generates natural, human sentence burstiness with varied paragraph lengths that avoid robotic repetition.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Price Comparison Calculator */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Cost Advantage Calculator
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Calculate Your Monthly SEO Savings
          </h2>
          <p className="text-xs text-slate-500">
            Compare ContentForge AI against legacy platforms like SEOWriting, Surfer AI, and Jasper.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-5 shadow-xs">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Monthly Articles Needed:
              </label>
              <span className="text-base font-black text-indigo-600">
                {articleVolume} Articles / month
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={500}
              step={10}
              value={articleVolume}
              onChange={(e) => setArticleVolume(Number(e.target.value))}
              className="w-full accent-indigo-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 text-center">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">ContentForge AI</span>
              <span className="text-xl font-black text-emerald-600 mt-0.5 block">
                ${cfPrice}/mo
              </span>
              <span className="text-[10px] text-slate-500">~$0.20 per article</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Competitors (Avg)</span>
              <span className="text-xl font-black text-slate-500 mt-0.5 block">
                ${compPrice}/mo
              </span>
              <span className="text-[10px] text-slate-500">~$0.75+ per article</span>
            </div>

            <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200">
              <span className="text-[10px] text-indigo-700 font-bold uppercase block">
                Your Monthly Profit
              </span>
              <span className="text-xl font-black text-indigo-600 mt-0.5 block">
                +${savings}/mo
              </span>
              <span className="text-[10px] text-indigo-600 font-semibold">50%+ retained</span>
            </div>
          </div>

          <div className="text-center pt-1">
            <button
              onClick={onEnterApp}
              className="px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition-all"
            >
              Claim Your 5 Free Test Credits →
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200 text-center text-xs text-slate-500">
        <p>© 2026 ContentForge AI • Autonomous Content Intelligence Platform.</p>
      </footer>
    </div>
  );
};
