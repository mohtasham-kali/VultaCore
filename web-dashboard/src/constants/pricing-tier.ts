export interface Tier {
  name: 'Free' | 'Standard' | 'Premium' | 'Enterprise';
  description: string;
  features: string[];
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  isCustomPricing?: boolean;
  highlight?: boolean;
  badge?: string;
  gradient: string;
}

export const PricingTiers: Tier[] = [
  {
    name: 'Free',
    description: 'Perfect for exploring the platform and participating in developer discussions.',
    features: [
      'Community Forum Access',
      'Basic AI Chat (5 queries / day)',
      'Public Analytics & Leaderboards',
      'Standard Community Support',
    ],
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: 'USD',
    highlight: false,
    gradient: 'from-slate-700 to-slate-800',
  },
  {
    name: 'Standard',
    description: 'Designed for active developers who need automated code assistance and deep analytics.',
    features: [
      'Priority Developer Forum Support',
      'Pro AI Engine (Gemini & Mistral)',
      'Personal Real-Time Analytics',
      'REST & WebSocket API Access',
      'Unlimited Daily Inquiries',
    ],
    monthlyPrice: 29,
    yearlyPrice: 348,
    currency: 'USD',
    highlight: true,
    badge: 'Most Popular',
    gradient: 'from-purple-500 to-blue-500',
  },
  {
    name: 'Premium',
    description: 'Full-scale cyber threat intelligence and advanced LLM reasoning for security researchers.',
    features: [
      'Private Cybersecurity Hub',
      'Claude 3 & Llama 3 Security Models',
      'Real-Time Vulnerability Feeds',
      'High-Rate-Limit API Access',
      'Advanced Bot Automation Suite',
      'Priority Email & Slack Support',
    ],
    monthlyPrice: 99,
    yearlyPrice: 1188,
    currency: 'USD',
    highlight: false,
    gradient: 'from-amber-500 to-rose-500',
  },
  {
    name: 'Enterprise',
    description: 'Tailored infrastructure, dedicated security tooling, and SLA guarantees for enterprise teams.',
    features: [
      'Dedicated Private AI Instance',
      'Custom Data Governance & On-Prem Options',
      'Guaranteed 99.9% Uptime SLA',
      'Dedicated Account Manager & 24/7 Phone Support',
      'Custom Vendor Security Audits',
    ],
    monthlyPrice: 99,
    yearlyPrice: 1188,
    currency: 'USD',
    isCustomPricing: true,
    highlight: false,
    gradient: 'from-emerald-500 to-teal-500',
  },
];
