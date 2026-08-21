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
  plan: 'Free Trial (2 Articles)',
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
    id: 'ws_default',
    name: 'My Workspace',
    ownerId: 'usr_guest',
    planId: 'free',
    creditsRemaining: 2,
    creditsTotal: 2,
    creditsResetAt: new Date(Date.now() + 30 * 86400000).toISOString(),
    members: [],
  },
];

const INITIAL_BRAND_VOICES: BrandVoice[] = [];

const INITIAL_DOCUMENTS: Document[] = [];

const INITIAL_INTEGRATIONS: Integration[] = [];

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
