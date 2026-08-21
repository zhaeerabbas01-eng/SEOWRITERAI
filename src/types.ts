export type PlanType = 'free' | 'starter' | 'growth' | 'agency' | 'scale' | 'pro';

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role?: UserRole;
  freeArticlesUsed?: number;
  freeArticlesLimit?: number;
  credits?: number;
  plan?: string;
  createdAt?: string;
}

export interface PaymentRequest {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  planId: string;
  planName: string;
  amount: number;
  currency: string;
  paymentMethod: 'bank' | 'card' | 'paypal';
  accountName?: string;
  accountNumber?: string;
  iban?: string;
  txRef?: string;
  status: 'pending' | 'approved' | 'rejected';
  creditsToAdd: number;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface AnalyticsSummary {
  totalArticles: number;
  avgSeoScore: number;
  totalWordsGenerated: number;
  estimatedOrganicTraffic: number;
  serpRankChangeAvg: number;
  performanceHistory: {
    date: string;
    articles: number;
    avgScore: number;
    words: number;
    traffic: number;
  }[];
  keywordRankings: {
    keyword: string;
    currentRank: number;
    previousRank: number;
    volume: number;
    difficulty: number;
    articleTitle: string;
    trend: 'up' | 'down' | 'stable';
    serpHistory: { day: string; rank: number }[];
  }[];
  scoreDistribution: {
    grade: string;
    count: number;
    percentage: number;
    color: string;
  }[];
  categoryBreakdown: {
    type: string;
    count: number;
    percentage: number;
  }[];
}

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  planId?: PlanType;
  plan?: string;
  creditsRemaining: number;
  creditsTotal: number;
  creditsResetAt: string;
  members: WorkspaceMember[];
}

export interface WorkspaceMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
}

export interface Document {
  id: string;
  workspaceId: string;
  title: string;
  content: string;
  status: 'draft' | 'published' | 'archived';
  keyword: string;
  secondaryKeywords: string[];
  language: string;
  wordCount: number;
  seoScore: number;
  metaTitle: string;
  metaDescription: string;
  slug: string;
  brandVoiceId?: string;
  featuredImageUrl?: string;
  faqSchema?: string;
  createdAt: string;
  updatedAt: string;
  publishedTo?: {
    platform: 'wordpress' | 'shopify' | 'webflow' | 'ghost' | 'webhook';
    url?: string;
    publishedAt: string;
  };
}

export interface BrandVoice {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  sampleText: string;
  styleProfile: {
    tone: string;
    vocabularyLevel: string;
    sentenceLength: string;
    traits?: string[];
    dos: string[];
    donts: string[];
    formattingStyle?: string;
  };
  createdAt: string;
}

export interface Integration {
  id: string;
  workspaceId: string;
  type: 'wordpress' | 'shopify' | 'webflow' | 'ghost' | 'webhook';
  name: string;
  siteUrl?: string;
  username?: string;
  appPassword?: string;
  apiKey?: string;
  status: 'connected' | 'error' | 'disconnected';
  lastSyncedAt?: string;
}

export interface BulkJobItem {
  id: string;
  title: string;
  targetKeyword: string;
  secondaryKeywords?: string;
  wordCountTarget?: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  documentId?: string;
  error?: string;
}

export interface BulkJob {
  id: string;
  workspaceId: string;
  name: string;
  status: 'queued' | 'running' | 'completed' | 'paused';
  totalItems: number;
  completedItems: number;
  items: BulkJobItem[];
  autoPublishToWp?: boolean;
  createdAt: string;
}

export interface CreditTransaction {
  id: string;
  workspaceId: string;
  amount: number;
  type: 'usage' | 'refill' | 'bonus';
  reason: string;
  createdAt: string;
  costInUsd?: number;
}

export interface OutlineSection {
  heading: string;
  level: 2 | 3;
  targetWords: number;
  keyPoints: string[];
  keywordsToInclude: string[];
  requiresTableOrList?: boolean;
}

export interface ArticleOutline {
  title: string;
  metaTitle: string;
  metaDescription: string;
  slug: string;
  targetKeyword: string;
  lsiKeywords: string[];
  sections: OutlineSection[];
  suggestedFaqs: { question: string; answerHint: string }[];
  searchIntent: 'informational' | 'commercial' | 'transactional' | 'navigational';
  competitorInsights: string;
}

export interface ArticleGenerationConfig {
  topic: string;
  targetKeyword: string;
  secondaryKeywords: string[];
  language: string;
  tone: string;
  targetWordCount: number;
  model?: 'gemini-3.7-flash' | 'gemini-3.1-pro-preview' | string;
  articleType?: string;
  includeImages?: boolean;
  includeFaq?: boolean;
  includeTables?: boolean;
  includeH3?: boolean;
  includeLists?: boolean;
  includeItalics?: boolean;
  includeQuotes?: boolean;
  includeKeyTakeaways?: boolean;
  includeBold?: boolean;
  includeConclusion?: boolean;
  hookType?: string;
  detailsToInclude?: string;
  targetCountry?: string;
  aiContentCleaning?: string;
  readability?: string;
  pointOfView?: 'first_person' | 'second_person' | 'third_person' | 'None' | string;
  connectToWeb?: 'none' | 'serp' | 'deep_web' | string;
  brandVoiceId?: string;
  brandVoiceStyle?: any;
  enableSerpGrounding?: boolean;
  mediaHub?: {
    imageType?: string;
    imageCount?: number;
    imageSize?: string;
    imageStyle?: string;
    brandName?: string;
    additionalInstructions?: string;
    altTextMainKeyword?: boolean;
    includeYoutube?: boolean;
    youtubeCount?: number;
    layout?: string;
  };
  internalLinkingWebsite?: string;
  externalLinkingType?: string;
  syndication?: {
    twitter?: boolean;
    linkedin?: boolean;
    facebook?: boolean;
    email?: boolean;
    whatsapp?: boolean;
    pinterest?: boolean;
    linkToPage?: string;
  };
  rawIdea?: string;
  humanizeLevel?: 'ultra_human' | 'balanced' | 'academic';
  plagiarismGuaranteed?: boolean;
}

export interface SeoAnalysisResult {
  overallScore: number;
  wordCount: number;
  targetWordCount: number;
  readingTimeMinutes: number;
  readabilityGrade: string;
  keywordDensity: {
    primaryKeyword: string;
    count: number;
    densityPercentage: number;
    status: 'low' | 'optimal' | 'high';
  };
  secondaryKeywords: {
    keyword: string;
    count: number;
    found: boolean;
  }[];
  headingAudit: {
    h1Count: number;
    h2Count: number;
    h3Count: number;
    status: 'good' | 'warning' | 'error';
    feedback: string;
  };
  missingLsiKeywords: string[];
  internalLinkOpportunities: string[];
  externalLinkOpportunities: string[];
  actionableFixes: {
    id: string;
    type: 'critical' | 'improvement' | 'good';
    message: string;
    autoFixable: boolean;
    fixSuggestion?: string;
  }[];
  schemaDetected: boolean;
}

export interface SerpAnalysisResult {
  keyword: string;
  searchIntent: string;
  avgWordCount: number;
  contentGapInsights: string;
  lsiKeywords: string[];
  competitorHeadings: {
    position: number;
    title: string;
    wordCountEstimate: number;
    headings: string[];
  }[];
}

export interface SerpCompetitorData {
  keyword: string;
  topResults: {
    rank: number;
    title: string;
    url: string;
    snippet: string;
    headings: string[];
    estimatedWordCount: number;
  }[];
  peopleAlsoAsk: string[];
  relatedSearches: string[];
  avgWordCount: number;
  dominantHeadings: string[];
}
