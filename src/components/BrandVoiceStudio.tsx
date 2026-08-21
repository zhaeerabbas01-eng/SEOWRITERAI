import React, { useState } from 'react';
import {
  Mic,
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  BookOpen,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { BrandVoice, Workspace } from '../types';
import { api } from '../services/api';
import { storage } from '../services/storage';

interface BrandVoiceStudioProps {
  workspace: Workspace;
  brandVoices: BrandVoice[];
  onVoicesUpdated: () => void;
}

export const BrandVoiceStudio: React.FC<BrandVoiceStudioProps> = ({
  workspace,
  brandVoices,
  onVoicesUpdated,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [voiceName, setVoiceName] = useState('');
  const [voiceDescription, setVoiceDescription] = useState('');
  const [sampleText, setSampleText] = useState('');
  const [isTraining, setIsTraining] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState<BrandVoice | null>(brandVoices[0] || null);

  const sampleCorporateText = `We believe high-growth companies shouldn't be held back by fragile legacy infrastructure. Our autonomous data engine processes 12 million events per second with sub-millisecond p99 latency, allowing your engineering teams to focus purely on product innovation rather than pipeline maintenance. Here is how our three-phase rollout reduces your infrastructure overhead by 40% in under 30 days.`;

  const handleTrainVoice = async () => {
    if (!voiceName.trim() || !sampleText.trim()) return;

    setIsTraining(true);
    try {
      const res = await api.trainBrandVoice({
        name: voiceName,
        sampleText,
        description: voiceDescription,
      });

      const newVoice: BrandVoice = {
        id: 'bv_' + Date.now(),
        workspaceId: workspace.id,
        name: res.name,
        description: res.description,
        sampleText,
        styleProfile: res.styleProfile,
        createdAt: new Date().toISOString(),
      };

      storage.saveBrandVoice(newVoice);
      onVoicesUpdated();
      setSelectedVoice(newVoice);
      setShowCreateModal(false);
      setVoiceName('');
      setVoiceDescription('');
      setSampleText('');

      try {
        confetti({ particleCount: 70, spread: 60 });
      } catch (e) {}
    } catch (err) {
      console.error('Failed to train brand voice:', err);
    } finally {
      setIsTraining(false);
    }
  };

  const handleDeleteVoice = (id: string) => {
    storage.deleteBrandVoice(id);
    onVoicesUpdated();
    if (selectedVoice?.id === id) {
      const remaining = brandVoices.filter((v) => v.id !== id);
      setSelectedVoice(remaining[0] || null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-violet-50 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-1.5 border border-violet-200 dark:border-violet-800">
            <Mic className="w-3.5 h-3.5" />
            <span>Style Extraction & Persona Mimicry</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Brand Voice Studio
          </h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
            Train custom AI writing personas from your best blog posts and company guidelines. ContentForge AI will mimic your exact cadence, vocabulary, and formatting.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm flex items-center space-x-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Train New Brand Voice</span>
        </button>
      </div>

      {/* Main Grid: Voices List (4 cols) + Voice DNA Inspector (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left List */}
        <div className="lg:col-span-4 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block px-1">
            Available Voices ({brandVoices.length})
          </span>

          <div className="space-y-2">
            {brandVoices.map((voice) => (
              <button
                key={voice.id}
                onClick={() => setSelectedVoice(voice)}
                className={`w-full p-4 rounded-2xl border text-left transition-all ${
                  selectedVoice?.id === voice.id
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                    🎙️ {voice.name}
                  </span>
                  {selectedVoice?.id === voice.id && (
                    <span className="text-[10px] px-2 py-0.2 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 font-bold">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-zinc-500 line-clamp-2 mt-1">{voice.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Right DNA Inspector */}
        <div className="lg:col-span-8">
          {selectedVoice ? (
            <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
                    <span>{selectedVoice.name}</span>
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">{selectedVoice.description}</p>
                </div>

                {brandVoices.length > 1 && (
                  <button
                    onClick={() => handleDeleteVoice(selectedVoice.id)}
                    className="text-xs text-rose-500 hover:text-rose-600 flex items-center space-x-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Voice</span>
                  </button>
                )}
              </div>

              {/* DNA Attributes Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-[10px] font-bold uppercase text-zinc-400 block">Overall Tone</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 mt-1 block">
                    {selectedVoice.styleProfile?.tone || 'Authoritative & Clear'}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-[10px] font-bold uppercase text-zinc-400 block">Vocabulary Tier</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 mt-1 block">
                    {selectedVoice.styleProfile?.vocabularyLevel || 'Industry Executive'}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-[10px] font-bold uppercase text-zinc-400 block">Cadence / Length</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 mt-1 block">
                    {selectedVoice.styleProfile?.sentenceLength || 'Punchy (12-16 words)'}
                  </span>
                </div>
              </div>

              {/* Do's and Don'ts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 space-y-2 text-xs">
                  <span className="text-[11px] font-bold uppercase text-emerald-800 dark:text-emerald-400 flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Stylistic Do's</span>
                  </span>
                  <ul className="space-y-1 text-emerald-900 dark:text-emerald-300">
                    {(selectedVoice.styleProfile?.dos || ['Lead with metrics and frameworks', 'Use active voice']).map(
                      (d, i) => (
                        <li key={i}>✓ {d}</li>
                      )
                    )}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 space-y-2 text-xs">
                  <span className="text-[11px] font-bold uppercase text-rose-800 dark:text-rose-400 flex items-center space-x-1.5">
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Stylistic Don'ts</span>
                  </span>
                  <ul className="space-y-1 text-rose-900 dark:text-rose-300">
                    {(selectedVoice.styleProfile?.donts || ['Avoid generic buzzwords', 'No fluff intros']).map(
                      (d, i) => (
                        <li key={i}>✕ {d}</li>
                      )
                    )}
                  </ul>
                </div>
              </div>

              {/* Sample excerpt */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Sample Writing Excerpt Provided
                </span>
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-600 dark:text-zinc-400 leading-relaxed max-h-40 overflow-y-auto">
                  {selectedVoice.sampleText}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 text-xs">
              Select or train a brand voice to inspect its Style DNA.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Train New Voice */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Train New Brand Voice
                </h3>
                <p className="text-xs text-zinc-500">
                  Paste 100–500 words of your best writing to extract stylistic rules.
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-zinc-400 hover:text-zinc-600 text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Voice Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value)}
                  placeholder="e.g., TechCrunch Columnist Voice"
                  className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Sample Writing Text <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceName('Enterprise Infrastructure Voice');
                      setSampleText(sampleCorporateText);
                    }}
                    className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Paste sample text
                  </button>
                </div>
                <textarea
                  rows={8}
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                  placeholder="Paste 1–3 paragraphs representing your signature style..."
                  className="w-full p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-900"
              >
                Cancel
              </button>
              <button
                onClick={handleTrainVoice}
                disabled={!voiceName.trim() || !sampleText.trim() || isTraining}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold shadow-sm flex items-center space-x-1.5"
              >
                {isTraining ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Extracting Voice DNA...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Train Voice Profile</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
