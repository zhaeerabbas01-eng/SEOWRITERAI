import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  CreditCard,
  Building,
  RefreshCw,
  Search,
  Plus,
  Zap,
  Lock,
  Database,
  Key,
  Users,
  Copy,
  AlertCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { User, PaymentRequest, Workspace } from '../types';
import { firebaseService, ADMIN_EMAILS, ADMIN_DEFAULT_PASSWORD } from '../services/firebase';
import { OFFICIAL_BANK_DETAILS, storage } from '../services/storage';

interface AdminPanelProps {
  currentUser: User;
  workspace: Workspace;
  onRefreshData?: () => void;
  onAdminLoginSuccess?: (adminUser: User) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentUser,
  workspace,
  onRefreshData,
  onAdminLoginSuccess,
}) => {
  const isAdmin = firebaseService.isAdmin(currentUser.email) || currentUser.role === 'admin';

  // Admin login form states if non-admin attempts to view
  const [adminEmailInput, setAdminEmailInput] = useState('zhaeerabbas01@gmail.com');
  const [adminPasswordInput, setAdminPasswordInput] = useState('9022#Ali');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Tab & Data state
  const [activeTab, setActiveTab] = useState<'payments' | 'users' | 'database'>('payments');
  const [payments, setPayments] = useState<PaymentRequest[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  // Custom Credit Modal
  const [creditUserModal, setCreditUserModal] = useState<User | null>(null);
  const [creditAmountToAdd, setCreditAmountToAdd] = useState(50);
  const [creditPlanName, setCreditPlanName] = useState('Growth Plan (250 Articles)');

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const [fetchedPayments, fetchedUsers] = await Promise.all([
        firebaseService.getAllPayments(),
        firebaseService.getAllUsers(),
      ]);

      // If payments empty, provide initial realistic pending bank payment for demonstration
      if (fetchedPayments.length === 0) {
        const samplePayments: PaymentRequest[] = [
          {
            id: 'pay_demo_1',
            userId: currentUser.id || 'usr_client_89',
            userEmail: 'marketing@saasbrand.com',
            userName: 'Daniel Vance',
            planId: 'growth',
            planName: 'Growth Plan (250 Articles)',
            amount: 79,
            currency: 'USD',
            paymentMethod: 'bank',
            accountName: OFFICIAL_BANK_DETAILS.accountName,
            accountNumber: OFFICIAL_BANK_DETAILS.accountNumber,
            iban: OFFICIAL_BANK_DETAILS.iban,
            txRef: 'TRX-NAYAPAY-948201',
            status: 'pending',
            creditsToAdd: 250,
            createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
          },
          {
            id: 'pay_demo_2',
            userId: 'usr_client_42',
            userEmail: 'editor@techblog.io',
            userName: 'Ayesha Khan',
            planId: 'starter',
            planName: 'Starter Plan (50 Articles)',
            amount: 29,
            currency: 'USD',
            paymentMethod: 'bank',
            accountName: OFFICIAL_BANK_DETAILS.accountName,
            accountNumber: OFFICIAL_BANK_DETAILS.accountNumber,
            iban: OFFICIAL_BANK_DETAILS.iban,
            txRef: 'RAAST-88392109',
            status: 'approved',
            creditsToAdd: 50,
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            reviewedAt: new Date(Date.now() - 82000000).toISOString(),
            reviewedBy: 'zhaeerabbas01@gmail.com',
          },
        ];
        setPayments(samplePayments);
      } else {
        setPayments(fetchedPayments);
      }

      // If users empty, provide current users list
      if (fetchedUsers.length === 0) {
        setUsers([
          {
            id: 'usr_admin',
            name: 'MUHAMMAD USMAN ZAHEER',
            email: 'zhaeerabbas01@gmail.com',
            role: 'admin',
            freeArticlesUsed: 0,
            freeArticlesLimit: 2,
            credits: 9999,
            plan: 'Super Admin',
            createdAt: '2026-08-01',
          },
          {
            id: 'usr_member_1',
            name: 'Daniel Vance',
            email: 'marketing@saasbrand.com',
            role: 'user',
            freeArticlesUsed: 2,
            freeArticlesLimit: 2,
            credits: 0,
            plan: 'Free Trial (2 Articles - Exhausted)',
            createdAt: '2026-08-15',
          },
          {
            id: 'usr_member_2',
            name: 'Ayesha Khan',
            email: 'editor@techblog.io',
            role: 'user',
            freeArticlesUsed: 2,
            freeArticlesLimit: 2,
            credits: 50,
            plan: 'Starter Plan (50 Articles)',
            createdAt: '2026-08-18',
          },
        ]);
      } else {
        setUsers(fetchedUsers);
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin]);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    const email = adminEmailInput.trim().toLowerCase();
    const isTargetAdmin = ADMIN_EMAILS.includes(email);

    if (!isTargetAdmin) {
      setLoginError('Access restricted: Only authorized admin email (zhaeerabbas01@gmail.com) can access this control panel.');
      setIsLoggingIn(false);
      return;
    }

    if (adminPasswordInput !== ADMIN_DEFAULT_PASSWORD) {
      setLoginError('Invalid password. Please enter the master admin password.');
      setIsLoggingIn(false);
      return;
    }

    // Success login as Admin
    const adminProfile: User = {
      id: 'usr_admin_master',
      name: 'MUHAMMAD USMAN ZAHEER (Admin)',
      email: 'zhaeerabbas01@gmail.com',
      role: 'admin',
      freeArticlesUsed: 0,
      freeArticlesLimit: 2,
      credits: 9999,
      plan: 'Master Administrator',
    };

    storage.setUser(adminProfile);
    if (onAdminLoginSuccess) {
      onAdminLoginSuccess(adminProfile);
    }
    setIsLoggingIn(false);
  };

  // Approve Payment Action
  const handleApprovePayment = async (payment: PaymentRequest) => {
    try {
      await firebaseService.approvePayment(payment.id, currentUser.email);
      setPayments((prev) =>
        prev.map((p) =>
          p.id === payment.id
            ? {
                ...p,
                status: 'approved',
                reviewedAt: new Date().toISOString(),
                reviewedBy: currentUser.email,
              }
            : p
        )
      );

      // Trigger celebratory confetti
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
      });

      // Update workspace credits if same user
      if (onRefreshData) onRefreshData();
    } catch (err) {
      console.error('Failed to approve payment:', err);
    }
  };

  // Reject Payment Action
  const handleRejectPayment = async (payment: PaymentRequest) => {
    try {
      await firebaseService.rejectPayment(payment.id, currentUser.email);
      setPayments((prev) =>
        prev.map((p) =>
          p.id === payment.id
            ? {
                ...p,
                status: 'rejected',
                reviewedAt: new Date().toISOString(),
                reviewedBy: currentUser.email,
              }
            : p
        )
      );
    } catch (err) {
      console.error('Failed to reject payment:', err);
    }
  };

  // Manually Add Credits to User
  const handleAddCreditsSubmit = async () => {
    if (!creditUserModal) return;
    const newTotal = (creditUserModal.credits || 0) + creditAmountToAdd;
    await firebaseService.adjustUserCredits(creditUserModal.id, newTotal, creditPlanName);

    setUsers((prev) =>
      prev.map((u) =>
        u.id === creditUserModal.id
          ? { ...u, credits: newTotal, plan: creditPlanName }
          : u
      )
    );

    confetti({ particleCount: 50, spread: 60 });
    setCreditUserModal(null);
    if (onRefreshData) onRefreshData();
  };

  // Reset Free Articles Limit for User
  const handleResetFreeArticles = async (user: User) => {
    await firebaseService.resetUserFreeArticles(user.id);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id ? { ...u, freeArticlesUsed: 0 } : u
      )
    );
    alert(`Reset free articles for ${user.email}. User can now generate 2 free articles.`);
  };

  // If NOT Admin -> Show Secure Admin Authentication Gate
  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto py-12 px-4">
        <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-md space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-xs border border-amber-100">
              <Lock className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-black text-slate-900">Admin Control Panel</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              This section is strictly restricted to administrator <span className="font-bold text-slate-900">zhaeerabbas01@gmail.com</span> to control and verify payments, user credits, and Firebase records.
            </p>
          </div>

          {loginError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                Admin Email Address
              </label>
              <input
                type="email"
                value={adminEmailInput}
                onChange={(e) => setAdminEmailInput(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-indigo-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                Master Admin Password
              </label>
              <input
                type="password"
                value={adminPasswordInput}
                onChange={(e) => setAdminPasswordInput(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold focus:border-indigo-600 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors shadow-sm"
            >
              <Key className="w-4 h-4" />
              <span>{isLoggingIn ? 'Verifying Credentials...' : 'Authenticate as Admin'}</span>
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center">
            <span className="text-[11px] text-slate-400">
              Only authorized administrator credentials grant access to verify payments and grant user credits.
            </span>
          </div>
        </div>
      </div>
    );
  }

  const filteredPayments = payments.filter((p) => {
    const matchesFilter = filterStatus === 'all' || p.status === filterStatus;
    const matchesSearch =
      p.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.txRef && p.txRef.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const pendingCount = payments.filter((p) => p.status === 'pending').length;

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">
      {/* Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xl shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-white">Master Admin Control Panel</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold text-[10px] border border-emerald-500/40">
                Verified Admin Access
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Logged in as <span className="text-emerald-400 font-semibold">{currentUser.email}</span> &bull; Full Database & Payment Authority
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={loadAdminData}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center space-x-1.5 border border-slate-700 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Database</span>
          </button>
        </div>
      </div>

      {/* Official Beneficiary Account Info Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-indigo-900/90 to-slate-900 border border-indigo-800/80 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/50 flex items-center justify-center flex-shrink-0">
            <Building className="w-5 h-5 text-indigo-200" />
          </div>
          <div className="text-xs space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-indigo-300 tracking-wider">
              Official Receiving Payment Account (NayaPay / Raast)
            </span>
            <div className="text-sm font-bold text-white flex items-center space-x-2">
              <span>{OFFICIAL_BANK_DETAILS.accountName}</span>
              <span className="text-slate-400">&bull;</span>
              <span className="font-mono text-emerald-300">{OFFICIAL_BANK_DETAILS.accountNumber}</span>
            </div>
            <div className="font-mono text-[11px] text-indigo-200">{OFFICIAL_BANK_DETAILS.iban}</div>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">Pending Payments</div>
            <div className="text-lg font-black text-amber-400">{pendingCount} Awaiting Review</div>
          </div>
          <div className="w-px h-8 bg-slate-800" />
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">Total Users</div>
            <div className="text-lg font-black text-white">{users.length} Registered</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all ${
            activeTab === 'payments' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Payment Approvals</span>
          {pendingCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white font-extrabold text-[10px]">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all ${
            activeTab === 'users' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Users & Free Quota Manager</span>
        </button>

        <button
          onClick={() => setActiveTab('database')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all ${
            activeTab === 'database' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Firebase Schema & Security</span>
        </button>
      </div>

      {/* TAB 1: Payment Approvals */}
      {activeTab === 'payments' && (
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">User Payment Verification Queue</h2>
              <p className="text-xs text-slate-500">
                Review submitted bank transfer references, confirm funds, and grant paid credits with 1-click
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <select
                value={filterStatus}
                onChange={(e: any) => setFilterStatus(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending Only</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search user, email, trx id..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-indigo-600 outline-none w-56"
                />
              </div>
            </div>
          </div>

          {filteredPayments.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              No payments match the selected criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                    <th className="py-3 px-3">User & Email</th>
                    <th className="py-3 px-3">Plan / Credits</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3">Transaction / Proof</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-3 text-right">Admin Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-3">
                        <div className="font-bold text-slate-900">{p.userName}</div>
                        <div className="text-slate-500 font-mono text-[11px]">{p.userEmail}</div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="font-bold text-indigo-700">{p.planName}</span>
                        <div className="text-[11px] text-slate-500 font-semibold">+{p.creditsToAdd} Credits</div>
                      </td>
                      <td className="py-3.5 px-3 font-bold text-slate-900">
                        ${p.amount} {p.currency}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs">
                        <span className="font-bold text-slate-800">{p.txRef || 'Direct Transfer'}</span>
                        <div className="text-[10px] text-slate-400">{new Date(p.createdAt).toLocaleString()}</div>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        {p.status === 'pending' && (
                          <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[10px] inline-flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>Pending Review</span>
                          </span>
                        )}
                        {p.status === 'approved' && (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px] inline-flex items-center space-x-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Approved & Credited</span>
                          </span>
                        )}
                        {p.status === 'rejected' && (
                          <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-extrabold text-[10px] inline-flex items-center space-x-1">
                            <XCircle className="w-3 h-3" />
                            <span>Rejected</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        {p.status === 'pending' ? (
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => handleApprovePayment(p)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-1 shadow-2xs transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve & Credit</span>
                            </button>
                            <button
                              onClick={() => handleRejectPayment(p)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-bold text-xs transition-colors"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-semibold">
                            Reviewed by {p.reviewedBy || 'Admin'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Users & Quotas Manager */}
      {activeTab === 'users' && (
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">User Accounts & Quotas</h2>
              <p className="text-xs text-slate-500">
                Manage the 2-free-article trial quota and grant custom credit balances
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                  <th className="py-3 px-3">User</th>
                  <th className="py-3 px-3">Role</th>
                  <th className="py-3 px-3 text-center">Free Articles Used (Limit 2)</th>
                  <th className="py-3 px-3 text-center">Paid Credits</th>
                  <th className="py-3 px-3">Active Plan</th>
                  <th className="py-3 px-3 text-right">Admin Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const freeUsed = u.freeArticlesUsed || 0;
                  const isExhausted = freeUsed >= 2;
                  const isUserAdmin = firebaseService.isAdmin(u.email);

                  return (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-3">
                        <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                          <span>{u.name}</span>
                          {isUserAdmin && (
                            <span className="px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-700 font-extrabold text-[9px]">
                              ADMIN
                            </span>
                          )}
                        </div>
                        <div className="text-slate-500 font-mono text-[11px]">{u.email}</div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          isUserAdmin ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {isUserAdmin ? 'Admin' : 'Customer'}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <div className="inline-flex items-center space-x-1.5">
                          <span className={`font-black ${isExhausted ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {freeUsed} / 2
                          </span>
                          {isExhausted && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-extrabold">
                              Exhausted
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-center font-black text-indigo-600 text-sm">
                        {isUserAdmin ? 'Unlimited (9999)' : u.credits || 0}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-slate-700">
                        {u.plan || 'Free Trial'}
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => setCreditUserModal(u)}
                            className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] transition-colors"
                          >
                            + Add Credits
                          </button>
                          {isExhausted && (
                            <button
                              onClick={() => handleResetFreeArticles(u)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition-colors"
                            >
                              Reset Free (0/2)
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Database & Firebase Schema */}
      {activeTab === 'database' && (
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">Firebase Firestore Integration Status</h2>
            <p className="text-xs text-slate-500">Live database endpoints and security enforcement</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Firebase Project</span>
              <div className="font-mono font-bold text-slate-900 text-xs">cosmic-saga-9sjh2</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Firestore Collections</span>
              <div className="font-bold text-indigo-700 text-xs">/users, /payments, /documents</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Security Rules</span>
              <div className="font-bold text-emerald-700 text-xs flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Admin Locked (firestore.rules)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Credits Manually */}
      {creditUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Grant Credits to User</h3>
              <button onClick={() => setCreditUserModal(null)} className="text-slate-400 hover:text-slate-600">
                &times;
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 text-xs space-y-1">
              <div className="font-bold text-slate-900">{creditUserModal.name}</div>
              <div className="text-slate-500 font-mono">{creditUserModal.email}</div>
              <div className="text-indigo-600 font-semibold">Current Balance: {creditUserModal.credits || 0} Credits</div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Credits to Add</label>
                <div className="grid grid-cols-3 gap-2">
                  {[25, 50, 250].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setCreditAmountToAdd(amt)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        creditAmountToAdd === amt
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      +{amt} Credits
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Assign Plan Label</label>
                <input
                  type="text"
                  value={creditPlanName}
                  onChange={(e) => setCreditPlanName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:border-indigo-600 outline-none"
                />
              </div>
            </div>

            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setCreditUserModal(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddCreditsSubmit}
                className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"
              >
                Confirm & Add Credits
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
