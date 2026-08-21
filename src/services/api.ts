import {
  ArticleGenerationConfig,
  ArticleOutline,
  BrandVoice,
  Document,
  SeoAnalysisResult,
  SerpCompetitorData,
} from '../types';

function formatCleanError(err: any): string {
  if (!err) return 'An unexpected error occurred.';
  const msg = typeof err === 'string' ? err : err.message || String(err);
  try {
    const match = msg.match(/\{[\s\S]*\}/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      if (parsed?.error?.message) {
        if (parsed.error.code === 503 || parsed.error.message.includes('high demand')) {
          return 'The AI engine is experiencing peak demand. Resilient fallback clusters are handling requests; please retry in a moment.';
        }
        return parsed.error.message;
      }
    }
  } catch (e) {}
  if (msg.includes('503') || msg.includes('high demand') || msg.includes('UNAVAILABLE')) {
    return 'The AI model is experiencing peak demand. Please click Retry to engage high-capacity nodes.';
  }
  return msg;
}

export const api = {
  // 1. Check health
  async checkHealth() {
    const res = await fetch('/api/health');
    return res.json();
  },

  // 2. SERP Competitor Analysis
  async analyzeSerp(keyword: string, language = 'English'): Promise<SerpCompetitorData> {
    const res = await fetch('/api/serp/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keyword, language }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to analyze SERP');
    }
    return res.json();
  },

  // 3. Generate Outline
  async generateOutline(params: {
    topic: string;
    targetKeyword: string;
    secondaryKeywords?: string[];
    language?: string;
    tone?: string;
    targetWordCount?: number;
    brandVoiceStyle?: any;
    competitorInsights?: string;
  }): Promise<ArticleOutline> {
    const res = await fetch('/api/generate/outline', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to generate outline');
    }
    return res.json();
  },

  // 3.1 Generate Catchy Titles from Main Keyword
  async generateTitles(params: {
    keyword: string;
    language?: string;
    articleType?: string;
  }): Promise<string[]> {
    const res = await fetch('/api/generate/titles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to generate titles');
    }
    const data = await res.json();
    return data.titles || [];
  },

  // 3.2 Generate NLP & LSI Keywords
  async generateNlpKeywords(params: {
    keyword: string;
    language?: string;
  }): Promise<string[]> {
    const res = await fetch('/api/generate/nlp-keywords', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to generate NLP keywords');
    }
    const data = await res.json();
    return data.keywords || [];
  },

  // 4. Stream Article Generation (SSE)
  streamArticle(
    params: ArticleGenerationConfig & { outline?: ArticleOutline },
    callbacks: {
      onStatus: (msg: string) => void;
      onChunk: (chunk: string, totalLen: number) => void;
      onDone: (data: {
        fullContent: string;
        metaTitle: string;
        metaDescription: string;
        slug: string;
        wordCount: number;
      }) => void;
      onError: (err: string) => void;
    }
  ) {
    const controller = new AbortController();

    fetch('/api/generate/article-stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          throw new Error(err.error || `HTTP error ${response.status}`);
        }
        if (!response.body) throw new Error('ReadableStream not supported');

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          let currentEvent = 'message';
          for (const line of lines) {
            if (line.startsWith('event: ')) {
              currentEvent = line.slice(7).trim();
            } else if (line.startsWith('data: ')) {
              const dataStr = line.slice(6);
              try {
                const parsed = JSON.parse(dataStr);
                if (currentEvent === 'status') {
                  callbacks.onStatus(parsed.message);
                } else if (currentEvent === 'chunk') {
                  callbacks.onChunk(parsed.text, parsed.accumulatedLength);
                } else if (currentEvent === 'done') {
                  callbacks.onDone(parsed);
                } else if (currentEvent === 'error') {
                  callbacks.onError(formatCleanError(parsed.error));
                }
              } catch (e) {
                // Ignore parse errors on partial chunks
              }
            }
          }
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          callbacks.onError(formatCleanError(err.message || 'Stream connection error'));
        }
      });

    return () => controller.abort();
  },

  // 5. Synchronous Article (for bulk generation)
  async generateArticleSync(params: any) {
    const res = await fetch('/api/generate/article-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Generation failed');
    }
    return res.json();
  },

  // 6. SEO Content Scoring & Audit
  async analyzeSeo(params: {
    content: string;
    targetKeyword: string;
    secondaryKeywords?: string[];
    targetWordCount?: number;
  }): Promise<SeoAnalysisResult> {
    const res = await fetch('/api/seo/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'SEO analysis failed');
    }
    return res.json();
  },

  // 7. Auto-Fix SEO Issues
  async autoFixSeo(params: {
    content: string;
    fixType: string;
    fixInstruction: string;
    targetKeyword: string;
  }): Promise<{ updatedContent: string; wordCount: number }> {
    const res = await fetch('/api/seo/autofix', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Auto fix failed');
    }
    return res.json();
  },

  // 8. Content Rewriter
  async rewriteContent(params: {
    originalText: string;
    mode: string;
    targetKeyword?: string;
    targetTone?: string;
    customInstructions?: string;
  }): Promise<{ rewrittenText: string; originalWordCount: number; newWordCount: number }> {
    const res = await fetch('/api/rewrite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Rewriter failed');
    }
    return res.json();
  },

  // 9. Affiliate / Amazon Roundup
  async generateAffiliateRoundup(params: {
    productCategory: string;
    targetKeyword: string;
    products: any[];
    buyingGuideTarget?: boolean;
    language?: string;
    tone?: string;
  }): Promise<{ content: string; wordCount: number; title: string; slug: string }> {
    const res = await fetch('/api/affiliate/roundup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Affiliate roundup generation failed');
    }
    return res.json();
  },

  // 10. Brand Voice Training
  async trainBrandVoice(params: {
    name: string;
    sampleText: string;
    description?: string;
  }): Promise<{ name: string; description: string; styleProfile: BrandVoice['styleProfile'] }> {
    const res = await fetch('/api/brand-voice/train', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to train brand voice');
    }
    return res.json();
  },

  // 11. WordPress Integration
  async testWordPressConnection(params: { siteUrl: string; username: string; appPassword: string }) {
    const res = await fetch('/api/integrations/wordpress/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'WordPress connection failed');
    }
    return res.json();
  },

  async publishToWordPress(params: {
    siteUrl: string;
    username: string;
    appPassword: string;
    title: string;
    content: string;
    status?: 'draft' | 'publish';
    slug?: string;
  }) {
    const res = await fetch('/api/integrations/wordpress/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'WordPress publish failed');
    }
    return res.json();
  },
};
