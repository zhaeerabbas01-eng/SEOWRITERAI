import React, { useState, useEffect } from 'react';
import {
  Search,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Layers,
  ArrowRight,
  Globe,
  HelpCircle,
  ListOrdered,
} from 'lucide-react';
import { SerpCompetitorData } from '../types';
import { api } from '../services/api';

interface SerpResearchModalProps {
  keyword: string;
  isOpen: boolean;
  onClose: () => void;
  onSelectKeywordToGenerate: (kw: string, outlineHint?: string) => void;
}

export const SerpResearchModal: React.FC<SerpResearchModalProps> = ({
  keyword,
  isOpen,
  onClose,
  onSelectKeywordToGenerate,
}) => {
  const [searchQuery, setSearchQuery] = useState(keyword || 'best ai writing software');
  const [country, setCountry] = useState('US');
  const [isLoading, setIsLoading] = useState(false);
  const [serpData, setSerpData] = useState<SerpCompetitorData | null>(null);

  const fetchSerp = async (kw: string) => {
    if (!kw.trim()) return;
    setIsLoading(true);
    try {
      const data = await api.analyzeSerp(kw, country);
      setSerpData(data);
    } catch (err) {
      console.error('Failed to fetch SERP analysis:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && keyword) {
      setSearchQuery(keyword);
      fetchSerp(keyword);
    }
  }, [isOpen, keyword]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
      <div className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header & Search Bar */}
        <div className="p-6 border-b border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                <Search className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Live SERP Competitor Intelligence
                </h3>
                <p className="text-xs text-slate-500">
                  Analyze competitor heading structure, average word count, and intent gaps.
                </p>
              </div>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-sm font-bold">
              ✕
            </button>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchSerp(searchQuery)}
                placeholder="Enter search keyword to analyze top 10 rankings..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-xs"
              />
            </div>

            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="US">🇺🇸 United States</option>
              <option value="UK">🇬🇧 United Kingdom</option>
              <option value="DE">🇩🇪 Germany</option>
              <option value="FR">🇫🇷 France</option>
              <option value="CA">🇨🇦 Canada</option>
              <option value="AU">🇦🇺 Australia</option>
            </select>

            <button
              onClick={() => fetchSerp(searchQuery)}
              disabled={isLoading}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold shadow-xs flex items-center space-x-1.5 flex-shrink-0"
            >
              {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <span>Analyze SERP</span>}
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <div className="p-16 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-800">
                Querying Google Search & Extracting Entities...
              </p>
            </div>
          ) : serpData ? (
            <div className="space-y-6">
              {/* Summary Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Target Keyword</span>
                  <span className="text-sm font-extrabold text-indigo-600 capitalize mt-0.5 block truncate">
                    {serpData.keyword}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Average Word Count</span>
                  <span className="text-base font-extrabold text-slate-900 mt-0.5 block">
                    {serpData.avgWordCount || 2150} words
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Dominant Headings</span>
                  <span className="text-xs font-semibold text-emerald-600 mt-1 block">
                    {serpData.dominantHeadings?.length || 5} core H2 themes
                  </span>
                </div>
              </div>

              {/* People Also Ask */}
              {serpData.peopleAlsoAsk && serpData.peopleAlsoAsk.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                    <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                    <span>People Also Ask (PAA Questions to Answer)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {serpData.peopleAlsoAsk.map((q, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200 text-xs text-amber-900 font-medium flex items-center space-x-2"
                      >
                        <span className="text-amber-600 font-bold">?</span>
                        <span>{q}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Competitors List */}
              {serpData.topResults && serpData.topResults.length > 0 && (
                <div className="space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                    Top Ranking Competitors on Google (Position 1–5)
                  </span>

                  <div className="space-y-3">
                    {serpData.topResults.map((comp) => (
                      <div
                        key={comp.rank}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-[10px]">
                              #{comp.rank}
                            </span>
                            <h4 className="font-bold text-slate-900">{comp.title}</h4>
                          </div>
                          <span className="text-[11px] text-slate-400">{comp.estimatedWordCount} words</span>
                        </div>

                        {comp.snippet && (
                          <p className="text-slate-500 text-[11px] italic pl-7">
                            "{comp.snippet}"
                          </p>
                        )}

                        {comp.headings && comp.headings.length > 0 && (
                          <div className="pl-7 space-y-1 pt-1">
                            <span className="text-[10px] text-slate-400 font-semibold uppercase block">
                              Extracted H2 Headings:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {comp.headings.map((h, hi) => (
                                <span
                                  key={hi}
                                  className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] text-slate-600"
                                >
                                  {h}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 flex justify-between items-center bg-slate-50">
          <button onClick={onClose} className="px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-800">
            Close
          </button>
          <button
            onClick={() => {
              onSelectKeywordToGenerate(searchQuery);
              onClose();
            }}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center space-x-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Outranking Article in Studio</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};
