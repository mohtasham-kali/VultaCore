"use client";

import { Inbox } from "lucide-react";
import { SubscriptionInquiriesPanel } from "@/components/admin/SubscriptionInquiriesPanel";

export default function AdminSubscriptionInquiriesPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Inbox className="w-3.5 h-3.5" /> Subscription Inquiries
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Subscription Inquiries
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Review and fulfill incoming Custom Enterprise plan requests, plan downgrade requests, and custom plan modifications.
          </p>
        </div>
      </div>

      <SubscriptionInquiriesPanel />
    </div>
  );
}
