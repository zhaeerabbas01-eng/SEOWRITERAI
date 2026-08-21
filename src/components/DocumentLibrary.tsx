import React, { useState } from 'react';
import {
  FileText,
  Search,
  Filter,
  Plus,
  Trash2,
  Edit3,
  Share2,
  Download,
  ExternalLink,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowUpDown,
  TrendingUp,
} from 'lucide-react';
import { Document, Integration, Workspace } from '../types';
import { storage } from '../services/storage';
import { api } from '../services/api';

interface DocumentLibraryProps {
  workspace: Workspace;
  documents: Document[];
  integrations: Integration[];
  onOpenDocument: (doc: Document) => void;
  onNewArticle: () => void;
  onRefreshDocuments: () => void;
}

export const DocumentLibrary: React.FC<DocumentLibraryProps> = ({
  workspace,
  documents,
  integrations,
  onOpenDocument,
  onNewArticle,
  onRefreshDocuments,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [publishingDocId, setPublishingDocId] = useState<string | null>(null);

  const wpIntegration = integrations.find((i) => i.type === 'wordpress' && i.status === 'connected');

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.keyword.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this document?')) {
      storage.deleteDocument(id);
      onRefreshDocuments();
    }
  };

  const handleExportDoc = (doc: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    const blob = new Blob([doc.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.slug || 'article'}.md`;
    a.click();
  };

  const handlePublishToWp = async (doc: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!wpIntegration || !wpIntegration.siteUrl || !wpIntegration.username || !wpIntegration.appPassword) {
      alert('Please connect your WordPress site in the Integrations tab first.');
      return;
    }

    setPublishingDocId(doc.id);
    try {
      const res = await api.publishToWordPress({
        siteUrl: wpIntegration.siteUrl,
        username: wpIntegration.username,
        appPassword: wpIntegration.appPassword,
        title: doc.title,
        content: doc.content,
        status: 'draft',
        slug: doc.slug,
      });

      if (res.success) {
        doc.status = 'published';
        doc.publishedTo = {
          platform: 'wordpress',
          url: res.postUrl,
          publishedAt: new Date().toISOString(),
        };
        storage.saveDocument(doc);
        onRefreshDocuments();
        alert(`Successfully published draft to WordPress: ${res.postUrl}`);
      }
    } catch (err: any) {
      alert(`WordPress publish failed: ${err.message}`);
    } finally {
      setPublishingDocId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-semibold mb-1.5 border border-indigo-200">
            <FileText className="w-3.5 h-3.5" />
            <span>Content Assets & Version Hub</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Document Library
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your generated articles, track SEO scores, export markdown, and 1-click sync drafts to CMS endpoints.
          </p>
        </div>

        <button
          onClick={onNewArticle}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center space-x-2 self-start md:self-auto transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Article</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search documents by title or target keyword..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-xs"
          />
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 bg-white rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Documents ({documents.length})</option>
            <option value="draft">Drafts</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>

      {/* High Density Table */}
      {filteredDocs.length > 0 ? (
        <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="px-6 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-xs uppercase tracking-wider text-slate-800">
              Documents ({filteredDocs.length})
            </h2>
            <span className="text-[11px] text-slate-400">Click any row to open in SEO Editor</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 sticky top-0 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Article Title
                  </th>
                  <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Target Keyword
                  </th>
                  <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">
                    SEO Score
                  </th>
                  <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Words
                  </th>
                  <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDocs.map((doc) => (
                  <tr
                    key={doc.id}
                    onClick={() => onOpenDocument(doc)}
                    className="hover:bg-slate-50 transition-colors cursor-pointer group"
                  >
                    <td className="px-6 py-3.5">
                      <div className="font-medium text-xs text-slate-900 group-hover:text-indigo-600 transition-colors max-w-sm truncate">
                        {doc.title}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Updated {new Date(doc.updatedAt || doc.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600 font-mono">
                        {doc.keyword || 'None'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-center">
                      <span
                        className={`inline-block w-9 py-0.5 text-xs font-bold rounded-md ${
                          doc.seoScore >= 85
                            ? 'bg-emerald-100 text-emerald-700'
                            : doc.seoScore >= 70
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {doc.seoScore || '--'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600 font-medium">
                      {doc.wordCount.toLocaleString()} w
                    </td>
                    <td className="px-6 py-3.5">
                      {doc.status === 'published' ? (
                        <span className="flex items-center gap-1.5 text-xs text-indigo-600 font-medium">
                          <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span> Published
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                          <span className="w-1.5 h-1.5 bg-slate-300 rounded-full"></span> Draft
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={(e) => handlePublishToWp(doc, e)}
                          disabled={publishingDocId === doc.id}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs transition-colors"
                          title="Publish draft to WordPress"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleExportDoc(doc, e)}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs transition-colors"
                          title="Download Markdown file"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(doc.id, e)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 text-xs transition-colors"
                          title="Delete document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className="p-12 text-center rounded-2xl bg-white border border-slate-200 space-y-3">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No Articles Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchTerm
              ? 'No documents matched your search query.'
              : 'You have not generated any articles yet. Create your first 1-Click SEO article now!'}
          </p>
          <button
            onClick={onNewArticle}
            className="mt-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs inline-flex items-center space-x-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create First Article</span>
          </button>
        </div>
      )}
    </div>
  );
};
