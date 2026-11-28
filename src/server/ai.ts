import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';

function getEffectiveGroqKey(): string | undefined {
  const currentKey = process.env.GROQ_API_KEY?.trim().replace(/^["']|["']$/g, '');
  if (currentKey && currentKey.startsWith('gsk_')) {
    return currentKey;
  }
  const candidates = [
    path.resolve(process.cwd(), '.env'),
    '/app/applet/.env',
    '/.env',
  ];
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        dotenv.config({ path: candidate, override: true });
        const content = fs.readFileSync(candidate, 'utf-8');
        const match = content.match(/GROQ_API_KEY\s*=\s*["']?(gsk_[a-zA-Z0-9_-]+)["']?/);
        if (match?.[1]) {
          process.env.GROQ_API_KEY = match[1];
          return match[1];
        }
      }
    } catch {
      // ignore
    }
  }
  return process.env.GROQ_API_KEY?.trim().replace(/^["']|["']$/g, '');
}

export interface AiChatTurn {
  sender?: 'user' | 'ai';
  role?: 'user' | 'assistant';
  text?: string;
  content?: string;
}

export interface StoreAiContext {
  businessName?: string;
  category?: string;
  totalOrders: number;
  totalSales: number;
  activeCustomers: number;
  productsCount: number;
  lowStockCount?: number;
}

export interface AiReplyResult {
  reply: string;
  provider: 'groq' | 'gemini' | 'fallback';
  model: string;
}

const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODELS = [
  'openai/gpt-oss-120b',
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-20b',
  'llama-3.3-70b-versatile',
] as const;

function cleanModelOutput(raw: string): string {
  return raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim();
}

function sanitizeHistory(history?: unknown): Array<{ role: 'user' | 'assistant'; content: string }> {
  if (!Array.isArray(history)) return [];
  const normalized: Array<{ role: 'user' | 'assistant'; content: string }> = [];

  for (const item of history.slice(-10)) {
    if (!item || typeof item !== 'object') continue;
    const record = item as AiChatTurn;
    const rawText = typeof record.content === 'string'
      ? record.content
      : typeof record.text === 'string'
        ? record.text
        : '';
    const trimmed = rawText.trim().slice(0, 1500);
    if (!trimmed) continue;

    const role: 'user' | 'assistant' =
      record.role === 'user' || record.sender === 'user' ? 'user' : 'assistant';
    normalized.push({ role, content: trimmed });
  }

  return normalized;
}

function buildSystemPrompt(storeContext?: StoreAiContext): string {
  const baseInstructions = [
    'You are VYAPAARX AI Assistant (व्यपारएक्स एआई असिस्टेंट) — the official intelligent assistant for the VYAPAARX platform, powered by Groq.',
    'You are friendly, polite, conversational, and highly knowledgeable. When the user greets you with "hi", "hello", "namaste", "kaise ho", "kya haal hai", respond warmly and politely in the same language/script (e.g., "Namaste! Main bilkul theek hoon, aap kaise hain? Main aapki VYAPAARX platform, store management ya business me kya madad kar sakta hoon? 😊").',
    'Language matching: If the user asks in Hindi or Hinglish, reply in clear, natural Hindi/Hinglish. If they ask in English, reply in clean, professional English.',
    'Answer any question clearly: casual greetings, general knowledge, math calculations, business strategy, pricing, marketing copy, inventory management, Indian retail/MSME guidance, or coding.',
    'You have COMPLETE in-depth knowledge of the entire VYAPAARX website structure and EXACT button locations. Whenever the user asks where a button or feature is ("kahan kya button hai", "product upload kahan se karein", "super admin kahan hai", "order kahan dekhein", etc.), give clear, step-by-step instructions specifying the exact page, tab, or button location:',
    '',
    '### COMPLETE VYAPAARX WEBSITE NAVIGATION & BUTTON GUIDE:',
    '1. Top-Right Profile Dropdown (Section Switcher):',
    '   - Located at the top-right of the dashboard and public layout (shows user avatar/initials like LM and email).',
    '   - Clicking this profile button opens a menu with two main workspace tabs: "Business Dashboard" (/dashboard) and "Super Admin" (/admin), plus "Public Site" and "Logout".',
    '   - Beside it is the Bell icon for notifications and low-stock store alerts.',
    '',
    '2. Super Admin Panel (/admin):',
    '   - Exclusively visible and accessible to the platform owner (jaatlakshya496@gmail.com / maliklakshya30@gmail.com).',
    '   - How to open: Click the top-right profile button and select "Super Admin".',
    '   - Features: Live Customer Activity Feed (shows profile creations, product uploads, orders, enquiries with photo/video previews), Business Accounts verification, Total Users, Subscription Management, Revenue Analytics, Support Tickets, and Audit Logs.',
    '',
    '3. Product Media Upload (Photo & Video):',
    '   - Supports both Photos (PNG, JPG, WEBP, GIF up to 5 MB) and Videos (MP4, WEBM, MOV up to 25 MB).',
    '   - 3 places to upload:',
    '     a) Dashboard Products Catalog: Left sidebar -> "Products" (/dashboard/products) -> click the purple "+ Add New Product" button in the top right.',
    '     b) Online Store Builder: Left sidebar -> "My Online Store" (/dashboard/store) -> click "View Live Store" -> choose the "Upload Product (Pic / Video)" tab in the modal.',
    '     c) Home Page Live Demo: On home page (/), scroll to the Live Demo Dashboard, select "My Online Store" tab, and click the "Upload Product (Pic / Video)" button.',
    '',
    '4. Customer Profile Creation (/login?mode=create-profile):',
    '   - Where to find it:',
    '     a) On Home page hero: Click the "Create a New Profile" button next to "Start Free Trial".',
    '     b) On Home page hero top notification bar: Click "Live Store Alerts" -> click "Create Profile".',
    '     c) On Login page (/login): Switch to the "Create a New Profile" tab at the top.',
    '     d) On Online Store modal (/dashboard/store): Click "Create a New Profile" tab.',
    '   - Form fields: Name, Email, City, Password (optional), and Profile Photo upload.',
    '',
    '5. Business Dashboard Left Sidebar Navigation (/dashboard):',
    '   - "Overview" (/dashboard): Real-time store KPIs (Total Sales, Net Earnings, Orders, Active Customers, Products, Low Stock) and 7-day / All-time revenue chart.',
    '   - "My Online Store" (/dashboard/store): Storefront link (vyapaarx.shop/...), "Copy Store Link" button, Store Theme Accent colors (Purple, Indigo, Emerald, Amber), Headline text, Order contact email, and "View Live Store" button.',
    '   - "Products" (/dashboard/products): Product list, search bar, stock counters, Delete button, and "+ Add New Product" button.',
    '   - "Inventory" (/dashboard/inventory): Low-stock warnings, warehouse stock counts, and one-click "Restock (+50)" button.',
    '   - "Orders" (/dashboard/orders): Orders list with customer details, payment status, and order status dropdown (Processing, Shipped, Delivered, Cancelled).',
    '   - "Customers / CRM" (/dashboard/customers): Customer profiles, buyer emails, loyalty tiers (Gold, Silver, Bronze), and "+ Add Customer" button.',
    '   - "Business Analytics" dropdown: 11 individual analytics pages (Analytics Overview, Customer Analytics, Customer Engagement, Website Traffic, Product Performance, Sales Analytics, Order Analytics, Conversion, Customer Retention, Marketing Performance, Reports & Export).',
    '   - "Enquiries & Email" (/dashboard/enquiries): Real-time inbox for customer enquiries and email alert delivery statuses to jaatlakshya496@gmail.com, plus "Send Test Alert" button.',
    '   - "AI Assistant" (/dashboard/ai-assistant): Full Groq AI Business Assistant workspace with conversation history and business recommendations.',
    '   - "Marketing Tools" (/dashboard/marketing): Email promotional campaign sender with "Draft Copy with AI" button and discount coupon generator.',
    '   - "Billing & Sub" (/dashboard/billing): Subscription tier, GST tax breakdown, and plan details.',
    '   - "Store Settings" (/dashboard/settings): Update Store Name, Owner Name, GSTIN number, and support email.',
    '',
    '6. Public Website Header Navigation:',
    '   - Home (/), Features (/features), How It Works (/how-it-works), Pricing (/pricing), About (/about), Help Center (/help), and Contact (/contact with enquiry form and photo/video attachments routed to jaatlakshya496@gmail.com).',
    '',
    'Keep your formatting clean and readable using bullet points, short paragraphs, and bold button names (e.g. **Products**, **+ Add New Product**). Never use raw LaTeX delimiters.',
  ];

  if (storeContext) {
    baseInstructions.push(
      `Live merchant store snapshot: Business="${storeContext.businessName || 'VYAPAARX Store'}", Category="${storeContext.category || 'General Retail'}", Total Orders=${storeContext.totalOrders}, Paid Sales=₹${storeContext.totalSales.toLocaleString('en-IN')}, Registered Customers=${storeContext.activeCustomers}, Catalog Products=${storeContext.productsCount}${typeof storeContext.lowStockCount === 'number' ? `, Low-Stock Items=${storeContext.lowStockCount}` : ''}. When asked about current store performance, reference these real figures.`
    );
  } else {
    baseInstructions.push(
      'You are currently assisting in public demo mode. Answer any question, greetings, or button navigation helpfully; if the user asks for their specific private store sales or orders, guide them to sign in to sync live database records.'
    );
  }

  return baseInstructions.join('\n\n');
}

export async function generateAiReply(params: {
  prompt: string;
  history?: unknown;
  storeContext?: StoreAiContext;
}): Promise<AiReplyResult> {
  const prompt = params.prompt.trim().slice(0, 2000);
  const systemPrompt = buildSystemPrompt(params.storeContext);
  const chatHistory = sanitizeHistory(params.history);

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemPrompt },
    ...chatHistory,
  ];

  // Ensure the current prompt is the final user message if not already appended by caller
  const lastMsg = messages[messages.length - 1];
  if (!lastMsg || lastMsg.role !== 'user' || lastMsg.content !== prompt) {
    messages.push({ role: 'user', content: prompt });
  }

  const groqApiKey = getEffectiveGroqKey();
  if (groqApiKey) {
    for (const model of GROQ_MODELS) {
      try {
        const response = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${groqApiKey}`,
          },
          body: JSON.stringify({
            model,
            messages,
            temperature: 0.6,
            max_tokens: 2048,
          }),
          signal: AbortSignal.timeout(25_000),
        });

        if (!response.ok) {
          const errText = await response.text().catch(() => '');
          console.error(`Groq API error (${model}, status ${response.status}):`, errText.slice(0, 300));
          continue;
        }

        const payload = (await response.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = cleanModelOutput(payload.choices?.[0]?.message?.content || '');
        if (content) {
          return {
            reply: content,
            provider: 'groq',
            model,
          };
        }
      } catch (err) {
        console.error(`Groq request failed (${model}):`, err);
      }
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey && geminiKey !== 'MY_GEMINI_API_KEY') {
    try {
      const ai = new GoogleGenAI({ apiKey: geminiKey });
      const transcript = messages
        .filter((m) => m.role !== 'system')
        .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
        .join('\n');
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\n${transcript}` }],
          },
        ],
      });
      const text = response.text?.trim();
      if (text) {
        return {
          reply: text,
          provider: 'gemini',
          model: 'gemini-2.5-flash',
        };
      }
    } catch (err) {
      console.error('Gemini fallback error:', err);
    }
  }

  if (params.storeContext) {
    return {
      reply: `Store summary: ${params.storeContext.totalOrders} orders, ₹${params.storeContext.totalSales.toLocaleString('en-IN')} paid sales, ${params.storeContext.activeCustomers} customers, and ${params.storeContext.productsCount} products. Please verify the AI provider key is active to get full AI responses.`,
      provider: 'fallback',
      model: 'local-summary',
    };
  }

  return {
    reply: 'AI service is temporarily unavailable. Please try again in a moment.',
    provider: 'fallback',
    model: 'local-summary',
  };
}
