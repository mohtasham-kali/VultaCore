"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  RefreshCw,
  Shield,
  ArrowDownRight,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Check,
  Mail,
  Building,
  Phone,
  Users,
  Calendar,
  ShieldCheck,
  UserCheck,
  Clock,
  FileEdit,
  type LucideIcon,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/constants";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export interface SubscriptionInquiryItem {
  id: string;
  reference: string;
  userId?: string | null;
  resolvedUserId?: string | null;
  resolvedUsername?: string | null;
  resolvedCurrentPlan?: string | null;
  inquiryType?: string;
  currentPlan?: string | null;
  targetPlan?: string | null;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  requestedFeatures: string;
  numberOfUsers: string;
  expectedUsage?: string | null;
  customRequirements?: string | null;
  additionalMessage?: string | null;
  status: string;
  adminNotes?: string | null;
  createdAt: string;
}

interface AdminFeatureOption {
  id: string;
  key: string;
  name: string;
  category: string;
  enterprisePrice?: number;
}

interface AdminPlanOption {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

interface SubscriptionInquiriesPanelProps {
  onInquiryUpdated?: () => void;
}

const INQUIRY_TYPE_META: Record<
  string,
  { label: string; badgeClass: string; icon: LucideIcon }
> = {
  enterprise_custom: {
    label: "Custom Enterprise",
    badgeClass: "bg-blue-500/15 text-blue-300 border-blue-500/30",
    icon: Shield,
  },
  downgrade: {
    label: "Downgrade Plan",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    icon: ArrowDownRight,
  },
  plan_customization: {
    label: "Customize Plan",
    badgeClass: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    icon: Sliders,
  },
  other: {
    label: "Subscription Inquiry",
    badgeClass: "bg-slate-700/40 text-slate-300 border-white/10",
    icon: FileEdit,
  },
};

const STATUS_BADGE_MAP: Record<string, string> = {
  new: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  under_review: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  approved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  converted: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  rejected: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

const BASE_ENTERPRISE_PRICE = 99;

export function SubscriptionInquiriesPanel({
  onInquiryUpdated,
}: SubscriptionInquiriesPanelProps) {
  const { session } = useAuth();
  const token = session?.access_token;

  const [inquiries, setInquiries] = useState<SubscriptionInquiryItem[]>([]);
  const [features, setFeatures] = useState<AdminFeatureOption[]>([]);
  const [plans, setPlans] = useState<AdminPlanOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [planOverrides, setPlanOverrides] = useState<Record<string, string>>({});
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [banner, setBanner] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  // Notes editor modal
  const [editingNotesInquiry, setEditingNotesInquiry] =
    useState<SubscriptionInquiryItem | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [statusDraft, setStatusDraft] = useState("under_review");

  // Enterprise Customization modal
  const [customizingInquiry, setCustomizingInquiry] =
    useState<SubscriptionInquiryItem | null>(null);
  const [useAutoCalculatedPrice, setUseAutoCalculatedPrice] = useState(true);
  const [enterpriseForm, setEnterpriseForm] = useState({
    approvedFeatures: [] as string[],
    allowedModels: [
      "claude-3-5-sonnet-20241022",
      "claude-3-opus",
      "llama-3.3-70b-versatile",
      "gemini-1.5-pro",
      "llama-3.1-8b-instant",
    ],
    customPrice: 99,
    billingInterval: "month",
    startDate: "",
    expirationDate: "",
    status: "active",
    adminNotes: "",
  });

  const notify = (text: string, type: "success" | "error" = "success") => {
    setBanner({ text, type });
    setTimeout(() => setBanner(null), 5000);
  };

  const fetchData = useCallback(async () => {
    if (!token) return;
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [inqRes, featRes, planRes] = await Promise.all([
        fetch(`${API_BASE_URL}/enterprise/inquiries`, { headers })
          .then((r) => (r.ok ? r.json() : []))
          .catch(() => []),
        fetch(`${API_BASE_URL}/features`, { headers })
          .then((r) => (r.ok ? r.json() : []))
          .catch(() => []),
        fetch(`${API_BASE_URL}/plans`, { headers })
          .then((r) => (r.ok ? r.json() : []))
          .catch(() => []),
      ]);

      if (Array.isArray(inqRes)) setInquiries(inqRes);
      if (Array.isArray(featRes)) setFeatures(featRes);
      if (Array.isArray(planRes)) setPlans(planRes);
    } catch (err: unknown) {
      console.error("Failed loading subscription inquiries:", err);
      notify("Failed to load subscription inquiries", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    const headers = { Authorization: `Bearer ${token}` };
    Promise.all([
      fetch(`${API_BASE_URL}/enterprise/inquiries`, { headers })
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
      fetch(`${API_BASE_URL}/features`, { headers })
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
      fetch(`${API_BASE_URL}/plans`, { headers })
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
    ])
      .then(([inqRes, featRes, planRes]) => {
        if (!active) return;
        if (Array.isArray(inqRes)) setInquiries(inqRes);
        if (Array.isArray(featRes)) setFeatures(featRes);
        if (Array.isArray(planRes)) setPlans(planRes);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const featureNameMap = useMemo(() => {
    const map = new Map<string, string>();
    features.forEach((f) => map.set(f.key, f.name));
    return map;
  }, [features]);

  const calculatedPrice = useMemo(() => {
    let sum = BASE_ENTERPRISE_PRICE;
    for (const key of enterpriseForm.approvedFeatures) {
      const feat = features.find((f) => f.key === key);
      const addonPrice =
        feat?.enterprisePrice !== undefined && feat?.enterprisePrice !== null
          ? Number(feat.enterprisePrice)
          : 5.0;
      sum += addonPrice;
    }
    return Number(sum.toFixed(2));
  }, [enterpriseForm.approvedFeatures, features]);

  const effectiveCustomPrice = useAutoCalculatedPrice
    ? calculatedPrice
    : enterpriseForm.customPrice;

  const counts = useMemo(() => {
    return {
      total: inquiries.length,
      pending: inquiries.filter(
        (i) => i.status === "new" || i.status === "under_review",
      ).length,
      enterprise: inquiries.filter(
        (i) => !i.inquiryType || i.inquiryType === "enterprise_custom",
      ).length,
      downgrade: inquiries.filter((i) => i.inquiryType === "downgrade").length,
      customization: inquiries.filter(
        (i) => i.inquiryType === "plan_customization",
      ).length,
    };
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return inquiries.filter((inq) => {
      const inqType = inq.inquiryType || "enterprise_custom";
      const matchesType =
        typeFilter === "ALL" || inqType.toLowerCase() === typeFilter.toLowerCase();
      const matchesStatus =
        statusFilter === "ALL" ||
        inq.status.toLowerCase() === statusFilter.toLowerCase();
      const matchesSearch =
        !q ||
        inq.reference?.toLowerCase().includes(q) ||
        inq.fullName?.toLowerCase().includes(q) ||
        inq.companyName?.toLowerCase().includes(q) ||
        inq.email?.toLowerCase().includes(q) ||
        inq.currentPlan?.toLowerCase().includes(q) ||
        inq.targetPlan?.toLowerCase().includes(q) ||
        inq.customRequirements?.toLowerCase().includes(q);
      return matchesType && matchesStatus && matchesSearch;
    });
  }, [inquiries, typeFilter, statusFilter, searchQuery]);

  const parseRequestedFeatures = (raw: string): string[] => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const handleQuickStatusUpdate = async (
    inq: SubscriptionInquiryItem,
    status: string,
    notes?: string,
  ) => {
    if (!token) return;
    try {
      setProcessingId(inq.id);
      const res = await fetch(`${API_BASE_URL}/enterprise/inquiries/${inq.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, notes }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to update inquiry status");
      }

      notify(`Inquiry ${inq.reference} marked as ${status.replace("_", " ")}`);
      await fetchData();
      onInquiryUpdated?.();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Error updating inquiry", "error");
    } finally {
      setProcessingId(null);
    }
  };

  const handleApplyPlanFromInquiry = async (inq: SubscriptionInquiryItem) => {
    if (!token) return;
    const targetPlan =
      planOverrides[inq.id] || inq.targetPlan || "Free";

    try {
      setProcessingId(inq.id);
      const res = await fetch(
        `${API_BASE_URL}/enterprise/inquiries/${inq.id}/resolve`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            action: "assign_plan",
            targetPlan,
            status: "converted",
          }),
        },
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to apply plan change");
      }

      notify(
        `Applied ${targetPlan} plan for ${inq.email} and closed ${inq.reference}`,
      );
      await fetchData();
      onInquiryUpdated?.();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Failed applying plan change", "error");
    } finally {
      setProcessingId(null);
    }
  };

  const handleOpenCustomizeEnterprise = (inq: SubscriptionInquiryItem) => {
    const reqFeatures = parseRequestedFeatures(inq.requestedFeatures);
    const defaultFeatures =
      reqFeatures.length > 0
        ? reqFeatures
        : ["sla_guarantees", "dedicated_ai_instance", "phone_support_24_7"];

    setCustomizingInquiry(inq);
    setUseAutoCalculatedPrice(true);
    setEnterpriseForm({
      approvedFeatures: defaultFeatures,
      allowedModels: [
        "claude-3-5-sonnet-20241022",
        "claude-3-opus",
        "llama-3.3-70b-versatile",
        "gemini-1.5-pro",
        "llama-3.1-8b-instant",
      ],
      customPrice: BASE_ENTERPRISE_PRICE,
      billingInterval: "month",
      startDate: new Date().toISOString().split("T")[0],
      expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      status: "active",
      adminNotes: inq.adminNotes || `Converted from inquiry ${inq.reference}`,
    });
  };

  const handleSaveEnterpriseCustomization = async (overrideStatus?: string) => {
    if (!token || !customizingInquiry) return;
    const effectiveStatus = overrideStatus || enterpriseForm.status;

    try {
      setProcessingId(customizingInquiry.id);
      const res = await fetch(
        `${API_BASE_URL}/enterprise/inquiries/${customizingInquiry.id}/resolve`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            action: "customize_enterprise",
            adminNotes: enterpriseForm.adminNotes,
            enterpriseConfig: {
              ...enterpriseForm,
              customPrice: effectiveCustomPrice,
              status: effectiveStatus,
            },
          }),
        },
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to apply Enterprise customization");
      }

      notify(
        `Custom Enterprise agreement (${effectiveStatus}) applied for ${customizingInquiry.email}`,
      );
      setCustomizingInquiry(null);
      await fetchData();
      onInquiryUpdated?.();
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Error saving Enterprise customization", "error");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {banner && (
        <div
          className={cn(
            "p-4 rounded-2xl border flex items-center gap-3 text-sm font-semibold animate-in fade-in duration-200",
            banner.type === "success"
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
              : "bg-red-500/15 border-red-500/40 text-red-300",
          )}
        >
          {banner.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900 border border-white/5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total Inquiries
          </div>
          <div className="text-3xl font-extrabold text-white mt-1">
            {counts.total}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            All subscription requests
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-purple-500/20">
          <div className="text-xs font-semibold text-purple-300 uppercase tracking-wider">
            Pending Review
          </div>
          <div className="text-3xl font-extrabold text-white mt-1">
            {counts.pending}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            New or under review
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-blue-500/20">
          <div className="text-xs font-semibold text-blue-300 uppercase tracking-wider">
            Custom / Enterprise
          </div>
          <div className="text-3xl font-extrabold text-white mt-1">
            {counts.enterprise + counts.customization}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Enterprise &amp; custom plan tweaks
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-amber-500/20">
          <div className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
            Downgrade Requests
          </div>
          <div className="text-3xl font-extrabold text-white mt-1">
            {counts.downgrade}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Tier reduction inquiries
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-slate-900/70 p-4 rounded-2xl border border-white/5">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "ALL", label: `All (${counts.total})` },
            { id: "enterprise_custom", label: `Enterprise Custom (${counts.enterprise})` },
            { id: "downgrade", label: `Downgrades (${counts.downgrade})` },
            { id: "plan_customization", label: `Custom Plans (${counts.customization})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTypeFilter(item.id)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-semibold transition-all",
                typeFilter === item.id
                  ? "bg-purple-500 text-white shadow-md shadow-purple-500/20"
                  : "bg-slate-950 text-slate-400 hover:text-white border border-white/5",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ref, email, name, plan..."
              className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white focus:border-purple-500 outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:border-purple-500 outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="new">New</option>
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="converted">Converted / Applied</option>
            <option value="rejected">Rejected</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              fetchData();
            }}
            disabled={refreshing}
            className="p-2 bg-slate-950 hover:bg-slate-800 border border-white/10 rounded-xl text-slate-400 hover:text-white transition-colors"
            title="Refresh Inquiries"
          >
            <RefreshCw className={cn("w-4 h-4", refreshing && "animate-spin text-purple-400")} />
          </button>
        </div>
      </div>

      {/* Inquiries List */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-500 text-sm gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
          <span>Loading subscription inquiries...</span>
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900/50 border border-white/5 text-center space-y-2">
          <Shield className="w-10 h-10 text-slate-700 mx-auto" />
          <div className="text-sm font-semibold text-slate-400">
            No matching subscription inquiries found.
          </div>
          <p className="text-xs text-slate-500">
            Incoming Enterprise Custom, Plan Downgrade, and Plan Customization inquiries from users appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInquiries.map((inq) => {
            const inqType = inq.inquiryType || "enterprise_custom";
            const typeMeta = INQUIRY_TYPE_META[inqType] || INQUIRY_TYPE_META.other;
            const TypeIcon = typeMeta.icon;
            const reqFeatures = parseRequestedFeatures(inq.requestedFeatures);
            const hasAccount = Boolean(inq.resolvedUserId);
            const effectiveTargetPlan =
              planOverrides[inq.id] ||
              inq.targetPlan ||
              (inqType === "downgrade" ? "Free" : "Standard");
            const isBusy = processingId === inq.id;

            return (
              <div
                key={inq.id}
                className="p-6 rounded-2xl bg-slate-900 border border-white/10 hover:border-purple-500/30 transition-all shadow-xl space-y-4"
              >
                {/* Header Row */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-950 border border-white/10 text-purple-300">
                      {inq.reference}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border",
                        typeMeta.badgeClass,
                      )}
                    >
                      <TypeIcon className="w-3.5 h-3.5" />
                      {typeMeta.label}
                    </span>
                    <span
                      className={cn(
                        "px-2.5 py-1 rounded-full text-[11px] font-bold uppercase border",
                        STATUS_BADGE_MAP[inq.status] ||
                          "bg-slate-800 text-slate-300 border-white/10",
                      )}
                    >
                      {inq.status.replace("_", " ")}
                    </span>
                    {(inq.currentPlan || inq.targetPlan) && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-white/10 text-[11px] font-semibold text-slate-300">
                        {inq.currentPlan || inq.resolvedCurrentPlan || "Current"} →{" "}
                        <span className="text-white font-bold">
                          {inq.targetPlan || "Custom"}
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {inq.createdAt
                        ? new Date(inq.createdAt).toLocaleString()
                        : "Recent"}
                    </span>
                  </div>
                </div>

                {/* Submitter Identity + Account Match */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1.5">
                    <div className="text-base font-bold text-white flex flex-wrap items-center gap-2">
                      <span>{inq.fullName}</span>
                      {inq.companyName && (
                        <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                          <Building className="w-3.5 h-3.5 text-slate-500" />
                          {inq.companyName}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <a
                        href={`mailto:${inq.email}`}
                        className="flex items-center gap-1 hover:text-purple-300 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        {inq.email}
                      </a>
                      {inq.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" />
                          {inq.phone}
                        </span>
                      )}
                      {inq.numberOfUsers && (
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {inq.numberOfUsers} seats
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start md:justify-end">
                    {hasAccount ? (
                      <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300 flex items-center gap-2">
                        <UserCheck className="w-4 h-4 shrink-0" />
                        <div>
                          <div className="font-semibold">
                            Registered: {inq.resolvedUsername || inq.email}
                          </div>
                          <div className="text-[11px] text-emerald-400/80">
                            Active Tier: {inq.resolvedCurrentPlan || inq.currentPlan || "Free"}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-400 flex items-center gap-2">
                        <Clock className="w-4 h-4 shrink-0 text-slate-500" />
                        <span>No registered user matching this email yet</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Details / Requested Features / Requirements */}
                {(reqFeatures.length > 0 ||
                  inq.expectedUsage ||
                  inq.customRequirements ||
                  inq.additionalMessage ||
                  inq.adminNotes) && (
                  <div className="space-y-2.5 p-4 rounded-xl bg-slate-950/70 border border-white/5 text-xs">
                    {reqFeatures.length > 0 && (
                      <div>
                        <div className="text-slate-400 font-semibold mb-1.5">
                          Requested Features:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {reqFeatures.map((key) => (
                            <span
                              key={key}
                              className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10 text-slate-200 font-medium"
                            >
                              {featureNameMap.get(key) || key}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {inq.expectedUsage && (
                      <div className="text-slate-300">
                        <span className="text-slate-500 font-semibold">
                          Preference / Expected Usage:{" "}
                        </span>
                        {inq.expectedUsage}
                      </div>
                    )}

                    {inq.customRequirements && (
                      <div className="text-slate-300">
                        <span className="text-slate-500 font-semibold">
                          Requirements / Reason:{" "}
                        </span>
                        {inq.customRequirements}
                      </div>
                    )}

                    {inq.additionalMessage && (
                      <div className="text-slate-300">
                        <span className="text-slate-500 font-semibold">
                          Message:{" "}
                        </span>
                        {inq.additionalMessage}
                      </div>
                    )}

                    {inq.adminNotes && (
                      <div className="pt-1 border-t border-white/5 text-purple-300">
                        <span className="text-slate-500 font-semibold">
                          Admin Notes:{" "}
                        </span>
                        {inq.adminNotes}
                      </div>
                    )}
                  </div>
                )}

                {/* Actions Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleQuickStatusUpdate(inq, "under_review")}
                      className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-white/10 text-slate-300 text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      Mark Reviewing
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleQuickStatusUpdate(inq, "rejected")}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNotesInquiry(inq);
                        setNotesDraft(inq.adminNotes || "");
                        setStatusDraft(inq.status || "under_review");
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition-colors"
                    >
                      Notes / Status
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {hasAccount && (
                      <>
                        {/* Direct Plan Assign / Downgrade Action */}
                        <div className="flex items-center gap-1.5">
                          <select
                            value={effectiveTargetPlan}
                            onChange={(e) =>
                              setPlanOverrides((prev) => ({
                                ...prev,
                                [inq.id]: e.target.value,
                              }))
                            }
                            className="bg-slate-950 border border-white/10 rounded-lg py-1.5 px-2.5 text-xs text-white outline-none"
                          >
                            {(plans.length > 0
                              ? plans.filter((p) => p.isActive).map((p) => p.name)
                              : ["Free", "Standard", "Premium", "Enterprise"]
                            ).map((pName) => (
                              <option key={pName} value={pName}>
                                {pName}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleApplyPlanFromInquiry(inq)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition-colors disabled:opacity-50"
                          >
                            {inqType === "downgrade"
                              ? `Apply Downgrade → ${effectiveTargetPlan}`
                              : `Assign ${effectiveTargetPlan}`}
                          </button>
                        </div>

                        {/* Customize Enterprise Modal */}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleOpenCustomizeEnterprise(inq)}
                          className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xs font-semibold shadow-md shadow-purple-500/20 hover:brightness-110 transition-all disabled:opacity-50"
                        >
                          Customize Enterprise Plan
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Admin Notes & Status Modal */}
      {editingNotesInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-2xl space-y-4">
            <button
              onClick={() => setEditingNotesInquiry(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-white">
              Update Inquiry {editingNotesInquiry.reference}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Status
                </label>
                <select
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none"
                >
                  <option value="new">New</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="converted">Converted / Applied</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Admin Notes
                </label>
                <textarea
                  rows={4}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Add review notes, billing instructions, or SLA details..."
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingNotesInquiry(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = editingNotesInquiry;
                  setEditingNotesInquiry(null);
                  await handleQuickStatusUpdate(target, statusDraft, notesDraft);
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xs font-semibold"
              >
                Save Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customize Enterprise Agreement Modal */}
      {customizingInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl bg-slate-900 border border-blue-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5">
            <button
              onClick={() => setCustomizingInquiry(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-wider">
                Customer-Specific Enterprise Agreement
              </span>
              <h2 className="text-2xl font-extrabold text-white mt-1">
                Customize Plan for {customizingInquiry.fullName}
              </h2>
              <p className="text-xs text-slate-400">
                {customizingInquiry.email} • Inquiry {customizingInquiry.reference}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/90 border border-blue-500/30 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-400 font-semibold">
                  Base $99/mo + {enterpriseForm.approvedFeatures.length} selected features
                </div>
                <div className="text-2xl font-extrabold text-white">
                  ${effectiveCustomPrice}
                  <span className="text-xs text-slate-400 font-normal ml-1">
                    /{enterpriseForm.billingInterval}
                  </span>
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useAutoCalculatedPrice}
                  onChange={(e) => setUseAutoCalculatedPrice(e.target.checked)}
                />
                <span>Auto-calculate from features</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Agreed Monthly Price ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={effectiveCustomPrice}
                  onChange={(e) => {
                    setUseAutoCalculatedPrice(false);
                    setEnterpriseForm({
                      ...enterpriseForm,
                      customPrice: Number(e.target.value),
                    });
                  }}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Billing Interval
                </label>
                <select
                  value={enterpriseForm.billingInterval}
                  onChange={(e) =>
                    setEnterpriseForm({
                      ...enterpriseForm,
                      billingInterval: e.target.value,
                    })
                  }
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none"
                >
                  <option value="month">Monthly</option>
                  <option value="year">Annual</option>
                  <option value="custom">Custom Contract</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={enterpriseForm.startDate}
                  onChange={(e) =>
                    setEnterpriseForm({
                      ...enterpriseForm,
                      startDate: e.target.value,
                    })
                  }
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Expiration Date
                </label>
                <input
                  type="date"
                  value={enterpriseForm.expirationDate}
                  onChange={(e) =>
                    setEnterpriseForm({
                      ...enterpriseForm,
                      expirationDate: e.target.value,
                    })
                  }
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-sm text-white mb-2">
                Approved Features (Isolated Customer Entitlements)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-2 text-xs">
                {features.map((feat) => {
                  const isChecked = enterpriseForm.approvedFeatures.includes(
                    feat.key,
                  );
                  const addon =
                    feat.enterprisePrice !== undefined &&
                    feat.enterprisePrice !== null
                      ? Number(feat.enterprisePrice)
                      : 5.0;
                  return (
                    <button
                      type="button"
                      key={feat.key}
                      onClick={() => {
                        const updated = isChecked
                          ? enterpriseForm.approvedFeatures.filter(
                              (k) => k !== feat.key,
                            )
                          : [...enterpriseForm.approvedFeatures, feat.key];
                        setEnterpriseForm({
                          ...enterpriseForm,
                          approvedFeatures: updated,
                        });
                      }}
                      className={cn(
                        "flex items-center justify-between p-2 rounded-xl border text-left transition-colors",
                        isChecked
                          ? "bg-blue-500/10 border-blue-500/40 text-white font-medium"
                          : "bg-slate-950 border-white/5 text-slate-400",
                      )}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span
                          className={cn(
                            "w-4 h-4 rounded border flex items-center justify-center shrink-0",
                            isChecked
                              ? "bg-blue-500 border-blue-500 text-white"
                              : "border-white/20 bg-slate-900",
                          )}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span className="truncate">{feat.name}</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 ml-2">
                        +${addon.toFixed(2)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-slate-300 mb-1">
                Contract / Provisioning Notes
              </label>
              <textarea
                rows={2}
                value={enterpriseForm.adminNotes}
                onChange={(e) =>
                  setEnterpriseForm({
                    ...enterpriseForm,
                    adminNotes: e.target.value,
                  })
                }
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs">
              <button
                type="button"
                disabled={processingId === customizingInquiry.id}
                onClick={() => handleSaveEnterpriseCustomization("draft")}
                className="px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold"
              >
                Save as Draft
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCustomizingInquiry(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={processingId === customizingInquiry.id}
                  onClick={() => handleSaveEnterpriseCustomization("active")}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Activate Custom Enterprise Plan</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
