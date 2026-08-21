import {
  BrandVoice,
  BulkJob,
  CreditTransaction,
  Document,
  Integration,
  PlanType,
  User,
  Workspace,
} from '../types';

const STORAGE_KEYS = {
  USER: 'contentforge_user',
  WORKSPACES: 'contentforge_workspaces',
  ACTIVE_WORKSPACE_ID: 'contentforge_active_ws',
  DOCUMENTS: 'contentforge_documents',
  BRAND_VOICES: 'contentforge_brand_voices',
  INTEGRATIONS: 'contentforge_integrations',
  BULK_JOBS: 'contentforge_bulk_jobs',
  CREDIT_TRANSACTIONS: 'contentforge_credit_txs',
};

const INITIAL_USER: User = {
  id: 'usr_guest',
  name: 'Guest User',
  email: '',
  role: 'user',
  freeArticlesUsed: 0,
  freeArticlesLimit: 2,
  credits: 0,
  plan: 'Free Trial',
};

export interface BankPaymentDetails {
  accountName: string;
  accountNumber: string;
  iban: string;
  bankName: string;
  country: string;
}

export const OFFICIAL_BANK_DETAILS: BankPaymentDetails = {
  accountName: 'MUHAMMAD USMAN ZAHEER',
  accountNumber: '03078748942',
  iban: 'PK76NAYA1234503078748942',
  bankName: 'NayaPay',
  country: 'Pakistan',
};

const INITIAL_WORKSPACES: Workspace[] = [
  {
    id: 'ws_growth_1',
    name: 'Growth Agency HQ',
    ownerId: 'usr_default',
    planId: 'growth',
    creditsRemaining: 242,
    creditsTotal: 250,
    creditsResetAt: new Date(Date.now() + 24 * 86400000).toISOString(),
    members: [
      { id: 'm_1', userId: 'usr_default', name: 'MUHAMMAD USMAN ZAHEER', email: 'zhaeerabbas01@gmail.com', role: 'owner' },
      { id: 'm_2', userId: 'usr_sarah', name: 'Sarah Chen', email: 'sarah@contentforge.ai', role: 'admin' },
      { id: 'm_3', userId: 'usr_dev', name: 'Marcus Taylor', email: 'marcus@freelance.co', role: 'editor' },
    ],
  },
  {
    id: 'ws_personal',
    name: 'Personal Affiliate Sites',
    ownerId: 'usr_default',
    planId: 'starter',
    creditsRemaining: 48,
    creditsTotal: 50,
    creditsResetAt: new Date(Date.now() + 18 * 86400000).toISOString(),
    members: [
      { id: 'm_p1', userId: 'usr_default', name: 'MUHAMMAD USMAN ZAHEER', email: 'zhaeerabbas01@gmail.com', role: 'owner' },
    ],
  },
];

const INITIAL_BRAND_VOICES: BrandVoice[] = [
  {
    id: 'bv_saas_expert',
    workspaceId: 'ws_growth_1',
    name: 'B2B SaaS Thought Leader',
    description: 'Authoritative, data-rich, concise with executive summary formatting and actionable frameworks.',
    sampleText: 'Modern engineering teams are drowning in fragmented workflows. By consolidating micro-tools into a single developer platform, enterprise velocity increases by 38% without compromising security benchmarks.',
    styleProfile: {
      tone: 'Authoritative, strategic, and metrics-driven',
      vocabularyLevel: 'Industry-standard executive vocabulary',
      sentenceLength: 'Direct and impactful (12-16 words)',
      traits: ['Data-backed assertions', 'Actionable frameworks', 'No corporate buzzwords', 'Clear business ROI focus'],
      dos: ['Lead with metrics', 'Use numbered takeaway lists', 'Address technical leaders directly'],
      donts: ['Avoid fluffy introductions', 'Never use vague hype words like synergy'],
      formattingStyle: 'Executive summaries, bulleted checklists, and comparison matrices',
    },
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: 'bv_affiliate_pro',
    workspaceId: 'ws_growth_1',
    name: 'Affiliate Review Specialist',
    description: 'Conversational, highly objective, hands-on tester voice focused on real-world pros, cons, and buyer value.',
    sampleText: 'After hands-on testing for 3 weeks in our studio, the battery life exceeded our expectations, lasting a full 14 hours. However, the companion app still needs polish before we can recommend it for power users.',
    styleProfile: {
      tone: 'Honest, enthusiastic yet balanced buyer advocate',
      vocabularyLevel: 'Accessible, friendly everyday English',
      sentenceLength: 'Conversational and varied',
      traits: ['First-hand testing perspective', 'Clear pros/cons balance', 'Value-for-money verdict'],
      dos: ['State who the product is best for', 'Highlight real pain points', 'Provide clear price-to-performance context'],
      donts: ['Do not sound like a biased sales page', 'Never hide known product flaws'],
      formattingStyle: 'Pros & Cons cards, Quick Spec tables, and "Who Should Buy" callouts',
    },
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
];

const INITIAL_DOCUMENTS: Document[] = [
  {
    id: 'doc_1',
    workspaceId: 'ws_growth_1',
    title: 'How to Scale B2B Content Marketing in 2026: The Complete Organic Playbook',
    content: `# How to Scale B2B Content Marketing in 2026: The Complete Organic Playbook

Scaling organic traffic in 2026 is no longer about churning out generic 500-word blog posts. With search algorithms prioritizing deep entity coverage, search intent alignment, and genuine topical authority, modern growth teams must treat content production as an engineered pipeline.

In this guide, we break down the exact high-velocity framework used by top-tier SaaS companies to scale organic pipeline from zero to 250k+ monthly visitors.

---

## 1. Why Search Intent Alignment Outranks Pure Volume

Historically, SEOs targeted high-volume keywords and stuffed secondary variations into long paragraphs. Today, Google's neural matching and semantic clustering evaluate **information gain**—how much unique, actionable value your piece provides compared to existing top-10 SERP results.

> **Key Rule:** If your article only summarizes what competitors already said, you will struggle to crack the top 3. You need unique data, proprietary frameworks, or direct tactical workflows.

### The 4 Pillars of Modern Topical Authority

1. **Entity Depth:** Covering primary, secondary, and tertiary semantic concepts in natural context.
2. **Structural Clarity:** Using clean H2/H3 hierarchies so crawlers and readers can instantly navigate the core thesis.
3. **Rich Visual Schemas:** Interactive tables, structured summaries, and FAQ schema markup.
4. **Actionable Conversion Bridges:** Seamlessly connecting informational search queries with commercial product workflows.

---

## 2. Comparison: Traditional Content vs. AI-Augmented Workflow

| Metric / Dimension | Traditional Agency Workflow | ContentForge AI Engine |
| :--- | :--- | :--- |
| **Turnaround Time** | 4 to 7 business days | Under 60 seconds |
| **SERP Competitor Audit** | Manual 2-hour research | Instant live SERP entity extraction |
| **Cost Per 2,500-Word Article** | $120 – $350 | ~$0.15 (High-efficiency Neural tier) |
| **SEO Content Score** | Subjective proofreading | Real-time 20+ factor automated audit |
| **Direct CMS Publishing** | Manual copy-paste | 1-Click WordPress & Shopify sync |

---

## 3. Step-by-Step Blueprint to Execute High-Velocity SEO

### Step 1: Target Underserved Long-Tail Queries
Focus on high-intent commercial keywords where searchers have clear purchasing readiness. Instead of targeting *"SEO tools"*, target *"best AI SEO software for boutique marketing agencies"*.

### Step 2: Extract Dominant Competitor Structures
Audit the top 5 ranking URLs to identify:
- Average word count targets
- Common H2 themes that Google considers mandatory for the topic
- Questions People Also Ask (PAA) to incorporate as dedicated FAQ modules

---

## Frequently Asked Questions

### What is the ideal word count for B2B SEO articles in 2026?
Most competitive commercial keywords rank best between 1,800 and 2,800 words, provided the content maintains zero fluff and delivers high information density with tables, real examples, and checklists.

### How often should we refresh published content?
Audit your top 20 revenue-driving articles quarterly to update statistics, refresh internal links, and add new FAQ entities based on evolving search queries.`,
    status: 'published',
    keyword: 'B2B content marketing',
    secondaryKeywords: ['organic SEO playbook', 'topical authority', 'SERP optimization', 'content velocity'],
    language: 'English',
    wordCount: 520,
    seoScore: 94,
    metaTitle: 'How to Scale B2B Content Marketing in 2026 | Playbook',
    metaDescription: 'Discover the exact high-velocity organic content framework used by leading SaaS brands to dominate SERPs in 2026.',
    slug: 'b2b-content-marketing-scale-2026',
    brandVoiceId: 'bv_saas_expert',
    featuredImageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1000&auto=format&fit=crop&q=80',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    publishedTo: {
      platform: 'wordpress',
      url: 'https://blog.example.com/b2b-content-marketing-scale-2026',
      publishedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
  },
  {
    id: 'doc_2',
    workspaceId: 'ws_growth_1',
    title: 'Top 7 Best Ergonomic Office Chairs for Programmers (2026 Review)',
    content: `# Top 7 Best Ergonomic Office Chairs for Programmers (2026 Review)

Spending 8 to 12 hours coding every day takes a heavy toll on your lumbar spine, neck alignment, and circulation. If you've been working from a generic gaming bucket seat or standard dining chair, upgrading to a dedicated ergonomic workstation chair is the single highest-ROI investment for your health.

We spent over 120 hours testing 14 top-rated ergonomic chairs with software engineers of varying heights and postures. Below are our definitive top 7 picks for 2026.

---

## Quick Comparison: Top Picks at a Glance

| Chair Model | Best For | Lumbar Support Style | Max Weight | Price Tier |
| :--- | :--- | :--- | :--- | :--- |
| **Herman Miller Aeron** | Best Overall Ergonomics | PostureFit SL (Dual Zone) | 350 lbs | Premium ($$$$) |
| **Steelcase Gesture** | Best for Multi-Device Posture | Core Equalizer | 400 lbs | Premium ($$$$) |
| **Ergohuman Plus Gen 2** | Best Value High-End Mesh | Dynamic Auto-Adjust | 300 lbs | Mid-Range ($$$) |
| **Autonomous ErgoChair Pro** | Best Budget Mid-Tier | Adjustable Tension Pad | 300 lbs | Budget ($$) |
| **Secretlab Titan Evo** | Best Hybrid Work & Gaming | 4-Way L-ADAPT System | 390 lbs | Mid-Range ($$$) |

---

## 1. Herman Miller Aeron — The Gold Standard for Breathability

### Why It's Our #1 Choice
The Herman Miller Aeron remains unmatched for all-day thermal comfort thanks to its patented 8Z Pellicle elastomeric mesh. It suspends your body weight evenly, eliminating pressure points on the sit bones.

- **Pros:**
  - Industry-leading 12-year 24/7 warranty
  - 8Z Pellicle mesh keeps you cool in summer
  - Forward-tilt lock for intense deep-work coding sessions
- **Cons:**
  - Rigid plastic outer rim can press against legs if you sit cross-legged
  - Headrest must be purchased separately from third parties

**Verdict:** The undisputed champion for programmers who prioritize posture hygiene and long-term durability.

---

## Buying Guide: What Programmers Need in an Ergonomic Chair

When evaluating chairs for extended keyboard and mouse use:
1. **Dynamic Lumbar Tension:** Look for support that follows your lower back when shifting from upright typing to reclining.
2. **4D Armrests:** Must adjust height, depth, angle, and width to prevent shoulder impingement and carpal tunnel stress.
3. **Seat Depth Adjustment:** You should have 2-3 fingers of clearance between the seat edge and the back of your knees.`,
    status: 'draft',
    keyword: 'ergonomic office chairs for programmers',
    secondaryKeywords: ['best desk chair for coding', 'lumbar support chair', 'Herman Miller Aeron review'],
    language: 'English',
    wordCount: 410,
    seoScore: 89,
    metaTitle: 'Top 7 Best Ergonomic Office Chairs for Programmers (2026)',
    metaDescription: 'Tested by developers for developers. Discover the top 7 ergonomic office chairs with dynamic lumbar support and 4D armrests.',
    slug: 'best-ergonomic-office-chairs-programmers',
    brandVoiceId: 'bv_affiliate_pro',
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
];

const INITIAL_INTEGRATIONS: Integration[] = [
  {
    id: 'int_wp_1',
    workspaceId: 'ws_growth_1',
    type: 'wordpress',
    name: 'Growth Agency Tech Blog',
    siteUrl: 'https://growth-techblog.example.com',
    username: 'editor_alex',
    appPassword: '•••• •••• •••• ••••',
    status: 'connected',
    lastSyncedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'int_shopify_1',
    workspaceId: 'ws_growth_1',
    type: 'shopify',
    name: 'Modern Ergonomics Store Blog',
    siteUrl: 'https://modernergo.myshopify.com',
    status: 'connected',
    lastSyncedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
];

export const storage = {
  // User
  getUser(): User {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(INITIAL_USER));
      return INITIAL_USER;
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed.id === 'usr_default') {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(INITIAL_USER));
        return INITIAL_USER;
      }
      return parsed;
    } catch {
      return INITIAL_USER;
    }
  },

  setUser(user: User): void {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },

  // Workspaces
  getWorkspaces(): Workspace[] {
    const raw = localStorage.getItem(STORAGE_KEYS.WORKSPACES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.WORKSPACES, JSON.stringify(INITIAL_WORKSPACES));
      return INITIAL_WORKSPACES;
    }
    return JSON.parse(raw);
  },

  getActiveWorkspace(): Workspace {
    const workspaces = this.getWorkspaces();
    const activeId = localStorage.getItem(STORAGE_KEYS.ACTIVE_WORKSPACE_ID);
    const found = workspaces.find((w) => w.id === activeId);
    if (found) return found;
    const fallback = workspaces[0] || INITIAL_WORKSPACES[0];
    localStorage.setItem(STORAGE_KEYS.ACTIVE_WORKSPACE_ID, fallback.id);
    return fallback;
  },

  getWorkspace(id: string): Workspace | undefined {
    const workspaces = this.getWorkspaces();
    return workspaces.find((w) => w.id === id);
  },

  saveWorkspace(ws: Workspace) {
    this.updateWorkspace(ws);
  },

  setActiveWorkspace(id: string) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_WORKSPACE_ID, id);
  },

  updateWorkspace(updated: Workspace) {
    const workspaces = this.getWorkspaces();
    const idx = workspaces.findIndex((w) => w.id === updated.id);
    if (idx >= 0) {
      workspaces[idx] = updated;
    } else {
      workspaces.push(updated);
    }
    localStorage.setItem(STORAGE_KEYS.WORKSPACES, JSON.stringify(workspaces));
  },

  deductCredits(workspaceId: string, amount: number, reason: string): boolean {
    const workspaces = this.getWorkspaces();
    const ws = workspaces.find((w) => w.id === workspaceId);
    if (!ws) return false;
    if (ws.creditsRemaining < amount) return false;

    ws.creditsRemaining -= amount;
    this.updateWorkspace(ws);

    // Record credit transaction
    const tx: CreditTransaction = {
      id: 'tx_' + Date.now(),
      workspaceId,
      amount: -amount,
      type: 'usage',
      reason,
      createdAt: new Date().toISOString(),
    };
    this.addCreditTransaction(tx);
    return true;
  },

  addCredits(workspaceId: string, amount: number, reason: string, costUsd?: number) {
    const workspaces = this.getWorkspaces();
    const ws = workspaces.find((w) => w.id === workspaceId);
    if (!ws) return;

    ws.creditsRemaining += amount;
    ws.creditsTotal += amount;
    this.updateWorkspace(ws);

    const tx: CreditTransaction = {
      id: 'tx_' + Date.now(),
      workspaceId,
      amount,
      type: 'refill',
      reason,
      costInUsd: costUsd,
      createdAt: new Date().toISOString(),
    };
    this.addCreditTransaction(tx);
  },

  // Credit Transactions
  getCreditTransactions(workspaceId: string): CreditTransaction[] {
    const raw = localStorage.getItem(STORAGE_KEYS.CREDIT_TRANSACTIONS);
    const all: CreditTransaction[] = raw ? JSON.parse(raw) : [];
    return all.filter((t) => t.workspaceId === workspaceId);
  },

  addCreditTransaction(tx: CreditTransaction) {
    const raw = localStorage.getItem(STORAGE_KEYS.CREDIT_TRANSACTIONS);
    const all: CreditTransaction[] = raw ? JSON.parse(raw) : [];
    all.unshift(tx);
    localStorage.setItem(STORAGE_KEYS.CREDIT_TRANSACTIONS, JSON.stringify(all.slice(0, 100)));
  },

  // Documents
  getDocuments(workspaceId?: string): Document[] {
    const raw = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(INITIAL_DOCUMENTS));
      return workspaceId ? INITIAL_DOCUMENTS.filter((d) => d.workspaceId === workspaceId) : INITIAL_DOCUMENTS;
    }
    const all: Document[] = JSON.parse(raw);
    return workspaceId ? all.filter((d) => d.workspaceId === workspaceId) : all;
  },

  getDocument(id: string): Document | undefined {
    const all = this.getDocuments();
    return all.find((d) => d.id === id);
  },

  saveDocument(doc: Document): Document {
    const all = this.getDocuments();
    const idx = all.findIndex((d) => d.id === doc.id);
    if (idx >= 0) {
      all[idx] = { ...doc, updatedAt: new Date().toISOString() };
    } else {
      all.unshift(doc);
    }
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(all));
    return doc;
  },

  deleteDocument(id: string) {
    const all = this.getDocuments();
    const filtered = all.filter((d) => d.id !== id);
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(filtered));
  },

  // Brand Voices
  getBrandVoices(workspaceId?: string): BrandVoice[] {
    const raw = localStorage.getItem(STORAGE_KEYS.BRAND_VOICES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.BRAND_VOICES, JSON.stringify(INITIAL_BRAND_VOICES));
      return workspaceId ? INITIAL_BRAND_VOICES.filter((b) => b.workspaceId === workspaceId) : INITIAL_BRAND_VOICES;
    }
    const all: BrandVoice[] = JSON.parse(raw);
    return workspaceId ? all.filter((b) => b.workspaceId === workspaceId) : all;
  },

  saveBrandVoice(voice: BrandVoice): BrandVoice {
    const all = this.getBrandVoices();
    const idx = all.findIndex((v) => v.id === voice.id);
    if (idx >= 0) {
      all[idx] = voice;
    } else {
      all.unshift(voice);
    }
    localStorage.setItem(STORAGE_KEYS.BRAND_VOICES, JSON.stringify(all));
    return voice;
  },

  deleteBrandVoice(id: string) {
    const all = this.getBrandVoices();
    const filtered = all.filter((v) => v.id !== id);
    localStorage.setItem(STORAGE_KEYS.BRAND_VOICES, JSON.stringify(filtered));
  },

  // Integrations
  getIntegrations(workspaceId?: string): Integration[] {
    const raw = localStorage.getItem(STORAGE_KEYS.INTEGRATIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.INTEGRATIONS, JSON.stringify(INITIAL_INTEGRATIONS));
      return workspaceId ? INITIAL_INTEGRATIONS.filter((i) => i.workspaceId === workspaceId) : INITIAL_INTEGRATIONS;
    }
    const all: Integration[] = JSON.parse(raw);
    return workspaceId ? all.filter((i) => i.workspaceId === workspaceId) : all;
  },

  saveIntegration(integration: Integration): Integration {
    const all = this.getIntegrations();
    const idx = all.findIndex((i) => i.id === integration.id);
    if (idx >= 0) {
      all[idx] = integration;
    } else {
      all.unshift(integration);
    }
    localStorage.setItem(STORAGE_KEYS.INTEGRATIONS, JSON.stringify(all));
    return integration;
  },

  deleteIntegration(id: string) {
    const all = this.getIntegrations();
    const filtered = all.filter((i) => i.id !== id);
    localStorage.setItem(STORAGE_KEYS.INTEGRATIONS, JSON.stringify(filtered));
  },

  // Bulk Jobs
  getBulkJobs(workspaceId?: string): BulkJob[] {
    const raw = localStorage.getItem(STORAGE_KEYS.BULK_JOBS);
    if (!raw) return [];
    const all: BulkJob[] = JSON.parse(raw);
    return workspaceId ? all.filter((j) => j.workspaceId === workspaceId) : all;
  },

  saveBulkJob(job: BulkJob): BulkJob {
    const all = this.getBulkJobs();
    const idx = all.findIndex((j) => j.id === job.id);
    if (idx >= 0) {
      all[idx] = job;
    } else {
      all.unshift(job);
    }
    localStorage.setItem(STORAGE_KEYS.BULK_JOBS, JSON.stringify(all));
    return job;
  },
};
