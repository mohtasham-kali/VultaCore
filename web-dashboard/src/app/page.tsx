import Link from 'next/link';
import { Mail, Search } from 'lucide-react';
import { UserDropdown } from '@/components/auth/UserDropdown';
import { NotificationCenter } from '@/components/notifications/NotificationCenter';

const BASE_URL = 'https://vultacore.techprogression.com';

export const metadata = {
  title: 'VultaCore — Developer & Cybersecurity Platform',
  description:
    'A unified ecosystem for developers and security researchers. AI-powered assistance, real-time analytics, community forums, and security tooling.',
  alternates: { canonical: `${BASE_URL}/` },
};

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-purple-500 selection:text-white">
      {/* Background Gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-700/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-700/20 rounded-full blur-[100px]" />
      </div>

      <main className="relative z-10 container mx-auto px-6 py-12">
        {/* Header */}
        <header className="flex flex-wrap justify-between items-center gap-4 mb-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
              VultaCore
            </Link>
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-sm text-slate-300">
              <Link href="/about" className="hover:text-white transition-colors">About</Link>
              <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
              <Link href="/download" className="hover:text-white transition-colors">Download</Link>
              <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
            </nav>
          </div>
          <div className="flex gap-6 items-center">
            <NotificationCenter />
            <div className="w-px h-6 bg-white/10" />
            <UserDropdown />
          </div>
        </header>

        {/* Hero Section */}
        <div className="mb-20 text-center">
          <h1 className="text-6xl font-extrabold mb-6 tracking-tight">
            The Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Development</span> & <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Security</span>
          </h1>
          <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-8">
            A unified ecosystem for developers and security researchers. 
            AI-powered assistance, real-time analytics, and community-driven knowledge.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <Link href="/forum/dev" className="px-8 py-3 rounded-xl bg-white text-black font-semibold hover:scale-105 transition-transform">
              Join Forum
            </Link>
            <Link href="/bots/general" className="px-8 py-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all">
              Launch AI Bot
            </Link>
          </div>

          {/* Declarative WebMCP search form */}
          <form
            action="/forum/dev"
            method="get"
            toolname="vultacore_quick_search"
            tooldescription="Search the VultaCore developer forum for technical Q&A, code discussions, and security intelligence"
            className="max-w-lg mx-auto flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl p-1.5 backdrop-blur-sm"
          >
            <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
            <input
              type="search"
              name="q"
              required
              toolparamdescription="Search keyword or question topic"
              placeholder="Search developer discussions, CVEs, or AI prompts..."
              aria-label="Search VultaCore forum"
              className="flex-1 bg-transparent px-2 py-2 text-sm text-white placeholder:text-slate-500 outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xs font-semibold hover:brightness-110 transition-all shrink-0"
            >
              Search
            </button>
          </form>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: "Dev Forum",
              desc: "Q&A with reputation points and rewards.",
              gradient: "from-purple-500/20 to-pink-500/20",
              border: "group-hover:border-purple-500/50",
              href: "/forum/dev"
            },
            {
              title: "Security Hub",
              desc: "Exclusive cyber security discussions and tools.",
              gradient: "from-blue-500/20 to-cyan-500/20",
              border: "group-hover:border-blue-500/50",
              href: "/forum/cyber"
            },
            {
              title: "AI Mini Bots",
              desc: "Deploy specialized bots for code and security.",
              gradient: "from-emerald-500/20 to-teal-500/20",
              border: "group-hover:border-emerald-500/50",
              href: "/bots/general"
            },
            {
              title: "Analytics",
              desc: "Real-time usage insights and visual charts.",
              gradient: "from-orange-500/20 to-red-500/20",
              border: "group-hover:border-orange-500/50",
              href: "/analytics"
            },
            {
              title: "Profile & Points",
              desc: "Track your progress and leaderboard status.",
              gradient: "from-indigo-500/20 to-violet-500/20",
              border: "group-hover:border-indigo-500/50",
              href: "/profile"
            },
            {
              title: "System Settings",
              desc: "Configure AI models and notification preferences.",
              gradient: "from-slate-700/50 to-slate-800/50",
              border: "group-hover:border-slate-500/50",
              href: "/settings"
            }
          ].map((card, i) => (
            <Link 
              key={i} 
              href={card.href}
              className={`group relative overflow-hidden p-8 rounded-2xl bg-white/5 border border-white/10 ${card.border} transition-all duration-300 hover:shadow-2xl hover:-translate-y-1`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-2">{card.title}</h3>
                <p className="text-slate-400">{card.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>

      {/* Footer — about, contact & legal links + visible support email */}
      <footer className="relative z-10 border-t border-white/5 mt-16 py-10">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-3 text-slate-500 text-sm">
              <span>© {new Date().getFullYear()} TechProgression · VultaCore</span>
              <span className="hidden sm:inline text-slate-700">•</span>
              <a
                href="mailto:support@techprogression.com"
                className="flex items-center gap-1.5 text-slate-400 hover:text-purple-400 transition-colors"
                title="Contact Customer Support"
              >
                <Mail className="w-3.5 h-3.5 text-purple-400" />
                support@techprogression.com
              </a>
            </div>
            <nav aria-label="Footer links" className="flex flex-wrap gap-6 text-sm text-slate-400">
              <Link href="/about" className="hover:text-white transition-colors">About</Link>
              <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
              <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
              <Link href="/download" className="hover:text-white transition-colors">Download</Link>
              <Link href="/enterprise-contact" className="hover:text-white transition-colors">Enterprise</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/refund" className="hover:text-white transition-colors">Refund Policy</Link>
              <a href="/llms.txt" className="hover:text-white transition-colors">llms.txt</a>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
