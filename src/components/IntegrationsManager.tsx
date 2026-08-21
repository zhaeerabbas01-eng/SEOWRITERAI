import React, { useState } from 'react';
import {
  Share2,
  CheckCircle2,
  AlertCircle,
  Plus,
  RefreshCw,
  Trash2,
  ExternalLink,
  Lock,
  Globe,
  Zap,
  Layers,
  Github,
  Copy,
  Terminal,
} from 'lucide-react';
import { Integration, Workspace } from '../types';
import { api } from '../services/api';
import { storage } from '../services/storage';

interface IntegrationsManagerProps {
  workspace: Workspace;
  integrations: Integration[];
  onIntegrationsUpdated: () => void;
}

export const IntegrationsManager: React.FC<IntegrationsManagerProps> = ({
  workspace,
  integrations,
  onIntegrationsUpdated,
}) => {
  const [showWpModal, setShowWpModal] = useState(false);
  const [siteUrl, setSiteUrl] = useState('');
  const [username, setUsername] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [isTestingWp, setIsTestingWp] = useState(false);
  const [wpTestStatus, setWpTestStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [copiedGitCmd, setCopiedGitCmd] = useState(false);

  const wpIntegration = integrations.find((i) => i.type === 'wordpress');
  const webflowIntegration = integrations.find((i) => i.type === 'webflow');
  const shopifyIntegration = integrations.find((i) => i.type === 'shopify');
  const webhookIntegration = integrations.find((i) => i.type === 'webhook');

  const handleSaveWp = async () => {
    if (!siteUrl || !username || !appPassword) return;

    setIsTestingWp(true);
    setWpTestStatus(null);

    try {
      // Test WP credentials by creating a test ping draft
      const res = await api.publishToWordPress({
        siteUrl,
        username,
        appPassword,
        title: 'ContentForge AI Connection Verification Ping',
        content: '<p>ContentForge AI connection verified successfully.</p>',
        status: 'draft',
      });

      const updatedInt: Integration = {
        id: wpIntegration?.id || 'int_wp_' + Date.now(),
        workspaceId: workspace.id,
        type: 'wordpress',
        name: `WordPress (${new URL(siteUrl.startsWith('http') ? siteUrl : 'https://' + siteUrl).hostname})`,
        status: 'connected',
        siteUrl,
        username,
        appPassword,
        lastSyncedAt: new Date().toISOString(),
      };

      storage.saveIntegration(updatedInt);
      onIntegrationsUpdated();
      setWpTestStatus({ success: true, message: 'Connected and verified successfully!' });
      setTimeout(() => setShowWpModal(false), 1200);
    } catch (err: any) {
      setWpTestStatus({ success: false, message: err.message || 'Connection failed. Check Application Password.' });
    } finally {
      setIsTestingWp(false);
    }
  };

  const handleDisconnect = (id: string) => {
    storage.deleteIntegration(id);
    onIntegrationsUpdated();
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
      {/* Header */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-1.5 border border-emerald-200 dark:border-emerald-800">
          <Share2 className="w-3.5 h-3.5" />
          <span>Publishing Ecosystem & CMS Connectors</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          CMS & Webhook Integrations
        </h1>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
          Push generated articles directly to WordPress REST APIs, Webflow collections, Shopify blogs, or downstream automation webhooks.
        </p>
      </div>

      {/* Grid of Available Platforms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* WordPress Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                  W
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">WordPress REST API</h3>
                  <p className="text-xs text-zinc-500">Auto-publish formatted HTML & schema</p>
                </div>
              </div>

              {wpIntegration?.status === 'connected' ? (
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-[10px] flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Connected</span>
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-bold text-[10px]">
                  Not Connected
                </span>
              )}
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Connect self-hosted WordPress or WP Engine instances using an Application Password. 1-click push as drafts or published posts with Yoast / RankMath metadata.
            </p>

            {wpIntegration?.status === 'connected' && (
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Site Endpoint:</span>
                  <span className="font-mono text-zinc-800 dark:text-zinc-200">{wpIntegration.siteUrl}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Author Username:</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">{wpIntegration.username}</span>
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800">
            {wpIntegration?.status === 'connected' ? (
              <>
                <button
                  onClick={() => handleDisconnect(wpIntegration.id)}
                  className="text-xs text-rose-500 hover:text-rose-600 flex items-center space-x-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Disconnect</span>
                </button>
                <button
                  onClick={() => {
                    setSiteUrl(wpIntegration.siteUrl || '');
                    setUsername(wpIntegration.username || '');
                    setAppPassword(wpIntegration.appPassword || '');
                    setShowWpModal(true);
                  }}
                  className="px-3.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  Edit Credentials
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  setSiteUrl('https://example.com');
                  setUsername('editor_admin');
                  setAppPassword('xxxx-xxxx-xxxx-xxxx');
                  setShowWpModal(true);
                }}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-all"
              >
                Connect WordPress Site
              </button>
            )}
          </div>
        </div>

        {/* Webflow Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                  wf
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">Webflow CMS Collections</h3>
                  <p className="text-xs text-zinc-500">Sync with rich text schema fields</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 font-bold text-[10px]">
                API Ready
              </span>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Sync long-form articles into any Webflow CMS Blog collection, mapping slug, main image, summary, and rich text fields.
            </p>
          </div>

          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <button
              onClick={() => {
                const newInt: Integration = {
                  id: 'int_wf_' + Date.now(),
                  workspaceId: workspace.id,
                  type: 'webflow',
                  name: 'Webflow Blog Collection',
                  status: 'connected',
                  apiKey: 'wflow_api_live_sample',
                  lastSyncedAt: new Date().toISOString(),
                };
                storage.saveIntegration(newInt);
                onIntegrationsUpdated();
              }}
              className="w-full py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition-all"
            >
              {webflowIntegration?.status === 'connected' ? 'Connected (Manage)' : 'Connect Webflow Site'}
            </button>
          </div>
        </div>

        {/* Shopify Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                  S
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">Shopify Blog Store</h3>
                  <p className="text-xs text-zinc-500">Publish to e-commerce content hubs</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 font-bold text-[10px]">
                API Ready
              </span>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Auto-generate product roundups and buying guides and push them directly to your Shopify Online Store blog articles.
            </p>
          </div>

          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <button
              onClick={() => {
                const newInt: Integration = {
                  id: 'int_sh_' + Date.now(),
                  workspaceId: workspace.id,
                  type: 'shopify',
                  name: 'Shopify Store Blog',
                  status: 'connected',
                  apiKey: 'shpat_live_sample',
                  lastSyncedAt: new Date().toISOString(),
                };
                storage.saveIntegration(newInt);
                onIntegrationsUpdated();
              }}
              className="w-full py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition-all"
            >
              {shopifyIntegration?.status === 'connected' ? 'Connected (Manage)' : 'Connect Shopify Store'}
            </button>
          </div>
        </div>

        {/* Webhooks & Zapier / Make */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                  ⚡
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">Custom Webhook (Zapier/Make)</h3>
                  <p className="text-xs text-zinc-500">JSON payload on article creation</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                Active
              </span>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Trigger downstream workflows in Make, Zapier, n8n, or custom server endpoints when an article is finished.
            </p>
          </div>

          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <input
              type="text"
              defaultValue="https://hooks.zapier.com/hooks/catch/sample/123456"
              className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs font-mono text-zinc-700 dark:text-zinc-300"
            />
          </div>
        </div>

        {/* GitHub Fast Deployment Card */}
        <div className="p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-4 shadow-md flex flex-col justify-between md:col-span-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-white text-slate-950 flex items-center justify-center font-bold text-lg shadow-sm">
                  <Github className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-base font-bold text-white">Fast Deploy on GitHub</h3>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 text-[10px] font-bold border border-indigo-500/40">
                      CI/CD Ready
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">Push to GitHub and deploy to Vercel, Cloud Run, Render, or GitHub Actions</p>
                </div>
              </div>

              <button
                onClick={() => {
                  const cmd = 'git init && git add . && git commit -m "feat: initial commit - ContentForge AI" && git branch -M main && git remote add origin https://github.com/YOUR_USERNAME/contentforge-ai.git && git push -u origin main';
                  navigator.clipboard.writeText(cmd);
                  setCopiedGitCmd(true);
                  setTimeout(() => setCopiedGitCmd(false), 2000);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center space-x-1.5 border border-slate-700 transition-colors"
              >
                {copiedGitCmd ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-300" />}
                <span>{copiedGitCmd ? 'Commands Copied!' : 'Copy Git Commands'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs space-y-1">
                <div className="font-bold text-indigo-400 flex items-center space-x-1.5">
                  <span className="w-4 h-4 rounded-full bg-indigo-500/30 text-indigo-300 flex items-center justify-center text-[10px] font-black">1</span>
                  <span>Export or Clone</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  Download the ZIP from Google AI Studio or initialize your GitHub repository.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs space-y-1">
                <div className="font-bold text-indigo-400 flex items-center space-x-1.5">
                  <span className="w-4 h-4 rounded-full bg-indigo-500/30 text-indigo-300 flex items-center justify-center text-[10px] font-black">2</span>
                  <span>Set GEMINI_API_KEY</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  Add <code className="text-emerald-400">GEMINI_API_KEY</code> into your repository Secrets or deployment platform.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs space-y-1">
                <div className="font-bold text-indigo-400 flex items-center space-x-1.5">
                  <span className="w-4 h-4 rounded-full bg-indigo-500/30 text-indigo-300 flex items-center justify-center text-[10px] font-black">3</span>
                  <span>Auto-Deploy (CI/CD)</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  GitHub Actions workflow in <code className="text-indigo-300">.github/workflows/deploy.yml</code> automatically builds and tests on push.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 font-mono text-[11px] text-emerald-400 flex items-center justify-between overflow-x-auto border border-slate-800">
              <span className="whitespace-nowrap">git init && git add . && git commit -m "feat: fast deploy" && git push</span>
              <span className="text-[10px] text-slate-500 uppercase font-sans font-bold ml-2">Bash</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: WordPress Credentials */}
      {showWpModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                WordPress Connection Settings
              </h3>
              <button onClick={() => setShowWpModal(false)} className="text-zinc-400 hover:text-zinc-600 text-sm">
                ✕
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  WordPress Site URL (with https://)
                </label>
                <input
                  type="text"
                  value={siteUrl}
                  onChange={(e) => setSiteUrl(e.target.value)}
                  placeholder="https://myblog.com"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Admin / Editor Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin_editor"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  WordPress Application Password
                </label>
                <input
                  type="password"
                  value={appPassword}
                  onChange={(e) => setAppPassword(e.target.value)}
                  placeholder="xxxx xxxx xxxx xxxx"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white"
                />
                <p className="text-[10px] text-zinc-400 mt-1">
                  In WP Admin, navigate to: <strong>Users → Profile → Application Passwords</strong> to generate.
                </p>
              </div>

              {wpTestStatus && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-center space-x-2 ${
                    wpTestStatus.success
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {wpTestStatus.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{wpTestStatus.message}</span>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowWpModal(false)}
                className="px-4 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-900"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveWp}
                disabled={!siteUrl || !username || !appPassword || isTestingWp}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold shadow-sm flex items-center space-x-1.5"
              >
                {isTestingWp ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Verifying WP API...</span>
                  </>
                ) : (
                  <span>Save & Test Connection</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
