import { GoogleGenAI } from '@google/genai';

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
    'You are VYAPAARX AI Assistant — an intelligent, helpful, and versatile assistant built for Indian MSME merchants, shoppers, and everyday users.',
    'Answer every question clearly, accurately, and practically, whether it is about business strategy, e-commerce, pricing, GST/billing, marketing copy, customer support, coding/technology, education, or general knowledge.',
    'Match the user language naturally: if the user asks in Hindi or Hinglish, reply in natural, clear Hindi/Hinglish; if they ask in English, reply in clear English.',
    'Keep formatting clean and easy to read in plain chat bubbles (short paragraphs or plain numbered/bulleted lists; avoid raw LaTeX delimiters). Never invent fake database metrics or claim access to private data you were not given.',
  ];

  if (storeContext) {
    baseInstructions.push(
      `Live authenticated merchant store context: Business="${storeContext.businessName || 'VYAPAARX Store'}", Category="${storeContext.category || 'General Retail'}", Total Orders=${storeContext.totalOrders}, Paid Sales=₹${storeContext.totalSales.toLocaleString('en-IN')}, Registered Customers=${storeContext.activeCustomers}, Catalog Products=${storeContext.productsCount}${typeof storeContext.lowStockCount === 'number' ? `, Low-Stock Items=${storeContext.lowStockCount}` : ''}. When the user asks about their store performance or business, ground your recommendations in these real figures.`
    );
  } else {
    baseInstructions.push(
      'You are currently assisting a visitor in public mode without access to a private merchant database. Answer any business or general question directly and helpfully; if they specifically ask for their private store sales or customer numbers, remind them to sign in to view live store analytics.'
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

  const groqApiKey = process.env.GROQ_API_KEY?.trim();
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
