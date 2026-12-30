import Link from "next/link";
import { Mail, ShieldCheck, Cpu, Layers, Globe } from "lucide-react";

const BASE_URL = "https://vultacore.techprogression.com";

export const metadata = {
  title: "About VultaCore — TechProgression",
  description:
    "Learn about VultaCore and TechProgression: a unified developer and cybersecurity intelligence platform with AI bots, forums, analytics, and enterprise controls.",
  alternates: {
    canonical: `${BASE_URL}/about`,
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-purple-500 selection:text-white">
      <div className="container mx-auto px-6 py-16 max-w-4xl space-y-12">
        <div>
          <Link
            href="/"
            className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
          >
            ← Back to VultaCore
          </Link>
          <h1 className="text-4xl font-extrabold mt-4 mb-3 tracking-tight text-white">
            About VultaCore
          </h1>
          <p className="text-slate-400 text-base leading-relaxed">
            Built by <strong className="text-white">TechProgression</strong>,
            VultaCore unifies software engineering collaboration, real-time usage
            analytics, and cybersecurity AI intelligence in a single web and
            desktop workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white">AI Orchestration</h2>
            <p className="text-sm text-slate-400">
              Tiered access to Gemini Pro, Claude 3, and Llama 3 models with
              server-enforced quotas and customer-isolated enterprise configs.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white">Security &amp; Trust</h2>
            <p className="text-sm text-slate-400">
              Private Security Hub, vulnerability intelligence feeds, WAF and
              sliding-window rate limiting, and webhook-verified billing via
              Safepay.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-white">Cross-Platform</h2>
            <p className="text-sm text-slate-400">
              Web dashboard and native Tauri desktop apps backed by shared
              database-driven entitlements and live WebSocket synchronization.
            </p>
          </div>
        </div>

        <div className="p-8 rounded-2xl bg-white/5 border border-white/10 space-y-4">
          <h2 className="text-xl font-bold text-white">
            Organization &amp; Contact
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-300">
            <div className="flex items-start gap-3">
              <Globe className="w-5 h-5 text-purple-400 mt-0.5 shrink-0" />
              <div>
                <div className="font-semibold text-white">TechProgression</div>
                <div className="text-slate-400">
                  Platform URL:{" "}
                  <a
                    href={BASE_URL}
                    className="text-purple-400 hover:underline"
                  >
                    vultacore.techprogression.com
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
              <div>
                <div className="font-semibold text-white">Support Email</div>
                <a
                  href="mailto:support@techprogression.com"
                  className="text-purple-400 hover:underline"
                >
                  support@techprogression.com
                </a>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap gap-5 text-sm text-slate-400">
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact Us
            </Link>
            <Link href="/pricing" className="hover:text-white transition-colors">
              Pricing Plans
            </Link>
            <Link
              href="/enterprise-contact"
              className="hover:text-white transition-colors"
            >
              Enterprise Inquiries
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/refund" className="hover:text-white transition-colors">
              Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
