"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ShieldCheck, Zap, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { PricingTiers, type Tier } from "@/constants/pricing-tier";
import { API_BASE_URL } from "@/lib/constants";
import { EnterpriseContactModal, type SubscriptionInquiryMode } from "@/components/subscription/EnterpriseContactModal";

const PLAN_RANKS: Record<string, number> = {
  free: 0,
  standard: 1,
  premium: 2,
  enterprise: 3,
};

function formatPrice(amount: number, currency = "USD") {
  if (amount <= 0) return "$0";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${amount}`;
  }
}

export function PricingClient() {
  const { user, session } = useAuth();
  const [tiers, setTiers] = useState<Tier[]>(PricingTiers);
  const [currentPlan, setCurrentPlan] = useState<string>("Free");
  const [actionLoadingTier, setActionLoadingTier] = useState<string | null>(null);
  const [frequency, setFrequency] = useState<"month" | "year">("month");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);
  const [inquiryMode, setInquiryMode] = useState<SubscriptionInquiryMode>("enterprise_custom");
  const [inquiryTargetPlan, setInquiryTargetPlan] = useState<string>("");

  // Load published plans dynamically from backend
  useEffect(() => {
    fetch(`${API_BASE_URL}/plans/published`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch plans");
        return res.json();
      })
      .then((data: any[]) => {
        if (!Array.isArray(data) || data.length === 0) return;
        const mapped: Tier[] = data.map((p) => {
          let featureList: string[] = [];
          if (Array.isArray(p.planFeatures)) {
            featureList = p.planFeatures
              .filter((pf: any) => pf.isEnabled && pf.feature)
              .map((pf: any) =>
                pf.limitValue ? `${pf.feature.name} (${pf.limitValue}/day)` : pf.feature.name,
              );
          } else if (Array.isArray(p.features)) {
            featureList = p.features;
          }

          const lower = String(p.name || "").toLowerCase();
          let gradient = "from-slate-700 to-slate-800";
          if (lower.includes("standard")) gradient = "from-purple-500 to-blue-500";
          if (lower.includes("premium")) gradient = "from-amber-500 to-rose-500";
          if (lower.includes("enterprise")) gradient = "from-emerald-500 to-teal-500";

          const monthlyPrice = Number(p.monthlyPrice ?? p.price ?? 0);
          return {
            name: p.name,
            description: p.description || "",
            features: featureList,
            monthlyPrice,
            yearlyPrice: Number(p.yearlyPrice ?? monthlyPrice * 12),
            currency: p.currency || "USD",
            isCustomPricing: Boolean(p.isCustomPricing),
            highlight: Boolean(p.isRecommended),
            badge: p.badge || (p.isRecommended ? "Most Popular" : undefined),
            gradient,
          };
        });
        setTiers(mapped);
      })
      .catch(() => {
        // Fallback to static PricingTiers
      });
  }, []);

  // Sync current plan from backend
  useEffect(() => {
    if (!user?.id) {
      setCurrentPlan("Free");
      return;
    }

    const headers: Record<string, string> = {};
    if (session?.access_token) {
      headers["Authorization"] = `Bearer ${session.access_token}`;
    }

    fetch(`${API_BASE_URL}/users/${user.id}`, { headers })
      .then((r) => r.json())
      .then((u) => {
        if (u?.rank) setCurrentPlan(u.rank);
      })
      .catch(() => {});
  }, [user, session]);

  const handleSubscribe = async (tier: Tier) => {
    setErrorMessage(null);
    const planKey = tier.name.toLowerCase();
    const currentKey = currentPlan.toLowerCase();
    const planRank = PLAN_RANKS[planKey] ?? 0;
    const currentRank = PLAN_RANKS[currentKey] ?? 0;

    if (user?.id && planKey === currentKey) return;

    if (tier.isCustomPricing || planKey === "enterprise") {
      setInquiryMode("enterprise_custom");
      setInquiryTargetPlan(tier.name);
      setIsInquiryModalOpen(true);
      return;
    }

    if (planKey === "free" && !user) {
      window.location.href = "/auth";
      return;
    }

    if (!user?.id || !user?.email) {
      window.location.href = "/auth";
      return;
    }

    // Downgrades submit a structured subscription inquiry for admin processing
    if (planRank < currentRank) {
      setInquiryMode("downgrade");
      setInquiryTargetPlan(tier.name);
      setIsInquiryModalOpen(true);
      return;
    }

    try {
      setActionLoadingTier(tier.name);
      const res = await fetch(`${API_BASE_URL}/billing/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planName: tier.name,
          userId: user.id,
          userEmail: user.email,
          billingCycle: frequency,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || err.error || "Failed to create Safepay checkout session.");
      }

      const data = await res.json();
      if (!data?.checkoutUrl) {
        throw new Error("Safepay did not return a checkout URL.");
      }

      window.location.href = data.checkoutUrl;
    } catch (err: any) {
      console.error("Safepay checkout error:", err);
      setErrorMessage(err?.message || "Failed to initiate Safepay checkout.");
      setActionLoadingTier(null);
    }
  };

  return (
    <div className="relative z-10 container mx-auto px-6 py-16 max-w-7xl">
      <EnterpriseContactModal
        isOpen={isInquiryModalOpen}
        onClose={() => setIsInquiryModalOpen(false)}
        userEmail={user?.email || ""}
        userId={user?.id || ""}
        userName={
          user?.user_metadata?.full_name ||
          user?.user_metadata?.username ||
          user?.email?.split("@")[0] ||
          ""
        }
        defaultInquiryType={inquiryMode}
        currentPlan={currentPlan}
        targetPlan={inquiryTargetPlan}
        availablePlans={tiers.map((t) => t.name)}
      />
      {/* Top Navigation & Header */}
      <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
        <Link href="/" className="text-sm text-purple-400 hover:text-purple-300 transition-colors">
          ← Back to VultaCore
        </Link>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
          Predictable Pricing for{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
            High-Performance
          </span>{" "}
          Teams
        </h1>
        <p className="text-slate-400 text-lg">
          Choose the plan that fits your development and security workflows. All paid plans are billed
          securely via <strong className="text-white">Safepay</strong> with a 14-day refund guarantee.
        </p>

        {/* Billing Frequency Toggle */}
        <div className="pt-4 flex justify-center items-center">
          <div className="inline-flex p-1 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setFrequency("month")}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                frequency === "month"
                  ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setFrequency("year")}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                frequency === "year"
                  ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <span>Annual Billing</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                SAVE 20%
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="max-w-2xl mx-auto mb-8 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-center">
          <p className="text-red-400 font-semibold text-sm">⚠️ {errorMessage}</p>
        </div>
      )}

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {tiers.map((tier) => {
          const planKey = tier.name.toLowerCase();
          const currentKey = currentPlan.toLowerCase();
          const planRank = PLAN_RANKS[planKey] ?? 0;
          const currentRank = PLAN_RANKS[currentKey] ?? 0;

          const isCurrentPlan = Boolean(user?.id && planKey === currentKey);
          const isDowngrade = Boolean(user?.id && !isCurrentPlan && planRank < currentRank);
          const isUpgrade = Boolean(
            user?.id && !isCurrentPlan && planRank > currentRank && !tier.isCustomPricing && planKey !== "enterprise",
          );
          const isActionLoading = actionLoadingTier === tier.name;

          let buttonText = `Subscribe to ${tier.name}`;
          if (isCurrentPlan) {
            buttonText = "Current Plan";
          } else if (tier.isCustomPricing || planKey === "enterprise") {
            buttonText = "Custom";
          } else if (isDowngrade) {
            buttonText = `Downgrade to ${tier.name}`;
          } else if (isUpgrade) {
            buttonText = `Upgrade to ${tier.name}`;
          } else if (planKey === "free") {
            buttonText = user?.id ? "Current Plan" : "Get Started Free";
          }

          const displayAmount = frequency === "year" ? tier.yearlyPrice : tier.monthlyPrice;

          return (
            <div
              key={tier.name}
              className={`relative flex flex-col p-8 rounded-2xl bg-white/5 border ${
                isCurrentPlan
                  ? "border-indigo-500/50 shadow-[0_0_30px_rgba(99,102,241,0.2)]"
                  : tier.highlight
                    ? "border-purple-500/60 shadow-2xl shadow-purple-500/10"
                    : "border-white/10"
              } transition-all duration-300 hover:-translate-y-1`}
            >
              {tier.badge && !isCurrentPlan && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xs font-bold rounded-full uppercase tracking-wider">
                  {tier.badge}
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                  {tier.name}
                  {isCurrentPlan && (
                    <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Zap className="w-3 h-3" /> Active
                    </span>
                  )}
                </h3>
                <p className="text-slate-400 text-sm min-h-[40px]">{tier.description}</p>
              </div>

              {/* Price Display */}
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  {tier.isCustomPricing || planKey === "enterprise" ? (
                    <span className="text-4xl font-extrabold text-white tracking-tight">Custom</span>
                  ) : (
                    <span className="text-4xl font-extrabold text-white tracking-tight">
                      {formatPrice(displayAmount, tier.currency)}
                    </span>
                  )}
                  {!tier.isCustomPricing && planKey !== "enterprise" && planKey !== "free" && (
                    <span className="text-slate-400 text-sm ml-1.5">
                      / {frequency === "month" ? "month" : "year"}
                    </span>
                  )}
                </div>
              </div>

              {/* Features List */}
              <div className="flex-1 space-y-3 mb-8">
                {tier.features.map((feature, fi) => (
                  <div key={fi} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              {/* Action CTA Button */}
              <button
                type="button"
                onClick={() => handleSubscribe(tier)}
                disabled={isCurrentPlan || isActionLoading}
                className={`w-full py-3.5 px-4 rounded-xl font-semibold text-center text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
                  isCurrentPlan
                    ? "bg-white/5 text-slate-400 cursor-not-allowed border border-white/5"
                    : isDowngrade
                      ? "bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-white/10 hover:border-white/20 active:scale-[0.98]"
                      : tier.highlight
                        ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:brightness-110 shadow-lg shadow-purple-500/25 active:scale-[0.98]"
                        : "bg-white/10 text-white hover:bg-white/20 border border-white/10 active:scale-[0.98]"
                } ${isCurrentPlan || isActionLoading ? "cursor-not-allowed" : ""}`}
              >
                {isActionLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                    <span>Redirecting to Safepay...</span>
                  </>
                ) : isCurrentPlan ? (
                  <span>Current Plan</span>
                ) : tier.isCustomPricing || planKey === "enterprise" ? (
                  <span>Custom</span>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-purple-300" />
                    <span>{buttonText}</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Security & Payment Gateway Note */}
      <div className="p-8 rounded-2xl bg-white/5 border border-white/10 text-center max-w-3xl mx-auto space-y-4">
        <div className="flex justify-center items-center gap-2 text-purple-400">
          <ShieldCheck className="w-6 h-6" />
          <span className="font-semibold text-white">Secured by Safepay Checkout</span>
        </div>
        <p className="text-slate-400 text-sm leading-relaxed">
          All payments are processed securely by <strong className="text-white">Safepay</strong>.
          We support Visa/Mastercard, Raast, mobile wallets, and bank transfers with full TLS encryption
          and webhook-verified entitlement provisioning.
        </p>
        <div className="flex justify-center gap-6 text-xs text-slate-500">
          <Link href="/terms" className="hover:text-purple-400 underline">
            Terms of Service
          </Link>
          <Link href="/privacy" className="hover:text-purple-400 underline">
            Privacy Policy
          </Link>
          <Link href="/refund" className="hover:text-purple-400 underline">
            Refund Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
