export const OWNER_EMAIL = 'jaatlakshya496@gmail.com';

export type ThemePreset = 'aurora' | 'royal' | 'ocean' | 'emerald' | 'sunset' | 'rose';

export type PageKey =
  | 'about'
  | 'features'
  | 'howItWorks'
  | 'pricing'
  | 'contact'
  | 'help'
  | 'login'
  | 'register';

export interface PageContent {
  badge: string;
  title: string;
  subtitle: string;
  image: string;
}

export interface SiteContent {
  version: number;
  brand: {
    name: string;
    tagline: string;
    logoUrl: string;
    supportEmail: string;
    phone: string;
    address: string;
  };
  theme: {
    preset: ThemePreset;
  };
  home: {
    eyebrow: string;
    titleTop: string;
    titleHighlight: string;
    subtitle: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    heroImage: string;
    heroImageAlt: string;
  };
  pages: Record<PageKey, PageContent>;
  footer: {
    description: string;
    statusText: string;
    copyright: string;
  };
  contact: {
    ownerName: string;
    email: string;
    address: string;
  };
}

export const THEME_PRESETS: Array<{
  id: ThemePreset;
  name: string;
  description: string;
  swatch: string[];
}> = [
  {
    id: 'aurora',
    name: 'Aurora Violet',
    description: 'The signature VYAPAARX look: electric violet, indigo and deep space navy.',
    swatch: ['#c084fc', '#8b5cf6', '#4f46e5', '#05030f'],
  },
  {
    id: 'royal',
    name: 'Royal Blue',
    description: 'Trustworthy cobalt blue with a bright sky-blue accent.',
    swatch: ['#93c5fd', '#3b82f6', '#1d4ed8', '#030817'],
  },
  {
    id: 'ocean',
    name: 'Ocean Cyan',
    description: 'Fresh teal and cyan tones with a calm midnight background.',
    swatch: ['#67e8f9', '#06b6d4', '#0e7490', '#031217'],
  },
  {
    id: 'emerald',
    name: 'Emerald Growth',
    description: 'A confident green palette built around growth and money.',
    swatch: ['#6ee7b7', '#10b981', '#047857', '#03140f'],
  },
  {
    id: 'sunset',
    name: 'Sunset Amber',
    description: 'Warm amber and coral highlights on a dark plum night sky.',
    swatch: ['#fdba74', '#f97316', '#dc2626', '#150705'],
  },
  {
    id: 'rose',
    name: 'Neon Rose',
    description: 'Bold magenta and pink neon for a premium fashion feel.',
    swatch: ['#f9a8d4', '#ec4899', '#be185d', '#150310'],
  },
];

export const DEFAULT_PAGE_CONTENT: Record<PageKey, PageContent> = {
  about: {
    badge: 'About VYAPAARX',
    title: "Empowering India's Digital Commerce Evolution",
    subtitle:
      'VYAPAARX gives Indian retailers, wholesalers and D2C brands world-class commerce technology at a price that makes sense.',
    image: '',
  },
  features: {
    badge: 'Platform Features',
    title: 'Everything You Need to Scale Your Business',
    subtitle:
      'A complete suite of storefront, inventory, CRM, payments and AI tools designed for Indian merchants.',
    image: '',
  },
  howItWorks: {
    badge: 'Simple 3-Step Process',
    title: 'How VYAPAARX Works',
    subtitle:
      'Launch and scale your digital store in three simple steps. No coding, no designer and no technical headache.',
    image: '',
  },
  pricing: {
    badge: 'Flexible Plans',
    title: 'Transparent Pricing for Every Business',
    subtitle:
      'Choose the right plan to grow your business. Save up to 25% with annual billing and cancel anytime.',
    image: '',
  },
  contact: {
    badge: 'Get in Touch',
    title: "We're Here to Help Your Business Grow",
    subtitle:
      'Questions about plans, features or enterprise solutions? Send a message and it reaches the owner directly.',
    image: '',
  },
  help: {
    badge: 'Help & Support',
    title: 'How Can We Help You Today?',
    subtitle:
      'Search the knowledge base for instant answers on store setup, payments, AI tools and account management.',
    image: '',
  },
  login: {
    badge: 'Secure Account Access',
    title: 'Welcome Back',
    subtitle: 'Sign in with your verified email and password to continue to your workspace.',
    image: '',
  },
  register: {
    badge: 'Create Your Account',
    title: 'Launch Your VYAPAARX Store',
    subtitle: 'Create a secure email/password account and get a business dashboard in under a minute.',
    image: '',
  },
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  version: 1,
  brand: {
    name: 'VYAPAARX',
    tagline: 'Smart Business. Simple Growth.',
    logoUrl: '',
    supportEmail: OWNER_EMAIL,
    phone: '',
    address: 'Bandra Kurla Complex, Mumbai, India',
  },
  theme: {
    preset: 'aurora',
  },
  home: {
    eyebrow: 'AI-Powered Business Management & Online Storefronts',
    titleTop: 'Smart Business.',
    titleHighlight: 'Simple Growth.',
    subtitle:
      'Launch your online store in 60 seconds, manage inventory, process UPI/card orders, understand customers and grow with an AI business assistant — all in one place.',
    primaryCtaLabel: 'Start Free Trial',
    primaryCtaHref: '/register',
    secondaryCtaLabel: 'Create a New Profile',
    secondaryCtaHref: '/login?mode=create-profile',
    heroImage: '',
    heroImageAlt: 'VYAPAARX business dashboard preview',
  },
  pages: DEFAULT_PAGE_CONTENT,
  footer: {
    description:
      'The AI-powered business management platform built for Indian retailers, wholesalers, D2C brands and MSMEs.',
    statusText: 'All Systems Operational',
    copyright: 'VYAPAARX Technologies India Pvt. Ltd. All rights reserved.',
  },
  contact: {
    ownerName: 'Lakshya Malik',
    email: OWNER_EMAIL,
    address: 'Bandra Kurla Complex, G Block, Mumbai, Maharashtra 400051',
  },
};

export const PAGE_LABELS: Record<PageKey, string> = {
  about: 'About Us',
  features: 'Features',
  howItWorks: 'How It Works',
  pricing: 'Pricing',
  contact: 'Contact',
  help: 'Help Center',
  login: 'Login',
  register: 'Register',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function asString(value: unknown, fallback: string, maxLength = 4000): string {
  if (typeof value !== 'string') return fallback;
  return value.slice(0, maxLength);
}

/** Merges stored content with defaults so new fields never break an older saved draft. */
export function normalizeSiteContent(input: unknown): SiteContent {
  if (!isRecord(input)) return DEFAULT_SITE_CONTENT;

  const brand = isRecord(input.brand) ? input.brand : {};
  const theme = isRecord(input.theme) ? input.theme : {};
  const home = isRecord(input.home) ? input.home : {};
  const footer = isRecord(input.footer) ? input.footer : {};
  const contact = isRecord(input.contact) ? input.contact : {};
  const pagesInput = isRecord(input.pages) ? input.pages : {};

  const pages = { ...DEFAULT_PAGE_CONTENT };
  for (const key of Object.keys(DEFAULT_PAGE_CONTENT) as PageKey[]) {
    const rawPage = isRecord(pagesInput[key]) ? (pagesInput[key] as Record<string, unknown>) : {};
    const fallback = DEFAULT_PAGE_CONTENT[key];
    pages[key] = {
      badge: asString(rawPage.badge, fallback.badge, 120),
      title: asString(rawPage.title, fallback.title, 240),
      subtitle: asString(rawPage.subtitle, fallback.subtitle, 800),
      image: asString(rawPage.image, fallback.image, 1000),
    };
  }

  const preset = THEME_PRESETS.some((p) => p.id === theme.preset)
    ? (theme.preset as ThemePreset)
    : DEFAULT_SITE_CONTENT.theme.preset;

  return {
    version: 1,
    brand: {
      name: asString(brand.name, DEFAULT_SITE_CONTENT.brand.name, 80),
      tagline: asString(brand.tagline, DEFAULT_SITE_CONTENT.brand.tagline, 160),
      logoUrl: asString(brand.logoUrl, DEFAULT_SITE_CONTENT.brand.logoUrl, 1000),
      supportEmail: asString(brand.supportEmail, DEFAULT_SITE_CONTENT.brand.supportEmail, 200),
      phone: asString(brand.phone, DEFAULT_SITE_CONTENT.brand.phone, 60),
      address: asString(brand.address, DEFAULT_SITE_CONTENT.brand.address, 300),
    },
    theme: { preset },
    home: {
      eyebrow: asString(home.eyebrow, DEFAULT_SITE_CONTENT.home.eyebrow, 200),
      titleTop: asString(home.titleTop, DEFAULT_SITE_CONTENT.home.titleTop, 120),
      titleHighlight: asString(home.titleHighlight, DEFAULT_SITE_CONTENT.home.titleHighlight, 120),
      subtitle: asString(home.subtitle, DEFAULT_SITE_CONTENT.home.subtitle, 600),
      primaryCtaLabel: asString(home.primaryCtaLabel, DEFAULT_SITE_CONTENT.home.primaryCtaLabel, 60),
      primaryCtaHref: asString(home.primaryCtaHref, DEFAULT_SITE_CONTENT.home.primaryCtaHref, 300),
      secondaryCtaLabel: asString(
        home.secondaryCtaLabel,
        DEFAULT_SITE_CONTENT.home.secondaryCtaLabel,
        60
      ),
      secondaryCtaHref: asString(
        home.secondaryCtaHref,
        DEFAULT_SITE_CONTENT.home.secondaryCtaHref,
        300
      ),
      heroImage: asString(home.heroImage, DEFAULT_SITE_CONTENT.home.heroImage, 1000),
      heroImageAlt: asString(home.heroImageAlt, DEFAULT_SITE_CONTENT.home.heroImageAlt, 200),
    },
    pages,
    footer: {
      description: asString(footer.description, DEFAULT_SITE_CONTENT.footer.description, 500),
      statusText: asString(footer.statusText, DEFAULT_SITE_CONTENT.footer.statusText, 100),
      copyright: asString(footer.copyright, DEFAULT_SITE_CONTENT.footer.copyright, 200),
    },
    contact: {
      ownerName: asString(contact.ownerName, DEFAULT_SITE_CONTENT.contact.ownerName, 100),
      email: asString(contact.email, DEFAULT_SITE_CONTENT.contact.email, 200),
      address: asString(contact.address, DEFAULT_SITE_CONTENT.contact.address, 400),
    },
  };
}
