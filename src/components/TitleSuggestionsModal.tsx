import React, { useState, useEffect } from 'react';
import { Sparkles, Check, RefreshCw, X, ArrowRight, Lightbulb } from 'lucide-react';
import { api } from '../services/api';

interface TitleSuggestionsModalProps {
  keyword: string;
  language: string;
  articleType: string;
  isOpen: boolean;
  onClose: () => void;
  onSelectTitle: (title: string) => void;
}

export const TitleSuggestionsModal: React.FC<TitleSuggestionsModalProps> = ({
  keyword,
  language,
  articleType,
  isOpen,
  onClose,
  onSelectTitle,
}) => {
  const [titles, setTitles] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);

  const fetchTitles = async () => {
    if (!keyword.trim()) return;
    setIsLoading(true);
    try {
      const generated = await api.generateTitles({
        keyword,
        language,
        articleType,
      });
      setTitles(generated);
      if (generated.length > 0) {
        setSelectedTitle(generated[0]);
      }
    } catch (e) {
      console.error(e);
      // Fallback sensible SEO titles
      const cleanKw = keyword.trim();
      setTitles([
        `The Definitive Guide to ${cleanKw} in 2026`,
        `10 Proven Strategies for ${cleanKw} (Tested & Ranked)`,
        `How to Master ${cleanKw}: Step-by-Step for Beginners`,
        `Why ${cleanKw} Matters More Than Ever (And How to Win)`,
        `${cleanKw}: Everything You Need to Know (Expert Review)`,
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && keyword) {
      fetchTitles();
    }
  }, [isOpen, keyword]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-50/50 via-white to-purple-50/50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">AI Title Generator</h3>
              <p className="text-xs text-slate-500">
                High-CTR, search-optimized headlines for &quot;<strong>{keyword}</strong>&quot;
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Titles List */}
        <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-3 text-slate-500">
              <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-semibold text-slate-700">Crafting irresistible SEO headlines...</p>
            </div>
          ) : (
            titles.map((t, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedTitle(t)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start justify-between space-x-3 ${
                  selectedTitle === t
                    ? 'border-indigo-600 bg-indigo-50/60 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      selectedTitle === t
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-xs font-medium text-slate-900 leading-relaxed">{t}</span>
                </div>
                {selectedTitle === t && (
                  <Check className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={fetchTitles}
            disabled={isLoading}
            className="px-3 py-2 rounded-xl text-slate-600 hover:bg-slate-200/70 text-xs font-medium flex items-center space-x-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Regenerate Titles</span>
          </button>
          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              disabled={!selectedTitle || isLoading}
              onClick={() => {
                if (selectedTitle) {
                  onSelectTitle(selectedTitle);
                  onClose();
                }
              }}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold shadow-xs flex items-center space-x-1.5 transition-colors"
            >
              <span>Use Selected Title</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
