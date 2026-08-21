import React, { useState } from 'react';
import {
  Check,
  Sparkles,
  ShieldCheck,
  TrendingDown,
  ArrowRight,
  CreditCard,
  Lock,
  Tag,
  X,
  CheckCircle2,
  Copy,
  Building,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Workspace } from '../types';
import { storage, OFFICIAL_BANK_DETAILS } from '../services/storage';
import { firebaseService } from '../services/firebase';

interface PricingModalProps {
  workspace: Workspace;
  isOpen: boolean;
  onClose: () => void;
  onPlanUpdated: () => void;
}

interface PlanDef {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyMonthlyEquivalent: number;
  yearlyTotal: number;
  articles: number;
  popular?: boolean;
  description: string;
  features: string[];
}

export const PricingModal: React.FC<PricingModalProps> = ({
  workspace,
  isOpen,
  onClose,
  onPlanUpdated,
}) => {
  const [billingCycle, setBillingCycle] = useState<'yearly' | 'monthly'>('yearly');
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<PlanDef | null>(null);
  const [paymentTab, setPaymentTab] = useState<'card' | 'paypal' | 'bank'>('bank');
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [bankTxRef, setBankTxRef] = useState('');

  // Form Fields
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardName, setCardName] = useState(OFFICIAL_BANK_DETAILS.accountName);
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('888');

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const PLANS: PlanDef[] = [
    {
      id: 'starter',
      name: 'Starter',
      monthlyPrice: 19,
      yearlyMonthlyEquivalent: 14,
      yearlyTotal: 168,
      articles: 50,
      description: 'For solopreneurs and independent content creators',
      features: [
        '50 Articles / month',
        '100,000 Words / month',
        'Z-Image (Pro) AI Generation',
        '1 Brand Voice DNA Profile',
        'Live SERP Competitor Scrapes',
        'WordPress & Webflow 1-Click Sync',
      ],
    },
    {
      id: 'pro',
      name: 'Professional',
      monthlyPrice: 79,
      yearlyMonthlyEquivalent: 59,
      yearlyTotal: 708,
      articles: 250,
      description: 'For growing blogs, niche sites, and SEO builders',
      features: [
        '250 Articles / month',
        '500,000 Words / month',
        'Bulk Async Generation (50/batch)',
        '5 Brand Voice DNA Profiles',
        'Deep Web Research & Citations',
        'Affiliate Roundup & Buyer Guides',
        'Priority Ultra-Fast AI Generation',
      ],
    },
    {
      id: 'pro_plus_1',
      name: 'Professional Plus 1',
      monthlyPrice: 149,
      yearlyMonthlyEquivalent: 119,
      yearlyTotal: 1428,
      articles: 500,
      popular: true,
      description: 'For high-scale publishers & affiliate networks',
      features: [
        '500 Articles / month',
        '1,000,000 Words / month',
        'Unlimited Brand Voices',
        'Priority Parallel Queue Engine',
        'Multi-Site Syndication Workflows',
        'Full AdSense & Anti-AI Audit Suite',
        'Dedicated Webhook Endpoints',
      ],
    },
    {
      id: 'pro_plus_2',
      name: 'Professional Plus 2',
      monthlyPrice: 289,
      yearlyMonthlyEquivalent: 230,
      yearlyTotal: 2760,
      articles: 1000,
      description: 'For enterprise media companies & digital agencies',
      features: [
        '1,000 Articles / month',
        '2,500,000 Words / month',
        'Maximum Throughput Processing',
        'Multi-User Team Workspaces',
        'Custom Webhooks & REST API Access',
        'Dedicated VIP Account Strategist',
      ],
    },
  ];

  if (!isOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.trim().toUpperCase() === 'SAVE25' || couponCode.trim().toUpperCase() === 'SEOPRO') {
      setCouponApplied(true);
    } else {
      alert('Coupon code not recognized. Try "SAVE25" for 25% extra discount!');
    }
  };

  const handleCompleteCheckout = async () => {
    if (!selectedPlanForCheckout) return;
    if (paymentTab !== 'bank') {
      alert('This payment method is currently under maintenance. Please select NayaPay / Direct Bank Transfer to complete your upgrade.');
      return;
    }
    setIsProcessing(true);

    const currentUser = storage.getUser();
    const finalAmount = couponApplied
      ? (billingCycle === 'yearly' ? Math.round(selectedPlanForCheckout.yearlyTotal * 0.75) : Math.round(selectedPlanForCheckout.monthlyPrice * 0.75))
      : (billingCycle === 'yearly' ? selectedPlanForCheckout.yearlyTotal : selectedPlanForCheckout.monthlyPrice);

    const txReference = bankTxRef.trim() || `NAYA-${Date.now().toString().slice(-6)}`;

    // Save pending payment request to Firebase Firestore for Admin approval
    try {
      await firebaseService.submitPaymentRequest({
        userId: currentUser.id || workspace.id,
        userEmail: currentUser.email || 'customer@contentforge.ai',
        userName: currentUser.name || 'Valued Customer',
        planId: selectedPlanForCheckout.id,
        planName: selectedPlanForCheckout.name,
        amount: finalAmount,
        currency: 'USD',
        paymentMethod: 'bank',
        accountName: OFFICIAL_BANK_DETAILS.accountName,
        accountNumber: OFFICIAL_BANK_DETAILS.accountNumber,
        iban: OFFICIAL_BANK_DETAILS.iban,
        txRef: txReference,
        creditsToAdd: selectedPlanForCheckout.articles,
      });

      // Update local user status to indicate pending admin review
      const pendingUser = {
        ...currentUser,
        plan: `Pending Approval (${selectedPlanForCheckout.name})`,
      };
      storage.setUser(pendingUser);
    } catch (err) {
      console.warn('Firebase payment recording fallback:', err);
    }

    setTimeout(() => {
      onPlanUpdated();
      setIsProcessing(false);
      try {
        confetti({ particleCount: 80, spread: 70 });
      } catch (e) {}
      
      alert(
        `🎉 Payment Submitted Successfully!\n\nPlan: ${selectedPlanForCheckout.name}\nAmount: $${finalAmount}.00\nTransaction Reference: ${txReference}\nAccount: ${OFFICIAL_BANK_DETAILS.accountName} (${OFFICIAL_BANK_DETAILS.accountNumber})\n\nYour request has been submitted to Master Admin (zhaeerabbas01@gmail.com). Once approved in the Admin Control Panel, your plan will be active and +${selectedPlanForCheckout.articles} article credits will be immediately added to your account.`
      );
      
      setSelectedPlanForCheckout(null);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in overflow-y-auto">
      <div className="w-full max-w-6xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-8">
        {selectedPlanForCheckout ? (
          /* Checkout View */
          <div className="grid grid-cols-1 md:grid-cols-12 min-h-[560px]">
            {/* Left Summary Pane */}
            <div className="md:col-span-5 bg-slate-900 text-white p-8 flex flex-col justify-between">
              <div className="space-y-6">
                <button
                  onClick={() => setSelectedPlanForCheckout(null)}
                  className="text-xs font-semibold text-slate-400 hover:text-white transition-colors flex items-center space-x-1"
                >
                  <span>← Back to all plans</span>
                </button>

                <div>
                  <span className="text-[11px] font-bold tracking-wider uppercase text-indigo-400">
                    Selected Subscription
                  </span>
                  <h3 className="text-2xl font-black tracking-tight">{selectedPlanForCheckout.name}</h3>
                  <p className="text-xs text-slate-400 mt-1">{selectedPlanForCheckout.description}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-3">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="text-slate-400">Billing frequency</span>
                    <span className="font-semibold capitalize text-slate-200">
                      {billingCycle === 'yearly' ? 'Yearly (Billed $'+selectedPlanForCheckout.yearlyTotal+'/yr)' : 'Monthly'}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="text-slate-400">Monthly article quota</span>
                    <span className="font-bold text-indigo-400">{selectedPlanForCheckout.articles} Articles / mo</span>
                  </div>
                  {couponApplied && (
                    <div className="flex justify-between items-baseline text-xs text-emerald-400 font-semibold">
                      <span>Coupon Discount (SAVE25)</span>
                      <span>-25% applied</span>
                    </div>
                  )}
                  <div className="pt-3 border-t border-slate-700 flex justify-between items-baseline">
                    <span className="font-bold text-sm">Total Due Today:</span>
                    <div className="text-right">
                      <span className="text-2xl font-black text-white">
                        ${couponApplied
                          ? (billingCycle === 'yearly' ? Math.round(selectedPlanForCheckout.yearlyTotal * 0.75) : Math.round(selectedPlanForCheckout.monthlyPrice * 0.75))
                          : (billingCycle === 'yearly' ? selectedPlanForCheckout.yearlyTotal : selectedPlanForCheckout.monthlyPrice)
                        }.00
                      </span>
                      <span className="text-[11px] text-slate-400 block">
                        {billingCycle === 'yearly' ? 'billed annually' : 'billed monthly'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Instant credit activation</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Cancel or switch anytime with 1 click</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>7-day risk-free money back guarantee</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800 flex items-center space-x-2 text-xs text-slate-400">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>256-Bit SSL Bank Grade Encryption</span>
              </div>
            </div>

            {/* Right Payment Form Pane */}
            <div className="md:col-span-7 p-8 bg-white flex flex-col justify-between">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-bold text-slate-900">Payment Details</h4>
                  <button
                    onClick={onClose}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Tabs for Bank Transfer vs Card vs PayPal */}
                <div className="flex rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setPaymentTab('bank')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                      paymentTab === 'bank' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    <Building className="w-3.5 h-3.5 text-indigo-600" />
                    <span>NayaPay / Direct Bank (Active)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentTab('card')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                      paymentTab === 'card' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                    <span>Card (Coming Soon)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentTab('paypal')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                      paymentTab === 'paypal' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <span className="text-slate-400 font-extrabold italic text-xs">PayPal (Coming Soon)</span>
                  </button>
                </div>

                {paymentTab === 'bank' ? (
                  <div className="space-y-3.5">
                    <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950 space-y-1">
                      <div className="font-bold flex items-center justify-between text-emerald-950">
                        <span className="flex items-center space-x-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Official NayaPay & Direct Bank Account</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-200/80 text-emerald-800 font-black text-[10px]">Active & Verified</span>
                      </div>
                      <p className="text-[11px] text-emerald-800">
                        Transfer the amount to the official account below via <strong>NayaPay</strong>, <strong>SadaPay</strong>, <strong>Raast ID</strong>, or any Banking app. Enter your Transaction Reference ID below for immediate Admin approval.
                      </p>
                    </div>

                    {/* Account Title */}
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Account Title / Beneficiary</span>
                        <span className="text-xs font-bold text-slate-900">{OFFICIAL_BANK_DETAILS.accountName}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(OFFICIAL_BANK_DETAILS.accountName, 'name')}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center space-x-1 shadow-2xs"
                      >
                        {copiedField === 'name' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                        <span>{copiedField === 'name' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    {/* Account Number */}
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">NayaPay / Mobile Account Number</span>
                        <span className="text-xs font-mono font-bold text-slate-900">{OFFICIAL_BANK_DETAILS.accountNumber}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(OFFICIAL_BANK_DETAILS.accountNumber, 'account')}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center space-x-1 shadow-2xs"
                      >
                        {copiedField === 'account' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                        <span>{copiedField === 'account' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    {/* IBAN */}
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Official IBAN (Raast / Interbank)</span>
                        <span className="text-xs font-mono font-bold text-indigo-700 tracking-wider break-all">{OFFICIAL_BANK_DETAILS.iban}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(OFFICIAL_BANK_DETAILS.iban, 'iban')}
                        className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center space-x-1 shadow-2xs flex-shrink-0 ml-2"
                      >
                        {copiedField === 'iban' ? <CheckCircle2 className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5 text-white" />}
                        <span>{copiedField === 'iban' ? 'Copied' : 'Copy IBAN'}</span>
                      </button>
                    </div>

                    {/* Transaction Reference / Proof Input */}
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-800">
                        Transaction Reference ID / Sender Mobile Number <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={bankTxRef}
                        onChange={(e) => setBankTxRef(e.target.value)}
                        placeholder="e.g. TRX-9823412 or 03078748942 / Usman"
                        required
                        className="w-full px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50/20 text-xs font-semibold focus:border-indigo-600 outline-none"
                      />
                      <p className="text-[10px] text-slate-500">
                        Admin will match this transaction ID in the Admin Panel to activate your plan and deposit credits.
                      </p>
                    </div>
                  </div>
                ) : paymentTab === 'card' ? (
                  <div className="p-8 rounded-2xl bg-amber-50/80 border border-amber-200 text-center space-y-3">
                    <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto font-bold">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <h5 className="font-bold text-slate-900 text-sm">Credit Card Gateway — Coming Soon</h5>
                    <p className="text-xs text-slate-600 max-w-sm mx-auto">
                      International Card processing is currently undergoing scheduled compliance maintenance. Please use <strong>NayaPay / Direct Bank Transfer</strong> for instant activation.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPaymentTab('bank')}
                      className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors inline-block"
                    >
                      Switch to NayaPay (Active)
                    </button>
                  </div>
                ) : (
                  <div className="p-8 rounded-2xl bg-amber-50/80 border border-amber-200 text-center space-y-3">
                    <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto font-bold">
                      <Lock className="w-5 h-5 text-amber-600" />
                    </div>
                    <h5 className="font-bold text-slate-900 text-sm">PayPal Checkout — Coming Soon</h5>
                    <p className="text-xs text-slate-600 max-w-sm mx-auto">
                      PayPal integration is currently under maintenance. Please select <strong>NayaPay / Direct Bank Transfer</strong> to submit your subscription for Admin approval.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPaymentTab('bank')}
                      className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors inline-block"
                    >
                      Switch to NayaPay (Active)
                    </button>
                  </div>
                )}

                {/* Coupon Code Accordion */}
                <div className="pt-2">
                  {!showCouponInput && !couponApplied ? (
                    <button
                      type="button"
                      onClick={() => setShowCouponInput(true)}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
                    >
                      <Tag className="w-3.5 h-3.5" />
                      <span>Have a coupon code?</span>
                    </button>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Enter coupon (e.g. SAVE25)"
                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold uppercase"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold"
                      >
                        Apply
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* Complete Purchase Button */}
              <div className="pt-6 space-y-3">
                {paymentTab === 'bank' ? (
                  <button
                    type="button"
                    onClick={handleCompleteCheckout}
                    disabled={isProcessing}
                    className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center space-x-2"
                  >
                    {isProcessing ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>
                          Submit NayaPay Payment for Approval ($
                          {couponApplied
                            ? (billingCycle === 'yearly' ? Math.round(selectedPlanForCheckout.yearlyTotal * 0.75) : Math.round(selectedPlanForCheckout.monthlyPrice * 0.75))
                            : (billingCycle === 'yearly' ? selectedPlanForCheckout.yearlyTotal : selectedPlanForCheckout.monthlyPrice)
                          }.00)
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPaymentTab('bank')}
                    className="w-full py-3.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-sm transition-all flex items-center justify-center space-x-2"
                  >
                    <span>This Method is Coming Soon — Click to Use NayaPay</span>
                  </button>
                )}
                <p className="text-[11px] text-center text-slate-500 leading-tight">
                  Admin will verify your NayaPay transfer and approve +{selectedPlanForCheckout.articles} articles in your account immediately.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Pricing Table View */
          <div>
            {/* Header Banner */}
            <div className="p-8 text-center space-y-3 bg-slate-50 border-b border-slate-200 relative">
              <button
                onClick={onClose}
                className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <TrendingDown className="w-3.5 h-3.5" />
                <span>Save up to 25% with Annual Billing</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                Supercharge Your SEO With 1-Click Publishing
              </h2>
              <p className="text-xs text-slate-500 max-w-xl mx-auto">
                High-capacity AI generation with full SERP scraping, E-E-A-T AdSense compliance, and Z-Image Pro graphics.
              </p>

              {/* Billing Cycle Toggle */}
              <div className="inline-flex items-center p-1 rounded-xl bg-slate-200 text-xs font-semibold mt-2">
                <button
                  onClick={() => setBillingCycle('yearly')}
                  className={`px-5 py-2 rounded-lg transition-all flex items-center space-x-1.5 ${
                    billingCycle === 'yearly'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  <span>Yearly</span>
                  <span className="text-[10px] px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded-full font-bold">
                    -25%
                  </span>
                </button>
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-5 py-2 rounded-lg transition-all ${
                    billingCycle === 'monthly'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Monthly
                </button>
              </div>
            </div>

            {/* 4 Pricing Cards Grid */}
            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {PLANS.map((plan) => {
                const isSelected = plan.popular;
                const price = billingCycle === 'yearly' ? plan.yearlyMonthlyEquivalent : plan.monthlyPrice;
                return (
                  <div
                    key={plan.id}
                    className={`p-5 rounded-2xl flex flex-col justify-between space-y-6 transition-all ${
                      isSelected
                        ? 'bg-indigo-50/70 border-2 border-indigo-600 relative shadow-md scale-[1.02]'
                        : 'bg-white border border-slate-200 shadow-xs hover:border-slate-300'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-indigo-600 text-white font-bold text-[10px] uppercase tracking-wider shadow-xs">
                        Most Popular
                      </div>
                    )}

                    <div className="space-y-4 pt-1">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">{plan.name}</h3>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{plan.description}</p>
                      </div>

                      <div className="flex items-baseline space-x-1">
                        <span className="text-3xl font-black text-slate-900">${price}</span>
                        <span className="text-xs text-slate-500">/ month</span>
                      </div>

                      {billingCycle === 'yearly' && (
                        <div className="text-[11px] font-semibold text-slate-500">
                          Billed annually (${plan.yearlyTotal}/yr)
                        </div>
                      )}

                      <div className="p-2.5 rounded-lg bg-white/90 border border-slate-200 text-xs font-semibold flex items-center justify-between">
                        <span className="text-slate-600">Quota:</span>
                        <span className="text-indigo-600 font-bold">{plan.articles} Articles/mo</span>
                      </div>

                      <ul className="space-y-2 text-xs text-slate-600">
                        {plan.features.map((f, fIdx) => (
                          <li key={fIdx} className="flex items-start space-x-2">
                            <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                            <span className="text-[11px] leading-tight">{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      onClick={() => setSelectedPlanForCheckout(plan)}
                      className={`w-full py-2.5 rounded-xl font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-1.5 ${
                        isSelected
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                          : 'bg-slate-900 hover:bg-slate-800 text-white'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Select {plan.name}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Footer Features Comparison */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
              <div className="text-slate-600">
                <strong>Every Plan Includes:</strong> 1-Click WordPress/Shopify export, 100% AdSense Policy Safe, Automatic Anti-AI humanizer, Z-Image Pro graphics, and SERP competitor research.
              </div>
              <button
                onClick={onClose}
                className="px-4 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-800 font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
