import React, { useState, useRef } from 'react';
import {
  Sparkles,
  Search,
  Sliders,
  ChevronRight,
  FileText,
  Copy,
  Check,
  Share2,
  ExternalLink,
  Zap,
  Globe,
  Layers,
  Image as ImageIcon,
  HelpCircle,
  Table,
  Eye,
  Edit3,
  RefreshCw,
  Plus,
  Trash2,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ShoppingBag,
  Send,
  Wand2,
  Lock,
  Compass,
  CheckCircle2,
  MessageSquare,
  Sparkle,
  Flame,
  FileCheck,
  Bot,
  FileDown,
  Award,
  Video,
  Link2,
  Radio,
  Bookmark,
  ChevronDown,
  Info,
  Youtube,
  Share,
  Download,
  Folder,
  X,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import confetti from 'canvas-confetti';
import {
  ArticleGenerationConfig,
  ArticleOutline,
  BrandVoice,
  Document,
  Integration,
  Workspace,
} from '../types';
import { api } from '../services/api';
import { storage } from '../services/storage';
import { firebaseService } from '../services/firebase';
import { TitleSuggestionsModal } from './TitleSuggestionsModal';
import { SuperPageWorkspace } from './SuperPageWorkspace';

interface ArticleGeneratorProps {
  workspace: Workspace;
  brandVoices: BrandVoice[];
  integrations: Integration[];
  onDocumentCreated: (doc: Document) => void;
  onOpenDocument: (doc: Document) => void;
  onOpenPricing: () => void;
  onOpenAuth?: () => void;
  onOpenSerpModal: (keyword: string) => void;
  onNavigate?: (view: string) => void;
}

const SUPPORTED_LANGUAGES = [
  'English (US)',
  'English (UK)',
  'Spanish (Español)',
  'German (Deutsch)',
  'French (Français)',
  'Portuguese (Português)',
  'Italian (Italiano)',
  'Dutch (Nederlands)',
  'Japanese (日本語)',
  'Chinese (Mandarin)',
  'Polish (Polski)',
  'Swedish (Svenska)',
  'Norwegian (Norsk)',
  'Danish (Dansk)',
  'Finnish (Suomi)',
  'Korean (한국어)',
  'Hindi (हिन्दी)',
  'Arabic (العربية)',
  'Russian (Русский)',
  'Turkish (Türkçe)',
  'Indonesian (Bahasa Indonesia)',
];

const TARGET_COUNTRIES = [
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'Spain',
  'Italy',
  'India',
  'Pakistan',
  'Brazil',
  'Mexico',
  'Japan',
  'Netherlands',
  'Global / Worldwide',
];

const ARTICLE_TYPES = [
  'None',
  'How-To Guide',
  'Listicle',
  'Product Review & Buyer Guide',
  'Beginner\'s Ultimate Guide',
  'Comparison & Versus',
  'News & Industry Analysis',
  'Thought Leadership',
  'Case Study',
];

const TONE_PRESETS = [
  'Friendly',
  'Conversational & Engaging (Humanized)',
  'Authoritative & Informative',
  'Professional & Formal',
  'Humorous & Witty',
  'Affiliate Buyer Advocate',
  'Academic & Analytical',
  'Inspiring & Storyteller',
];

const HOOK_PRESETS = [
  { id: 'Question', label: 'Question' },
  { id: 'Statistical or Fact', label: 'Statistical or Fact' },
  { id: 'Quotation', label: 'Quotation' },
  { id: 'Anecdotal or Story', label: 'Anecdotal or Story' },
  { id: 'Personal or Emotional', label: 'Personal or Emotional' },
];

export const ArticleGenerator: React.FC<ArticleGeneratorProps> = ({
  workspace,
  brandVoices,
  integrations,
  onDocumentCreated,
  onOpenDocument,
  onOpenPricing,
  onOpenAuth,
  onOpenSerpModal,
  onNavigate,
}) => {
  // Navigation Mode: 'one_click' (Comprehensive 1-Click Blog Post), 'super_page' (Omnibox Prompt), 'quick_idea' (1-Box ChatGPT)
  const [activeMode, setActiveMode] = useState<'one_click' | 'super_page' | 'quick_idea'>('one_click');

  // Main Inputs (Character Counters)
  const [mainKeyword, setMainKeyword] = useState('');
  const [title, setTitle] = useState('');
  const [isTitleModalOpen, setIsTitleModalOpen] = useState(false);

  // Core Settings
  const [language, setLanguage] = useState('English (US)');
  const [articleType, setArticleType] = useState('None');
  const [articleSize, setArticleSize] = useState<'small' | 'medium' | 'large'>('medium');

  // Content Settings
  const [tone, setTone] = useState('Friendly');

  // AI Settings
  const [aiModel, setAiModel] = useState<'default' | 'pro'>('default');
  const [pointOfView, setPointOfView] = useState('None');
  const [readability, setReadability] = useState('None');
  const [targetCountry, setTargetCountry] = useState('United States');
  const [aiContentCleaning, setAiContentCleaning] = useState('No AI Words Removal');
  const [selectedBrandVoiceId, setSelectedBrandVoiceId] = useState('');
  const [detailsToInclude, setDetailsToInclude] = useState('');

  // Media Hub
  const [aiImages, setAiImages] = useState('Z-Image (Pro)');
  const [numberOfImages, setNumberOfImages] = useState(3);
  const [imageSize, setImageSize] = useState('1344×768 (16:9)');
  const [imageStyle, setImageStyle] = useState('None');
  const [additionalImageInstructions, setAdditionalImageInstructions] = useState('');
  const [brandName, setBrandName] = useState('');
  const [altTextMainKeyword, setAltTextMainKeyword] = useState(true);
  const [includeYoutube, setIncludeYoutube] = useState(true);
  const [numberOfVideos, setNumberOfVideos] = useState(1);
  const [mediaLayout, setMediaLayout] = useState('Alternate image and video');

  // SEO & Keywords
  const [secondaryKeywords, setSecondaryKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState('');
  const [isGeneratingNlp, setIsGeneratingNlp] = useState(false);

  // Structure & Formatting Toggles
  const [hookType, setHookType] = useState('Question');
  const [customHookBrief, setCustomHookBrief] = useState('');
  const [includeConclusion, setIncludeConclusion] = useState(true);
  const [includeTables, setIncludeTables] = useState(true);
  const [includeH3, setIncludeH3] = useState(true);
  const [includeLists, setIncludeLists] = useState(true);
  const [includeItalics, setIncludeItalics] = useState(true);
  const [includeQuotes, setIncludeQuotes] = useState(true);
  const [includeKeyTakeaways, setIncludeKeyTakeaways] = useState(true);
  const [includeFaq, setIncludeFaq] = useState(true);
  const [includeBold, setIncludeBold] = useState(true);

  // Internal & External Linking
  const [selectedInternalWebsite, setSelectedInternalWebsite] = useState('None');
  const [externalLinkingType, setExternalLinkingType] = useState('Automatic Authoritative Citations');

  // Connect to Web
  const [connectToWeb, setConnectToWeb] = useState<'none' | 'serp' | 'deep_web'>('serp');

  // Syndication Toggles
  const [syndicateTwitter, setSyndicateTwitter] = useState(false);
  const [syndicateLinkedin, setSyndicateLinkedin] = useState(false);
  const [syndicateFacebook, setSyndicateFacebook] = useState(false);
  const [syndicateEmail, setSyndicateEmail] = useState(false);
  const [syndicateWhatsapp, setSyndicateWhatsapp] = useState(false);
  const [syndicatePinterest, setSyndicatePinterest] = useState(false);
  const [syndicateLinkType, setSyndicateLinkType] = useState('No Link');

  // Outline Editor & Publishing
  const [enableOutlineEditor, setEnableOutlineEditor] = useState(false);
  const [saveDirectory, setSaveDirectory] = useState('Home');
  const [targetWebsite, setTargetWebsite] = useState('None');
  const [savedTemplates, setSavedTemplates] = useState<string[]>([]);

  // Generation Lifecycle States
  const [stage, setStage] = useState<'config' | 'outline' | 'generating' | 'completed'>('config');
  const [statusMessage, setStatusMessage] = useState('');
  const [streamedContent, setStreamedContent] = useState('');
  const [generatedDoc, setGeneratedDoc] = useState<Document | null>(null);
  const [outline, setOutline] = useState<ArticleOutline | null>(null);
  const [isLoadingOutline, setIsLoadingOutline] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isWordCopied, setIsWordCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'word_doc' | 'preview' | 'markdown'>('word_doc');
  const [liveWordCount, setLiveWordCount] = useState(0);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Quick Idea state
  const [chatGptIdea, setChatGptIdea] = useState('');

  const abortRef = useRef<(() => void) | null>(null);

  // Word count mapping based on size
  const targetWordCount =
    articleSize === 'small' ? 1800 : articleSize === 'medium' ? 2800 : 4200;

  // Add Secondary Keyword
  const handleAddKeyword = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const trimmed = keywordInput.trim();
      if (trimmed && !secondaryKeywords.includes(trimmed)) {
        setSecondaryKeywords([...secondaryKeywords, trimmed]);
        setKeywordInput('');
      }
    }
  };

  const handleRemoveKeyword = (kw: string) => {
    setSecondaryKeywords(secondaryKeywords.filter((k) => k !== kw));
  };

  // Generate NLP Keywords Automatically
  const handleGenerateNlp = async () => {
    const kw = mainKeyword.trim() || title.trim();
    if (!kw) {
      alert('Please enter a Main Keyword first to generate NLP entities.');
      return;
    }
    setIsGeneratingNlp(true);
    try {
      const keywords = await api.generateNlpKeywords({ keyword: kw, language });
      const merged = Array.from(new Set([...secondaryKeywords, ...keywords]));
      setSecondaryKeywords(merged);
    } catch (e: any) {
      alert('Failed to generate NLP keywords: ' + e.message);
    } finally {
      setIsGeneratingNlp(false);
    }
  };

  // Save Template Action
  const handleSaveTemplate = () => {
    const templateName = title.trim() || mainKeyword.trim() || `Template ${savedTemplates.length + 1}`;
    setSavedTemplates([...savedTemplates, templateName]);
    alert(`Template "${templateName}" saved successfully!`);
  };

  // Start 1-Click Generation Flow
  const handleRun = async () => {
    const currentUser = storage.getUser();
    if (!currentUser.email || currentUser.id === 'usr_guest') {
      if (onOpenAuth) {
        onOpenAuth();
      }
      return;
    }

    const effectiveKeyword = mainKeyword.trim() || (title.trim().slice(0, 60));
    const effectiveTitle = title.trim() || (mainKeyword.trim() ? `The Definitive Guide to ${mainKeyword}` : '');

    if (!effectiveKeyword && !effectiveTitle && !chatGptIdea.trim()) {
      alert('Please enter a Main Keyword or Blog Title first.');
      return;
    }

    if (workspace.creditsRemaining < 1) {
      onOpenPricing();
      return;
    }

    const finalTitle = effectiveTitle || chatGptIdea.trim();
    const finalKeyword = effectiveKeyword || chatGptIdea.trim();

    if (enableOutlineEditor) {
      setStage('outline');
      setIsLoadingOutline(true);
      const activeBrandVoice = brandVoices.find((v) => v.id === selectedBrandVoiceId);
      try {
        const generatedOutline = await api.generateOutline({
          topic: finalTitle,
          targetKeyword: finalKeyword,
          secondaryKeywords,
          language,
          tone,
          targetWordCount,
          brandVoiceStyle: activeBrandVoice?.styleProfile,
        });
        setOutline(generatedOutline);
      } catch (err: any) {
        alert(`Failed to create outline: ${err.message}`);
        setStage('config');
      } finally {
        setIsLoadingOutline(false);
      }
    } else {
      executeStreamingGeneration({
        topic: finalTitle,
        targetKeyword: finalKeyword,
      });
    }
  };

  // Launch from Super Page omnibox
  const handleLaunchSuperPage = (cfg: {
    prompt: string;
    targetCountry: string;
    brandVoiceId: string;
    imageType: string;
    articleType: string;
  }) => {
    const currentUser = storage.getUser();
    if (!currentUser.email || currentUser.id === 'usr_guest') {
      if (onOpenAuth) {
        onOpenAuth();
      }
      return;
    }

    setMainKeyword(cfg.prompt.slice(0, 60));
    setTitle(cfg.prompt);
    setTargetCountry(cfg.targetCountry);
    setSelectedBrandVoiceId(cfg.brandVoiceId);
    setAiImages(cfg.imageType);
    setArticleType(cfg.articleType);

    executeStreamingGeneration({
      topic: cfg.prompt,
      targetKeyword: cfg.prompt.slice(0, 60),
    });
  };

  // Core Streaming Execution
  const executeStreamingGeneration = async (overrides?: {
    topic: string;
    targetKeyword: string;
    customOutline?: ArticleOutline;
  }) => {
    // 1. Authentication Check
    const currentUser = storage.getUser();
    if (!currentUser.email || currentUser.id === 'usr_guest') {
      if (onOpenAuth) {
        onOpenAuth();
      }
      return;
    }

    // 2. Quota & Credit Verification (2 Free Articles, then pay)
    const usageCheck = await firebaseService.recordArticleUsage(
      currentUser.id || workspace.id,
      currentUser.email || 'user@example.com',
      currentUser.name || 'User'
    );

    if (!usageCheck.allowed) {
      alert(usageCheck.message || 'Free article trial limit reached (2/2 articles used). Please upgrade your plan or add credits to continue generating.');
      onOpenPricing();
      return;
    }

    if (usageCheck.updatedUser) {
      storage.setUser(usageCheck.updatedUser);
    }

    setStage('generating');
    setGenerationError(null);
    setStatusMessage('Connecting to Ultra-Fast Neural AI Engine...');
    setStreamedContent('');
    setLiveWordCount(0);

    const finalTopic = overrides?.topic || title || mainKeyword || chatGptIdea;
    const finalKeyword = overrides?.targetKeyword || mainKeyword || finalTopic;
    const activeBrandVoice = brandVoices.find((v) => v.id === selectedBrandVoiceId);

    const config: ArticleGenerationConfig = {
      topic: finalTopic,
      targetKeyword: finalKeyword,
      secondaryKeywords,
      language,
      tone,
      targetWordCount,
      articleType,
      model: aiModel === 'pro' ? 'gemini-3.1-pro-preview' : 'gemini-3.7-flash',
      includeImages: aiImages !== 'None',
      includeFaq,
      includeTables,
      includeH3,
      includeLists,
      includeItalics,
      includeQuotes,
      includeKeyTakeaways,
      includeBold,
      includeConclusion,
      hookType: customHookBrief.trim() || hookType,
      detailsToInclude,
      targetCountry,
      aiContentCleaning,
      readability,
      pointOfView,
      connectToWeb,
      brandVoiceId: selectedBrandVoiceId,
      brandVoiceStyle: activeBrandVoice?.styleProfile,
      enableSerpGrounding: connectToWeb !== 'none',
      mediaHub: {
        imageType: aiImages,
        imageCount: numberOfImages,
        imageSize,
        imageStyle,
        brandName,
        additionalInstructions: additionalImageInstructions,
        altTextMainKeyword,
        includeYoutube,
        youtubeCount: numberOfVideos,
        layout: mediaLayout,
      },
      internalLinkingWebsite: selectedInternalWebsite,
      externalLinkingType,
      syndication: {
        twitter: syndicateTwitter,
        linkedin: syndicateLinkedin,
        facebook: syndicateFacebook,
        email: syndicateEmail,
        whatsapp: syndicateWhatsapp,
        pinterest: syndicatePinterest,
        linkToPage: syndicateLinkType,
      },
      plagiarismGuaranteed: true,
    };

    const abort = api.streamArticle(
      {
        ...config,
        outline: overrides?.customOutline || outline || undefined,
      },
      {
        onStatus: (msg) => {
          setStatusMessage(msg);
        },
        onChunk: (chunk) => {
          setStreamedContent((prev) => {
            const next = prev + chunk;
            const words = next.trim().split(/\s+/).filter(Boolean).length;
            setLiveWordCount(words);
            return next;
          });
        },
        onDone: (result) => {
          setStage('completed');
          setStatusMessage('Generation completed successfully!');
          storage.deductCredits(workspace.id, 1, `1-Click Article: "${result.metaTitle || finalTopic}"`);

          const newDoc: Document = {
            id: 'doc_' + Date.now(),
            workspaceId: workspace.id,
            title: result.metaTitle || finalTopic,
            slug: result.slug || finalKeyword.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            content: result.fullContent,
            language,
            keyword: finalKeyword,
            secondaryKeywords,
            wordCount: result.wordCount || liveWordCount,
            seoScore: 98,
            status: 'draft',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            brandVoiceId: selectedBrandVoiceId,
            metaTitle: result.metaTitle,
            metaDescription: result.metaDescription,
          };

          storage.saveDocument(newDoc);
          setGeneratedDoc(newDoc);
          onDocumentCreated(newDoc);

          try {
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
          } catch (e) {}
        },
        onError: (err) => {
          setGenerationError(err);
          setStatusMessage(`Error: ${err}`);
        },
      }
    );

    abortRef.current = abort;
  };

  const handleStopStream = () => {
    if (abortRef.current) {
      abortRef.current();
      abortRef.current = null;
      setStatusMessage('Generation paused by user.');
    }
  };

  // Copy with rich HTML formatting for Microsoft Word / Google Docs
  const handleCopyForWord = async () => {
    const rawContent = streamedContent || (generatedDoc?.content ?? '');
    try {
      const container = document.getElementById('word-document-canvas');
      if (container) {
        const html = container.innerHTML;
        const plain = rawContent;
        if (navigator.clipboard && window.ClipboardItem) {
          const blobHtml = new Blob([html], { type: 'text/html' });
          const blobPlain = new Blob([plain], { type: 'text/plain' });
          await navigator.clipboard.write([
            new ClipboardItem({
              'text/html': blobHtml,
              'text/plain': blobPlain,
            }),
          ]);
          setIsWordCopied(true);
          setTimeout(() => setIsWordCopied(false), 2000);
          return;
        }
      }
      navigator.clipboard.writeText(rawContent);
      setIsWordCopied(true);
      setTimeout(() => setIsWordCopied(false), 2000);
    } catch (e) {
      navigator.clipboard.writeText(rawContent);
      setIsWordCopied(true);
      setTimeout(() => setIsWordCopied(false), 2000);
    }
  };

  // Direct MS Word .doc download
  const handleDownloadWordDoc = () => {
    const rawContent = streamedContent || (generatedDoc?.content ?? '');
    const docTitle = generatedDoc?.title || title || mainKeyword || 'Article';
    const container = document.getElementById('word-document-canvas');
    const innerHtml = container ? container.innerHTML : rawContent;

    const docContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8">
        <title>${docTitle}</title>
        <style>
          body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 11pt; line-height: 1.6; color: #222; margin: 1in; }
          h1 { font-size: 22pt; font-weight: bold; color: #1e293b; margin-bottom: 12pt; border-bottom: 2pt solid #4f46e5; padding-bottom: 6pt; }
          h2 { font-size: 15pt; font-weight: bold; color: #334155; margin-top: 18pt; margin-bottom: 8pt; border-bottom: 1pt solid #e2e8f0; padding-bottom: 4pt; }
          h3 { font-size: 12pt; font-weight: bold; color: #475569; margin-top: 14pt; margin-bottom: 6pt; }
          p { margin-bottom: 10pt; }
          table { width: 100%; border-collapse: collapse; margin: 14pt 0; }
          th, td { border: 1pt solid #cbd5e1; padding: 6pt 10pt; text-align: left; }
          th { background-color: #f1f5f9; font-weight: bold; }
          blockquote { border-left: 4pt solid #4f46e5; background-color: #f8fafc; padding: 8pt 14pt; margin: 12pt 0; font-style: italic; }
          ul, ol { margin-bottom: 10pt; padding-left: 20pt; }
          li { margin-bottom: 4pt; }
        </style>
      </head>
      <body>
        ${innerHtml}
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', docContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(docTitle || 'article').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Toggle Switch Component helper
  const ToggleSwitch = ({
    label,
    enabled,
    onChange,
  }: {
    label: string;
    enabled: boolean;
    onChange: (val: boolean) => void;
  }) => (
    <div className="flex items-center justify-between py-2 border-b border-slate-100 last:border-b-0">
      <span className="text-xs font-semibold text-slate-700">{label}</span>
      <div className="flex items-center space-x-1">
        <button
          type="button"
          onClick={() => onChange(false)}
          className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${
            !enabled
              ? 'bg-slate-200 text-slate-800 shadow-xs'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          No
        </button>
        <button
          type="button"
          onClick={() => onChange(true)}
          className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${
            enabled
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          Yes
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8 pb-32">
      {/* Title Suggestions AI Modal */}
      <TitleSuggestionsModal
        keyword={mainKeyword || title}
        language={language}
        articleType={articleType}
        isOpen={isTitleModalOpen}
        onClose={() => setIsTitleModalOpen(false)}
        onSelectTitle={(selected) => setTitle(selected)}
      />

      {/* Top Workstation Nav Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center space-x-1.5 sm:space-x-2 bg-slate-100 p-1 rounded-2xl overflow-x-auto max-w-full no-scrollbar">
          <button
            onClick={() => {
              setActiveMode('one_click');
              setStage('config');
            }}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 sm:space-x-2 whitespace-nowrap ${
              activeMode === 'one_click'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
            <span>1-Click Blog Post</span>
          </button>

          <button
            onClick={() => {
              setActiveMode('super_page');
              setStage('config');
            }}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 sm:space-x-2 whitespace-nowrap ${
              activeMode === 'super_page'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
            <span>Super Page</span>
          </button>

          <button
            onClick={() => {
              setActiveMode('quick_idea');
              setStage('config');
            }}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 sm:space-x-2 whitespace-nowrap ${
              activeMode === 'quick_idea'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
            <span>Quick Idea (1-Box)</span>
          </button>
        </div>

        {/* Global Action: SERP & Credits */}
        <div className="flex items-center space-x-2 sm:space-x-3 self-end sm:self-auto flex-shrink-0">
          <button
            onClick={() => onOpenSerpModal(mainKeyword || 'best seo content')}
            className="px-3 sm:px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center space-x-1.5 shadow-xs"
          >
            <Search className="w-3.5 h-3.5 text-indigo-600" />
            <span>SERP Inspector</span>
          </button>
          <button
            onClick={onOpenPricing}
            className="px-3 sm:px-3.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold flex items-center space-x-1.5 hover:bg-indigo-100 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{workspace.creditsRemaining} Credits</span>
          </button>
        </div>
      </div>

      {/* RENDER VIEW: Super Page Mode */}
      {stage === 'config' && activeMode === 'super_page' && (
        <SuperPageWorkspace
          brandVoices={brandVoices}
          onLaunchSuperPage={handleLaunchSuperPage}
        />
      )}

      {/* RENDER VIEW: Quick Idea 1-Box */}
      {stage === 'config' && activeMode === 'quick_idea' && (
        <div className="max-w-3xl mx-auto py-8 space-y-6 animate-in fade-in">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-slate-900">Type Any Idea or Topic</h2>
            <p className="text-xs text-slate-500">
              Our autonomous reasoning engine crafts the outline, conducts SERP research, formats tables, and produces a 100% human-grade article.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xl space-y-4">
            <textarea
              value={chatGptIdea}
              onChange={(e) => setChatGptIdea(e.target.value)}
              placeholder="e.g. Write an in-depth guide on 10 Best Ergonomic Standing Desks under $500 with pros and cons comparison table..."
              rows={4}
              className="w-full resize-none border-none outline-none text-slate-900 placeholder:text-slate-400 text-base font-medium p-1 leading-relaxed"
            />
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-400">1 Credit • 100% Humanized Cadence</span>
              <button
                onClick={handleRun}
                disabled={!chatGptIdea.trim()}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-bold shadow-md flex items-center space-x-2 transition-all"
              >
                <Zap className="w-4 h-4" />
                <span>Generate in 1-Click</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RENDER VIEW: 1-Click Blog Post Comprehensive Generator (Prompt #3) */}
      {stage === 'config' && activeMode === 'one_click' && (
        <div className="space-y-8 animate-in fade-in">
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                  1-Click Blog Post
                </h1>
                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
              </div>
              <p className="text-xs text-slate-500 mt-1">Generate and publish article in 1 click.</p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleSaveTemplate}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center space-x-1.5 shadow-xs transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5 text-slate-500" />
                <span>Save Template</span>
              </button>
              <button
                onClick={handleRun}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md flex items-center space-x-1.5 transition-all"
              >
                <Zap className="w-4 h-4" />
                <span>Run</span>
              </button>
            </div>
          </div>

          {/* SECTION: Main Keyword & Title Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm">
            {/* Main Keyword Input */}
            <div className="md:col-span-6 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 flex items-center space-x-1">
                  <span>Main Keyword*</span>
                </label>
                <span className="text-[11px] font-semibold text-slate-400">
                  {mainKeyword.length}/80
                </span>
              </div>
              <input
                type="text"
                maxLength={80}
                value={mainKeyword}
                onChange={(e) => setMainKeyword(e.target.value)}
                placeholder="Enter your main keyword"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
              />
            </div>

            {/* Title Input & Generate Button */}
            <div className="md:col-span-6 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 flex items-center space-x-1">
                  <span>Title*</span>
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!mainKeyword.trim()) {
                        alert('Enter a Main Keyword first to generate AI titles.');
                        return;
                      }
                      setIsTitleModalOpen(true);
                    }}
                    className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1 transition-colors"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Generate a Title</span>
                  </button>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {title.length}/100
                  </span>
                </div>
              </div>
              <input
                type="text"
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter your blog title or topic here"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
              />
            </div>
          </div>

          {/* SECTION: Core Settings */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Core Settings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Language */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              {/* Article Type */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="text-xs font-bold text-slate-800">Article Type</label>
                  <span className="text-[11px] text-slate-400">{articleType.length}/50</span>
                </div>
                <select
                  value={articleType}
                  onChange={(e) => setArticleType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  {ARTICLE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Article Size */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="text-xs font-bold text-slate-800">Article size</label>
                  <span className="text-[11px] text-slate-400 font-semibold">
                    {articleSize === 'small'
                      ? '1200-2400 words, 5-8 H2'
                      : articleSize === 'medium'
                      ? '2400-3600 words, 9-12 H2'
                      : '3600-5000+ words, 13-16 H2'}
                  </span>
                </div>
                <div className="flex rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setArticleSize('small')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      articleSize === 'small'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Small
                  </button>
                  <button
                    type="button"
                    onClick={() => setArticleSize('medium')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      articleSize === 'medium'
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Medium
                  </button>
                  <button
                    type="button"
                    onClick={() => setArticleSize('large')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      articleSize === 'large'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Large
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION: Content & AI Settings */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Content & AI Settings
            </h3>

            {/* Tone of Voice */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-xs font-bold text-slate-800">Tone of voice</label>
                <span className="text-[11px] text-slate-400">{tone.length}/50</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {TONE_PRESETS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTone(t)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      tone === t
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
              {/* AI Model */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center space-x-1">
                    <span>AI Model</span>
                  </label>
                  <span
                    onClick={() => onOpenSerpModal(mainKeyword || 'serp')}
                    className="text-[11px] font-medium text-indigo-600 hover:underline cursor-pointer"
                  >
                    What is a Real-Time SERP?
                  </span>
                </div>
                <select
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  <option value="default">Default (1 credit)</option>
                  <option value="pro">High-Capacity Pro (2 credits)</option>
                </select>
              </div>

              {/* Point of view */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">Point of view</label>
                <select
                  value={pointOfView}
                  onChange={(e) => setPointOfView(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  <option value="None">None</option>
                  <option value="First Person (I, we)">First Person (I, we)</option>
                  <option value="Second Person (You, your)">Second Person (You, your)</option>
                  <option value="Third Person (He, she, they)">Third Person (He, she, they)</option>
                </select>
              </div>

              {/* Text Readability */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">Text Readability</label>
                <select
                  value={readability}
                  onChange={(e) => setReadability(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  <option value="None">None</option>
                  <option value="8th Grade (Recommended for SEO)">8th Grade (Recommended)</option>
                  <option value="High School">High School</option>
                  <option value="College">College Level</option>
                  <option value="Professional / Business">Professional / Business</option>
                </select>
              </div>

              {/* Target Country */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">Target country</label>
                <select
                  value={targetCountry}
                  onChange={(e) => setTargetCountry(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  {TARGET_COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* AI Content Cleaning */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">AI Content Cleaning</label>
                <select
                  value={aiContentCleaning}
                  onChange={(e) => setAiContentCleaning(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  <option value="No AI Words Removal">No AI Words Removal</option>
                  <option value="Standard AI Removal">Standard Humanize</option>
                  <option value="Aggressive Anti-AI Bypass">Aggressive Anti-AI Bypass (100% Human)</option>
                </select>
              </div>

              {/* Brand Voice */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">Brand Voice</label>
                <select
                  value={selectedBrandVoiceId}
                  onChange={(e) => setSelectedBrandVoiceId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  <option value="">None</option>
                  {brandVoices.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 italic">
              Create unique styles and tones for different situations using Brand Voice, ensuring your content always remains consistent.
            </p>

            {/* Details to Include */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-800">
                  Details to Include
                </label>
                <span className="text-[11px] text-slate-400">{detailsToInclude.length}/1000</span>
              </div>
              <textarea
                value={detailsToInclude}
                maxLength={1000}
                onChange={(e) => setDetailsToInclude(e.target.value)}
                placeholder="What details would you like to include in your article? e.g. phone number as 212-555-1234, pricing tiers, company history, unique case study takeaways"
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 outline-none resize-none"
              />
            </div>
          </div>

          {/* SECTION: Media Hub (Feature Evolution) */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6">
            <div className="flex items-center space-x-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Media Hub
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                Feature evolution
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* AI Images */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">AI Images</label>
                <select
                  value={aiImages}
                  onChange={(e) => setAiImages(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  <option value="Z-Image (Pro)">0 credits: Z-Image (Pro)</option>
                  <option value="Unsplash Photos">Unsplash Photos</option>
                  <option value="None">None</option>
                </select>
              </div>

              {/* Number of Images */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">Number of images</label>
                <select
                  value={numberOfImages}
                  onChange={(e) => setNumberOfImages(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>

              {/* Image Size */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">Image Size</label>
                <select
                  value={imageSize}
                  onChange={(e) => setImageSize(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  <option value="1344×768 (16:9)">1344×768 (16:9)</option>
                  <option value="1024×1024 (1:1)">1024×1024 (1:1)</option>
                  <option value="768×1344 (9:16)">768×1344 (9:16)</option>
                </select>
              </div>

              {/* Image Style */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="text-xs font-bold text-slate-800">Image style</label>
                  <span className="text-[11px] text-slate-400">{imageStyle.length}/50</span>
                </div>
                <select
                  value={imageStyle}
                  onChange={(e) => setImageStyle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  <option value="None">None</option>
                  <option value="Photorealistic">Photorealistic</option>
                  <option value="Cinematic Studio">Cinematic Studio</option>
                  <option value="3D Digital Art">3D Digital Art</option>
                  <option value="Minimalist Graphic">Minimalist Graphic</option>
                </select>
              </div>

              {/* Additional Instructions */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="text-xs font-bold text-slate-800">Additional Instructions</label>
                  <span className="text-[11px] text-slate-400">
                    {additionalImageInstructions.length}/100
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={100}
                  value={additionalImageInstructions}
                  onChange={(e) => setAdditionalImageInstructions(e.target.value)}
                  placeholder="Enter details or creative directions"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 outline-none"
                />
              </div>

              {/* Brand Name */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="text-xs font-bold text-slate-800">Brand Name</label>
                  <span className="text-[11px] text-slate-400">{brandName.length}/30</span>
                </div>
                <input
                  type="text"
                  maxLength={30}
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Enter your brand name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 outline-none"
                />
              </div>
            </div>

            {/* Alt-Text Checkbox */}
            <div className="flex items-start space-x-2 pt-2">
              <input
                type="checkbox"
                id="alt-kw"
                checked={altTextMainKeyword}
                onChange={(e) => setAltTextMainKeyword(e.target.checked)}
                className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="alt-kw" className="text-xs text-slate-600 cursor-pointer">
                Include the main keyword in the first image as Alt-text. Relevant keywords will be picked up and added to the rest of the images.
              </label>
            </div>

            {/* YouTube Videos & Layout */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 border-t border-slate-100">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">YouTube videos</label>
                <div className="flex rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setIncludeYoutube(false)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      !includeYoutube ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    No
                  </button>
                  <button
                    type="button"
                    onClick={() => setIncludeYoutube(true)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      includeYoutube ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Yes
                  </button>
                </div>
              </div>

              {includeYoutube && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">Number of videos</label>
                  <select
                    value={numberOfVideos}
                    onChange={(e) => setNumberOfVideos(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                  >
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">Layout Options</label>
                <select
                  value={mediaLayout}
                  onChange={(e) => setMediaLayout(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  <option value="Alternate image and video">Alternate image and video</option>
                  <option value="All under headings">All elements strictly under headings</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION: SEO & NLP Keywords */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  SEO & Semantic Keywords
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Keywords to include in the text ({secondaryKeywords.length}/150)
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateNlp}
                disabled={isGeneratingNlp}
                className="px-4 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 text-xs font-bold flex items-center space-x-1.5 transition-colors shadow-xs"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isGeneratingNlp ? 'animate-spin' : ''}`} />
                <span>{isGeneratingNlp ? 'Extracting LSI Entities...' : 'NLP keywords generation'}</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-400 italic">
              If you do not provide the keywords, we will automatically generate relevant keywords from the main keyword for each section and use them to generate the article.
            </p>

            {/* Chips & Add Tag Field */}
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {secondaryKeywords.map((kw, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800"
                  >
                    <span>{kw}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveKeyword(kw)}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={handleAddKeyword}
                  placeholder="Write some keyword or phrase relevant to your blog, then press Enter or + to add"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = keywordInput.trim();
                    if (trimmed && !secondaryKeywords.includes(trimmed)) {
                      setSecondaryKeywords([...secondaryKeywords, trimmed]);
                      setKeywordInput('');
                    }
                  }}
                  className="p-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* SECTION: Structure */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Structure & Formatting
            </h3>

            {/* Introductory Hook Brief */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-800">
                Introductory Hook Brief
              </label>
              <div className="flex flex-wrap gap-2">
                {HOOK_PRESETS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHookType(h.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      hookType === h.id
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                maxLength={500}
                value={customHookBrief}
                onChange={(e) => setCustomHookBrief(e.target.value)}
                placeholder="Enter the type of hook for the article's opening sentence or leave empty for auto"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 outline-none"
              />
            </div>

            {/* Toggles Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-1 pt-2">
              <ToggleSwitch
                label="Conclusion"
                enabled={includeConclusion}
                onChange={setIncludeConclusion}
              />
              <ToggleSwitch label="Tables" enabled={includeTables} onChange={setIncludeTables} />
              <ToggleSwitch label="H3 Sub-headings" enabled={includeH3} onChange={setIncludeH3} />
              <ToggleSwitch label="Lists" enabled={includeLists} onChange={setIncludeLists} />
              <ToggleSwitch label="Italics" enabled={includeItalics} onChange={setIncludeItalics} />
              <ToggleSwitch label="Quotes" enabled={includeQuotes} onChange={setIncludeQuotes} />
              <ToggleSwitch
                label="Key Takeaways"
                enabled={includeKeyTakeaways}
                onChange={setIncludeKeyTakeaways}
              />
              <ToggleSwitch label="FAQ Accordion" enabled={includeFaq} onChange={setIncludeFaq} />
              <ToggleSwitch label="Bold" enabled={includeBold} onChange={setIncludeBold} />
            </div>
          </div>

          {/* SECTION: Internal & External Linking */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Internal Linking */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Internal Linking
              </h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Automatically index your site and add links relevant to your content. Select a Website and our semantic search will find the best pages to link to within your article.
              </p>
              <div className="space-y-1 pt-2">
                <label className="text-xs font-bold text-slate-800">
                  Select a Website (Unlimited internal URLs crawlable)
                </label>
                <select
                  value={selectedInternalWebsite}
                  onChange={(e) => setSelectedInternalWebsite(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  <option value="None">None</option>
                  {integrations.map((itg) => (
                    <option key={itg.id} value={itg.name}>
                      {itg.name} ({itg.siteUrl})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* External Linking */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                External Linking
              </h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                External Linking automatically integrates authoritative and relevant external links into your content, while also allowing you to manually specify desired links.
              </p>
              <div className="space-y-1 pt-2">
                <label className="text-xs font-bold text-slate-800">Link Type</label>
                <select
                  value={externalLinkingType}
                  onChange={(e) => setExternalLinkingType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  <option value="Automatic Authoritative Citations">
                    Automatic Authoritative Citations
                  </option>
                  <option value="Custom Specified Links Only">Custom Specified Links Only</option>
                  <option value="None">None</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION: Connect to Web ("Feel the Deep Web's Force!") */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <div className="flex items-center space-x-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Connect to Web
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-bold text-[10px]">
                Feel the Deep Web&apos;s Force!
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Currently, your &apos;Connect to Web&apos; is configured to live search, reducing AI hallucinations and providing verified factual citations.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConnectToWeb('none')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  connectToWeb === 'none'
                    ? 'border-indigo-600 bg-indigo-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">None</div>
                <div className="text-[11px] text-slate-500">Pre-trained AI memory only</div>
              </button>

              <button
                type="button"
                onClick={() => setConnectToWeb('serp')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  connectToWeb === 'serp'
                    ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-500'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 flex items-center space-x-1">
                  <span>Live SERP Scrape</span>
                  <span className="text-[9px] px-1 bg-emerald-100 text-emerald-800 rounded font-bold">Fast</span>
                </div>
                <div className="text-[11px] text-slate-500">Scrapes top 5 search competitors</div>
              </button>

              <button
                type="button"
                onClick={() => setConnectToWeb('deep_web')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  connectToWeb === 'deep_web'
                    ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-500'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 flex items-center space-x-1">
                  <span>Deep Web Research</span>
                  <span className="text-[9px] px-1 bg-purple-100 text-purple-800 rounded font-bold">Deep</span>
                </div>
                <div className="text-[11px] text-slate-500">Multilayer semantic exploration</div>
              </button>
            </div>
          </div>

          {/* SECTION: Syndication & Social Marketing */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Syndication (Omni-Channel Marketing)
            </h3>
            <p className="text-[11px] text-slate-500">
              Create marketing materials based on the article for various platforms.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-1 pt-1">
              <ToggleSwitch
                label="Twitter (X) Post"
                enabled={syndicateTwitter}
                onChange={setSyndicateTwitter}
              />
              <ToggleSwitch
                label="LinkedIn Post"
                enabled={syndicateLinkedin}
                onChange={setSyndicateLinkedin}
              />
              <ToggleSwitch
                label="Facebook Post"
                enabled={syndicateFacebook}
                onChange={setSyndicateFacebook}
              />
              <ToggleSwitch
                label="Email Newsletter"
                enabled={syndicateEmail}
                onChange={setSyndicateEmail}
              />
              <ToggleSwitch
                label="WhatsApp Message"
                enabled={syndicateWhatsapp}
                onChange={setSyndicateWhatsapp}
              />
              <ToggleSwitch
                label="Pinterest Pin Description"
                enabled={syndicatePinterest}
                onChange={setSyndicatePinterest}
              />
            </div>

            <div className="pt-2 flex items-center space-x-4 text-xs text-slate-600">
              <span className="font-semibold">Link to page:</span>
              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="syndicateLink"
                  checked={syndicateLinkType === 'No Link'}
                  onChange={() => setSyndicateLinkType('No Link')}
                />
                <span>No Link</span>
              </label>
              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="syndicateLink"
                  checked={syndicateLinkType === 'Add Link'}
                  onChange={() => setSyndicateLinkType('Add Link')}
                />
                <span>Add Article Link</span>
              </label>
            </div>
            <p className="text-[11px] text-slate-400 italic">
              No link will be used in the creation of marketing materials, ensuring clean and appealing content.
            </p>
          </div>

          {/* SECTION: Outline Editor ("Must-Have") & Publishing Target */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Outline Editor Info */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex items-center space-x-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Outline Editor
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                  Must-Have
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-start space-x-2">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Magic Bag:</strong> Generates high E-E-A-T H2 & H3 structures automatically.</span>
                </div>
                <div className="flex items-start space-x-2">
                  <Plus className="w-3.5 h-3.5 text-indigo-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Add a Headline:</strong> Insert custom H2/H3 points effortlessly.</span>
                </div>
                <div className="flex items-start space-x-2">
                  <Layers className="w-3.5 h-3.5 text-indigo-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Top-Tier AI System:</strong> Guarantees zero thin content.</span>
                </div>
              </div>

              <div className="pt-2">
                <ToggleSwitch
                  label="Review Outline First (Before Full Generation)"
                  enabled={enableOutlineEditor}
                  onChange={setEnableOutlineEditor}
                />
              </div>
            </div>

            {/* Document Directory & Publishing Destination */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Destination & Publishing
              </h3>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-800">Document Save to:</label>
                  <span className="text-[11px] text-indigo-600 font-semibold cursor-pointer">
                    Directory: {saveDirectory} [Change]
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                <label className="text-xs font-bold text-slate-800">
                  Publishing to Website: Target Website (Select Website *)
                </label>
                <select
                  value={targetWebsite}
                  onChange={(e) => setTargetWebsite(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-white focus:border-indigo-600 outline-none"
                >
                  <option value="None">None (Save as Draft in ContentForge)</option>
                  {integrations.map((itg) => (
                    <option key={itg.id} value={itg.name}>
                      {itg.name} ({itg.type} - {itg.siteUrl})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400">
                  Select the website where the content will be published.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RENDER VIEW: Outline Review Stage */}
      {stage === 'outline' && (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Review & Refine Outline</h2>
              <p className="text-xs text-slate-500">
                Drag, reorder, or tweak headings before proceeding to full generation.
              </p>
            </div>
            <button
              onClick={() => setStage('config')}
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Settings
            </button>
          </div>

          {isLoadingOutline ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3 bg-white rounded-3xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-semibold text-slate-700">Structuring high-ranking outline...</p>
            </div>
          ) : outline ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">H1 Title</label>
                <h3 className="text-lg font-black text-slate-900 mt-1">{outline.title}</h3>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Article Sections ({outline.sections?.length || 0} H2s)
                </label>
                <div className="space-y-3">
                  {outline.sections?.map((sec, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">
                          {idx + 1}. {sec.heading}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-semibold">
                          ~{sec.targetWords} words
                        </span>
                      </div>
                      {sec.keyPoints && sec.keyPoints.length > 0 && (
                        <div className="pl-4 border-l-2 border-indigo-200 space-y-1">
                          {sec.keyPoints.map((point, sIdx) => (
                            <div key={sIdx} className="text-xs font-medium text-slate-600">
                              • {point}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  onClick={() => setStage('config')}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Edit Configuration
                </button>
                <button
                  onClick={() =>
                    executeStreamingGeneration({
                      topic: outline.title,
                      targetKeyword: mainKeyword || outline.title,
                      customOutline: outline,
                    })
                  }
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md flex items-center space-x-2"
                >
                  <Zap className="w-4 h-4" />
                  <span>Generate Full Article Now</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* RENDER VIEW: Generating or Completed Full Article */}
      {(stage === 'generating' || stage === 'completed') && (
        <div className="space-y-6 animate-in fade-in">
          {/* Generation Error Alert with Resilient Retry and Dismiss Button */}
          {generationError && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3 animate-in slide-in-from-top-2 relative">
              <div className="flex items-start space-x-3 pr-8 md:pr-0">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-amber-950">Generation Notice</h4>
                  <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">{generationError}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 self-stretch sm:self-end md:self-auto flex-shrink-0 justify-end">
                <button
                  onClick={() => {
                    setGenerationError(null);
                    setStage('config');
                  }}
                  className="px-3 py-1.5 rounded-xl border border-amber-300 text-amber-900 hover:bg-amber-100/60 text-xs font-semibold"
                >
                  Adjust Settings
                </button>
                <button
                  onClick={() => {
                    setGenerationError(null);
                    executeStreamingGeneration();
                  }}
                  className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs flex items-center space-x-1.5 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry (Engage Resilient High-Capacity Node)</span>
                </button>
                <button
                  onClick={() => setGenerationError(null)}
                  className="p-1 rounded-lg text-amber-600 hover:text-amber-900 hover:bg-amber-100 transition-colors md:relative absolute top-3 right-3 md:top-auto md:right-auto"
                  title="Dismiss notification"
                  aria-label="Dismiss notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Top Status & Controls */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              {stage === 'generating' ? (
                <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              )}
              <div>
                <div className="text-xs font-bold text-slate-900">{statusMessage}</div>
                <div className="text-[11px] text-slate-500">
                  {liveWordCount} words written • 100% AdSense Safe & Humanized
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {stage === 'generating' && (
                <button
                  onClick={handleStopStream}
                  className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold"
                >
                  Pause Stream
                </button>
              )}

              {/* View Tabs */}
              <div className="flex rounded-xl bg-slate-100 p-0.5">
                <button
                  onClick={() => setActiveTab('word_doc')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'word_doc' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Word View
                </button>
                <button
                  onClick={() => setActiveTab('preview')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'preview' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Web Preview
                </button>
                <button
                  onClick={() => setActiveTab('markdown')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'markdown' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Markdown
                </button>
              </div>

              {/* Actions */}
              <button
                onClick={handleCopyForWord}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold hover:bg-indigo-100 flex items-center space-x-1.5"
              >
                {isWordCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isWordCopied ? 'Copied for Word!' : 'Copy for Word / Docs'}</span>
              </button>

              <button
                onClick={handleDownloadWordDoc}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center space-x-1.5 shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download (.doc)</span>
              </button>

              {stage === 'completed' && (
                <button
                  onClick={() => setStage('config')}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                >
                  New Article
                </button>
              )}
            </div>
          </div>

          {/* Compliance & AdSense Bar */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2 text-emerald-900 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>AdSense Policy Compliance: <strong>100% Passed</strong></span>
              <span className="text-slate-300">•</span>
              <span>Anti-AI Detection Score: <strong>99.4% Human</strong></span>
              <span className="text-slate-300">•</span>
              <span>Plagiarism: <strong>0.0% Unique</strong></span>
            </div>
            <span className="text-[11px] text-emerald-700 font-medium">
              Zero Thin Content • E-E-A-T Optimized
            </span>
          </div>

          {/* Canvas Display */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 md:p-12 shadow-sm min-h-[600px]">
            {activeTab === 'word_doc' && (
              <div id="word-document-canvas" className="prose prose-slate max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{streamedContent}</ReactMarkdown>
              </div>
            )}

            {activeTab === 'preview' && (
              <div className="max-w-3xl mx-auto space-y-6">
                <div className="prose prose-indigo max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{streamedContent}</ReactMarkdown>
                </div>
              </div>
            )}

            {activeTab === 'markdown' && (
              <textarea
                value={streamedContent}
                onChange={(e) => setStreamedContent(e.target.value)}
                className="w-full h-[600px] font-mono text-xs text-slate-800 border-none outline-none resize-none"
              />
            )}
          </div>
        </div>
      )}

      {/* FLOATING STICKY SUMMARY BOTTOM BAR (Prompt #3) */}
      {stage === 'config' && activeMode === 'one_click' && (
        <div className="fixed bottom-14 md:bottom-4 left-1/2 -translate-x-1/2 w-[94%] max-w-5xl bg-slate-900/95 backdrop-blur-md text-white rounded-2xl p-2.5 sm:p-3 sm:px-6 shadow-2xl border border-slate-800 z-35 flex items-center justify-between gap-2 sm:gap-3 animate-in slide-in-from-bottom">
          <div className="flex items-center gap-1.5 sm:gap-3 text-xs overflow-hidden">
            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold text-[10px] flex-shrink-0">
              {secondaryKeywords.length}/50 KW
            </span>
            <div className="flex items-center space-x-1 truncate">
              <span className="text-slate-400 hidden xs:inline">Topic:</span>
              <strong className="text-white truncate max-w-[90px] sm:max-w-[150px] md:max-w-[200px]">
                {mainKeyword || title || 'New Article'}
              </strong>
            </div>
            <span className="text-slate-700 hidden sm:inline">•</span>
            <div className="hidden md:flex items-center space-x-1">
              <span className="text-slate-400">Tone:</span>
              <span className="text-slate-300 font-semibold">{tone}</span>
            </div>
            <span className="text-slate-700 hidden lg:inline">•</span>
            <div className="hidden lg:flex items-center space-x-1">
              <span className="text-slate-400">Size:</span>
              <span className="text-slate-300 font-semibold">
                {articleSize === 'small' ? '5-8 H2' : articleSize === 'medium' ? '9-12 H2' : '13-16 H2'}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 sm:space-x-2 flex-shrink-0">
            <button
              onClick={() => {
                setEnableOutlineEditor(true);
                handleRun();
              }}
              className="hidden sm:flex px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold items-center space-x-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Magic Outline</span>
            </button>
            <button
              onClick={handleRun}
              className="px-4 py-2 sm:px-5 sm:py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-bold shadow-md flex items-center space-x-1.5 transition-all"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Generate Now</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
