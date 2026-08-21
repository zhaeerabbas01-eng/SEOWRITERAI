import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Globe,
  Mic,
  Image as ImageIcon,
  HelpCircle,
  Scale,
  MapPin,
  Link as LinkIcon,
  ListOrdered,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { BrandVoice } from '../types';

interface SuperPageWorkspaceProps {
  brandVoices: BrandVoice[];
  onLaunchSuperPage: (config: {
    prompt: string;
    targetCountry: string;
    brandVoiceId: string;
    imageType: string;
    articleType: string;
  }) => void;
}

export const SuperPageWorkspace: React.FC<SuperPageWorkspaceProps> = ({
  brandVoices,
  onLaunchSuperPage,
}) => {
  const [prompt, setPrompt] = useState('');
  const [targetCountry, setTargetCountry] = useState('United States');
  const [selectedBrandVoiceId, setSelectedBrandVoiceId] = useState('');
  const [imageType, setImageType] = useState('Z-Image (Pro)');

  const SUPER_PAGE_EXAMPLES = [
    {
      id: 'comparison',
      title: 'Product Comparison Page',
      icon: Scale,
      iconColor: 'text-indigo-600',
      bgColor: 'bg-indigo-50/60',
      borderColor: 'border-indigo-100',
      sample: 'Compare Shopify vs WooCommerce in 2026: Pricing, Ease of Use, Scalability & SEO Features',
      articleType: 'Product Comparison',
    },
    {
      id: 'local',
      title: 'Local Service Page',
      icon: MapPin,
      iconColor: 'text-teal-600',
      bgColor: 'bg-teal-50/60',
      borderColor: 'border-teal-100',
      sample: 'Top Emergency Plumbing & Drain Cleaning Services in Austin, TX (Licensed & 24/7)',
      articleType: 'Local Service',
    },
    {
      id: 'reference',
      title: 'Content with Reference URL',
      icon: LinkIcon,
      iconColor: 'text-purple-600',
      bgColor: 'bg-purple-50/60',
      borderColor: 'border-purple-100',
      sample: 'Deep-dive analysis on the latest Google March 2026 Core Algorithm Update & Helpful Content Guidelines',
      articleType: 'Reference Analysis',
    },
    {
      id: 'listicle',
      title: 'Listicle Blog Page',
      icon: ListOrdered,
      iconColor: 'text-amber-600',
      bgColor: 'bg-amber-50/60',
      borderColor: 'border-amber-100',
      sample: '15 High-Protein Vegan Meal Prep Recipes That Take Under 20 Minutes',
      articleType: 'Listicle Blog',
    },
    {
      id: 'guide',
      title: 'Guides with Product Recommendations',
      icon: BookOpen,
      iconColor: 'text-blue-600',
      bgColor: 'bg-blue-50/60',
      borderColor: 'border-blue-100',
      sample: 'How to Build a High-Yield Home Audio Studio: Essential Gear, Acoustic Treatment & Setup',
      articleType: 'Buyer Guide',
    },
  ];

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) return;

    onLaunchSuperPage({
      prompt: prompt.trim(),
      targetCountry,
      brandVoiceId: selectedBrandVoiceId,
      imageType,
      articleType: 'Super Page',
    });
  };

  const handleApplyExample = (ex: typeof SUPER_PAGE_EXAMPLES[0]) => {
    setPrompt(ex.sample);
    onLaunchSuperPage({
      prompt: ex.sample,
      targetCountry,
      brandVoiceId: selectedBrandVoiceId,
      imageType,
      articleType: ex.articleType,
    });
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 space-y-12 animate-in fade-in">
      {/* Title */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight flex items-center justify-center space-x-2">
          <span>What&apos;s your</span>
          <span className="text-indigo-600 font-extrabold">Super Page</span>
          <span>today?</span>
          <HelpCircle className="w-5 h-5 text-slate-400 cursor-help" />
        </h1>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          One intuitive prompt generates complete, publish-ready SEO landing pages, comparisons, local hubs, or guides.
        </p>
      </div>

      {/* Main Omnibox Prompt Container */}
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-3xl mx-auto rounded-3xl bg-white border-2 border-slate-200/90 shadow-xl shadow-indigo-100/30 p-4 sm:p-6 space-y-4 focus-within:border-indigo-600 focus-within:ring-4 focus-within:ring-indigo-100/60 transition-all"
      >
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter keyword or instructions..."
          rows={3}
          className="w-full resize-none border-none outline-none text-slate-900 placeholder:text-slate-400 text-base md:text-lg font-medium p-1 bg-transparent leading-relaxed"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />

        {/* Quick Configuration Chips & Submit Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            {/* Target Country Chip */}
            <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={targetCountry}
                onChange={(e) => setTargetCountry(e.target.value)}
                className="bg-transparent border-none outline-none cursor-pointer text-xs font-semibold text-slate-800 pr-1"
              >
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Canada">Canada</option>
                <option value="Australia">Australia</option>
                <option value="Germany">Germany</option>
                <option value="France">France</option>
                <option value="Spain">Spain</option>
                <option value="India">India</option>
                <option value="Pakistan">Pakistan</option>
              </select>
            </div>

            {/* Brand Voice Chip */}
            <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
              <Mic className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={selectedBrandVoiceId}
                onChange={(e) => setSelectedBrandVoiceId(e.target.value)}
                className="bg-transparent border-none outline-none cursor-pointer text-xs font-semibold text-slate-800 pr-1"
              >
                <option value="">Brand Voice: None</option>
                {brandVoices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Image Chip */}
            <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
              <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={imageType}
                onChange={(e) => setImageType(e.target.value)}
                className="bg-transparent border-none outline-none cursor-pointer text-xs font-semibold text-slate-800 pr-1"
              >
                <option value="Z-Image (Pro)">Z-Image (Pro)</option>
                <option value="Unsplash Photos">Unsplash Photos</option>
                <option value="None">No Images</option>
              </select>
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={!prompt.trim()}
            className="w-10 h-10 rounded-full bg-slate-900 hover:bg-indigo-600 disabled:opacity-30 disabled:hover:bg-slate-900 text-white flex items-center justify-center transition-all shadow-md flex-shrink-0"
            title="Generate Super Page (Ctrl+Enter)"
          >
            <Send className="w-4 h-4 translate-x-0.5" />
          </button>
        </div>
      </form>

      {/* Examples Grid */}
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
          Examples
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {SUPER_PAGE_EXAMPLES.slice(0, 3).map((ex) => {
            const Icon = ex.icon;
            return (
              <button
                key={ex.id}
                onClick={() => handleApplyExample(ex)}
                className="px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 flex items-center space-x-2 transition-all shadow-xs hover:shadow-sm"
              >
                <Icon className={`w-4 h-4 ${ex.iconColor}`} />
                <span>{ex.title}</span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {SUPER_PAGE_EXAMPLES.slice(3).map((ex) => {
            const Icon = ex.icon;
            return (
              <button
                key={ex.id}
                onClick={() => handleApplyExample(ex)}
                className="px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 flex items-center space-x-2 transition-all shadow-xs hover:shadow-sm"
              >
                <Icon className={`w-4 h-4 ${ex.iconColor}`} />
                <span>{ex.title}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
