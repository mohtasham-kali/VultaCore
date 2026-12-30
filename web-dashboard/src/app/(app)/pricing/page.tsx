import { PricingClient } from "@/components/pricing/PricingClient";

export const metadata = {
  title: "Pricing Plans — VultaCore",
  description:
    "Transparent, predictable pricing for developers and security professionals. Free, Standard, Premium, and Enterprise tiers.",
  alternates: { canonical: "https://vultacore.techprogression.com/pricing" },
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-purple-500 selection:text-white">
      {/* Background Gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-700/15 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-700/15 rounded-full blur-[100px]" />
      </div>

      <PricingClient />
    </div>
  );
}
