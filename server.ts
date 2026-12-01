import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { generateAiReply } from './src/server/ai.ts';
import { requireAuth, requireOwnerAdmin } from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';

// Prevent unhandled rejections from crashing the server
process.on('unhandledRejection', (reason) => {
  console.warn('Unhandled promise rejection:', reason instanceof Error ? reason.message : String(reason));
});
import {
  createCustomerProfilePublic,
  createEnquiryRecord,
  createStoreEvent,
  createStoreOrder,
  createStoreProduct,
  deleteStoreProduct,
  getDashboardOverviewData,
  getEnquiriesForOwner,
  getPlatformAdminOverview,
  getPublicCustomerCatalogProducts,
  getPublicPlatformHighlights,
  getStoreCustomers,
  getStoreEvents,
  getStoreOrders,
  getStoreProducts,
  getStoresForOwner,
  resolveOwnedStore,
  resolvePublicStoreForCustomerPortal,
  registerStoreCustomer,
  restockStoreProduct,
  updateBusinessAccountStatus,
  updateEnquiryStatus,
  updateOwnedStoreSettings,
  updateStoreOrderStatus,
} from './src/db/queries.ts';
import {
  DEFAULT_OWNER_EMAIL,
  dispatchOwnerEmailNotification,
  getEmailDeliveryCapabilities,
} from './src/server/mailer.ts';
import {
  DEFAULT_SITE_CONTENT,
  normalizeSiteContent,
  type SiteContent,
} from './src/content/defaultSiteContent.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

// Simple in-memory rate limiter for public enquiry submission (20 req/min per IP)
const enquiryRateLimits = new Map<string, { count: number; resetAt: number }>();

function checkEnquiryRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = enquiryRateLimits.get(ip);
  if (!entry || entry.resetAt <= now) {
    enquiryRateLimits.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 20) {
    return false;
  }
  entry.count += 1;
  return true;
}

async function recordAndNotifyOwner(params: {
  id?: string;
  storeId: string | null;
  recipientEmail?: string;
  eventType: string;
  senderName: string;
  senderEmail?: string;
  subject: string;
  message: string;
  metadata?: Record<string, unknown>;
  clientSupabaseSynced?: boolean;
}) {
  const targetEmail =
    params.recipientEmail && params.recipientEmail.includes('@')
      ? params.recipientEmail
      : DEFAULT_OWNER_EMAIL;

  const dispatchResult = await dispatchOwnerEmailNotification({
    to: targetEmail,
    eventType: params.eventType,
    senderName: params.senderName,
    senderEmail: params.senderEmail,
    subject: params.subject,
    message: params.message,
    metadata: params.metadata,
  });

  const id = params.id || `enq-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  // Try PostgreSQL save (optional - don't throw if it fails)
  let saved: any = null;
  try {
    saved = await createEnquiryRecord({
      id,
      storeId: params.storeId,
      recipientEmail: dispatchResult.recipientEmail,
      eventType: params.eventType,
      senderName: params.senderName,
      senderEmail: params.senderEmail || '',
      subject: params.subject,
      message: params.message,
      metadata: params.metadata,
      emailStatus: dispatchResult.emailStatus,
      deliveryProvider: dispatchResult.deliveryProvider,
      supabaseSynced: 'pending',
    });
  } catch (err) {
    console.warn('PostgreSQL enquiry save skipped (DB unreachable):', err instanceof Error ? err.message : String(err));
    saved = {
      id,
      storeId: params.storeId,
      recipientEmail: dispatchResult.recipientEmail,
      eventType: params.eventType,
      senderName: params.senderName,
      senderEmail: params.senderEmail || '',
      subject: params.subject,
      message: params.message,
      metadata: params.metadata,
      emailStatus: dispatchResult.emailStatus,
      deliveryProvider: dispatchResult.deliveryProvider,
      status: 'Unread',
      createdAt: new Date().toISOString(),
    };
  }

  return saved;
}


// SSE client registry scoped by storeId
const sseClients = new Map<string, Set<{ res: Response; ownerUid: string }>>();

async function broadcastOverviewUpdate(ownerUid: string, storeId: string) {
  const clients = sseClients.get(storeId);
  if (!clients || clients.size === 0) return;

  try {
    const data = await getDashboardOverviewData(ownerUid, storeId);
    const payload = JSON.stringify(data);
    for (const client of clients) {
      if (client.ownerUid !== ownerUid) continue;
      try {
        client.res.write(`event: overview_update\ndata: ${payload}\n\n`);
      } catch {
        clients.delete(client);
      }
    }
  } catch (err) {
    console.error('Failed to broadcast SSE update:', err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  const uploadsDir = path.resolve(__dirname, 'public', 'uploads');
  fs.mkdirSync(uploadsDir, { recursive: true });
  app.use('/uploads', express.static(uploadsDir));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, database: 'cloudsql-postgresql', timestamp: new Date().toISOString() });
  });

  // Binary media upload endpoint (supports both photos and videos safely)
  const ALLOWED_MEDIA_MIME: Record<string, { ext: string; kind: 'image' | 'video'; maxBytes: number }> = {
    'image/png': { ext: 'png', kind: 'image', maxBytes: 5 * 1024 * 1024 },
    'image/jpeg': { ext: 'jpg', kind: 'image', maxBytes: 5 * 1024 * 1024 },
    'image/jpg': { ext: 'jpg', kind: 'image', maxBytes: 5 * 1024 * 1024 },
    'image/webp': { ext: 'webp', kind: 'image', maxBytes: 5 * 1024 * 1024 },
    'image/gif': { ext: 'gif', kind: 'image', maxBytes: 5 * 1024 * 1024 },
    'video/mp4': { ext: 'mp4', kind: 'video', maxBytes: 25 * 1024 * 1024 },
    'video/webm': { ext: 'webm', kind: 'video', maxBytes: 25 * 1024 * 1024 },
    'video/quicktime': { ext: 'mov', kind: 'video', maxBytes: 25 * 1024 * 1024 },
    'video/ogg': { ext: 'ogv', kind: 'video', maxBytes: 25 * 1024 * 1024 },
  };

  app.post(
    '/api/uploads/media',
    express.raw({ type: '*/*', limit: '26mb' }),
    async (req: Request, res: Response) => {
      try {
        const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
        if (!checkEnquiryRateLimit(clientIp)) {
          res.status(429).json({ error: 'Too many uploads. Please wait a minute and try again.' });
          return;
        }

        const rawContentType = String(req.headers['content-type'] || '')
          .split(';')[0]
          .trim()
          .toLowerCase();
        const rule = ALLOWED_MEDIA_MIME[rawContentType];
        if (!rule) {
          res.status(400).json({
            error: 'Unsupported file format. Upload PNG, JPG, WEBP, GIF, or MP4, WEBM, MOV video.',
          });
          return;
        }

        const buffer = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        if (buffer.length === 0 || buffer.length > rule.maxBytes) {
          res.status(400).json({
            error:
              rule.kind === 'video'
                ? 'Video file size must be under 25 MB.'
                : 'Image file size must be under 5 MB.',
          });
          return;
        }

        const fileName = `media-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${rule.ext}`;
        const targetPath = path.resolve(uploadsDir, fileName);
        if (!targetPath.startsWith(uploadsDir + path.sep)) {
          res.status(400).json({ error: 'Invalid upload file path.' });
          return;
        }

        await fs.promises.writeFile(targetPath, buffer);
        res.status(201).json({
          url: `/uploads/${fileName}`,
          mediaType: rule.kind,
          mimeType: rawContentType,
          sizeBytes: buffer.length,
        });
      } catch (err) {
        console.error('Failed to save uploaded media:', err);
        res.status(500).json({ error: 'Failed to save uploaded file.' });
      }
    }
  );

  // Legacy base64 image upload endpoint (safe base64 decoding + path confinement)
  app.post('/api/uploads/image', async (req: Request, res: Response) => {
    try {
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      if (!checkEnquiryRateLimit(clientIp)) {
        res.status(429).json({ error: 'Too many uploads. Please wait a minute and try again.' });
        return;
      }

      const { dataUrl } = req.body ?? {};
      if (typeof dataUrl !== 'string' || !dataUrl.trim()) {
        res.status(400).json({ error: 'Image dataUrl is required.' });
        return;
      }

      const match = dataUrl.trim().match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        res.status(400).json({ error: 'Unsupported image format. Upload PNG, JPG, WEBP, or GIF.' });
        return;
      }

      const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
        res.status(400).json({ error: 'Image file size must be under 5 MB.' });
        return;
      }

      const fileName = `img-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
      const targetPath = path.resolve(uploadsDir, fileName);
      if (!targetPath.startsWith(uploadsDir + path.sep)) {
        res.status(400).json({ error: 'Invalid upload file path.' });
        return;
      }

      await fs.promises.writeFile(targetPath, buffer);
      res.status(201).json({ url: `/uploads/${fileName}`, sizeBytes: buffer.length });
    } catch (err) {
      console.error('Failed to save uploaded image:', err);
      res.status(500).json({ error: 'Failed to save uploaded image.' });
    }
  });

  // Safe non-PII highlights for Hero active notification bar
  app.get('/api/public/highlights', async (_req: Request, res: Response) => {
    try {
      const highlights = await getPublicPlatformHighlights();
      res.json(highlights);
    } catch (err) {
      console.error('Failed to load public highlights:', err);
      res.json({ productsCount: 0, profilesCount: 0, recentUpdates: [] });
    }
  });

  // Website content (brand, home hero, page copy, theme, footer) persisted server-side
  const siteContentPath = path.resolve(process.cwd(), 'data', 'site-content.json');

  async function readStoredSiteContent(): Promise<{ content: SiteContent; source: 'database' | 'defaults' }> {
    const defaults = normalizeSiteContent(DEFAULT_SITE_CONTENT);
    try {
      if (fs.existsSync(siteContentPath)) {
        const raw = JSON.parse(await fs.promises.readFile(siteContentPath, 'utf8')) as unknown;
        const content = normalizeSiteContent(raw);
        if (content.brand.name || content.home.titleTop) {
          return { content, source: 'database' };
        }
      }
    } catch (err) {
      console.error('Failed to read stored website content:', err);
    }
    return { content: defaults, source: 'defaults' };
  }

  async function writeStoredSiteContent(content: SiteContent): Promise<void> {
    await fs.promises.mkdir(path.dirname(siteContentPath), { recursive: true });
    await fs.promises.writeFile(siteContentPath, JSON.stringify(content, null, 2));
  }

  app.get('/api/site-content', async (_req: Request, res: Response) => {
    try {
      const { content, source } = await readStoredSiteContent();
      res.json({ content, source });
    } catch (err) {
      console.error('Failed to load website content:', err);
      res.status(500).json({ error: 'Failed to load website content.' });
    }
  });

  app.put('/api/site-content', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const content = normalizeSiteContent(req.body);
      await writeStoredSiteContent(content);
      res.json({ content, source: 'database' });
    } catch (err) {
      console.error('Failed to save website content:', err);
      res.status(500).json({ error: 'Failed to save website content.' });
    }
  });

  // Public customer-accessible catalog & product upload + profile creation routes
  app.get('/api/customer-portal/products', async (_req: Request, res: Response) => {
    try {
      const items = await getPublicCustomerCatalogProducts();
      res.json(items);
    } catch (err) {
      console.error('Failed to load public catalog products:', err);
      res.status(500).json({ error: 'Failed to load storefront products.' });
    }
  });

  app.post('/api/customer-portal/profile', async (req: Request, res: Response) => {
    try {
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      if (!checkEnquiryRateLimit(clientIp)) {
        res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
        return;
      }

      const { name, email, phone, city, avatarUrl, storeSlug, clientSupabaseSynced } = req.body ?? {};
      if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof email !== 'string' ||
        !email.trim().includes('@')
      ) {
        res.status(400).json({ error: 'Valid full name and email address are required.' });
        return;
      }

      const store = await resolvePublicStoreForCustomerPortal(
        typeof storeSlug === 'string' ? storeSlug : undefined
      );
      if (!store) {
        res.status(404).json({ error: 'No active storefront available.' });
        return;
      }

      const safeAvatar =
        typeof avatarUrl === 'string' &&
        (avatarUrl.startsWith('/uploads/') || avatarUrl.startsWith('https://'))
          ? avatarUrl.trim().slice(0, 300)
          : undefined;

      const result = await createCustomerProfilePublic({
        storeId: store.id,
        name: name.trim().slice(0, 100),
        email: email.trim().toLowerCase().slice(0, 120),
        phone: typeof phone === 'string' ? phone.trim().slice(0, 30) : '',
        city: typeof city === 'string' && city.trim() ? city.trim().slice(0, 60) : 'India',
        avatarUrl: safeAvatar,
      });

      recordAndNotifyOwner({
        storeId: store.id,
        recipientEmail: DEFAULT_OWNER_EMAIL,
        eventType: 'customer_profile_created',
        senderName: result.customer.name,
        senderEmail: result.customer.email,
        subject: result.alreadyExists
          ? `Customer Profile Updated: ${result.customer.name}`
          : `New Customer Profile Created: ${result.customer.name}`,
        message: `${result.customer.name} (${result.customer.email}) from ${result.customer.city} ${
          result.alreadyExists ? 'updated their' : 'created a new'
        } customer profile on VYAPAARX.`,
        metadata: {
          storeName: store.businessName,
          customerId: result.customer.id,
          city: result.customer.city,
          imageUrl: safeAvatar,
        },
        clientSupabaseSynced: Boolean(clientSupabaseSynced),
      }).catch((err) => console.error('Customer profile enquiry log error:', err));

      broadcastOverviewUpdate(store.ownerUid, store.id).catch(() => {});
      res.status(201).json({ ok: true, ...result });
    } catch (err) {
      console.error('Failed to create customer profile:', err);
      res.status(500).json({ error: 'Failed to create customer profile.' });
    }
  });

  app.post('/api/customer-portal/products', async (req: Request, res: Response) => {
    try {
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      if (!checkEnquiryRateLimit(clientIp)) {
        res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
        return;
      }

      const { name, sku, category, price, stock, image, uploaderName, uploaderEmail, storeSlug } =
        req.body ?? {};
      if (typeof name !== 'string' || !name.trim()) {
        res.status(400).json({ error: 'Product name is required.' });
        return;
      }

      const numericPrice = Number(price);
      const numericStock = Math.max(1, Math.floor(Number(stock) || 10));
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        res.status(400).json({ error: 'Valid positive price is required.' });
        return;
      }

      const store = await resolvePublicStoreForCustomerPortal(
        typeof storeSlug === 'string' ? storeSlug : undefined
      );
      if (!store) {
        res.status(404).json({ error: 'Storefront not found.' });
        return;
      }

      const safeImage =
        typeof image === 'string' &&
        (image.startsWith('/uploads/') || image.startsWith('https://') || image.startsWith('http://'))
          ? image.trim().slice(0, 400)
          : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80';
      const safeSku =
        typeof sku === 'string' && sku.trim()
          ? sku.trim().slice(0, 32)
          : `CUST-${Math.floor(1000 + Math.random() * 9000)}`;
      const safeCategory =
        typeof category === 'string' && category.trim() ? category.trim().slice(0, 60) : 'General';
      const status = numericStock > 10 ? 'In Stock' : numericStock > 0 ? 'Low Stock' : 'Out of Stock';

      const created = await createStoreProduct({
        id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        storeId: store.id,
        name: name.trim().slice(0, 140),
        sku: safeSku,
        category: safeCategory,
        price: numericPrice,
        stock: numericStock,
        status,
        image: safeImage,
      });

      const actorName =
        typeof uploaderName === 'string' && uploaderName.trim()
          ? uploaderName.trim().slice(0, 100)
          : 'Customer Uploader';
      const actorEmail =
        typeof uploaderEmail === 'string' && uploaderEmail.trim().includes('@')
          ? uploaderEmail.trim().toLowerCase().slice(0, 120)
          : '';

      await createStoreEvent({
        storeId: store.id,
        eventType: 'customer_product_uploaded',
        identifier: safeImage,
        actorName,
        device: 'web',
        source: 'customer_portal',
      });

      recordAndNotifyOwner({
        storeId: store.id,
        recipientEmail: DEFAULT_OWNER_EMAIL,
        eventType: 'customer_product_uploaded',
        senderName: actorName,
        senderEmail: actorEmail,
        subject: `Customer Uploaded Product: ${created.name}`,
        message: `${actorName}${actorEmail ? ` (${actorEmail})` : ''} uploaded "${created.name}" (${created.category}) at ₹${created.price} with photo (${safeImage}).`,
        metadata: {
          storeName: store.businessName,
          productId: created.id,
          price: created.price,
          imageUrl: safeImage,
        },
      }).catch((err) => console.error('Customer product upload enquiry log error:', err));

      broadcastOverviewUpdate(store.ownerUid, store.id).catch(() => {});
      res.status(201).json({ ok: true, product: created });
    } catch (err) {
      console.error('Failed to upload customer product:', err);
      res.status(500).json({ error: 'Failed to upload product.' });
    }
  });

  // Server-side Dashboard Overview KPIs & Activity
  app.get('/api/dashboard/overview', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const ownerUid = req.user!.uid;
      const requestedStoreId = typeof req.query.storeId === 'string' ? req.query.storeId : undefined;
      const overview = await getDashboardOverviewData(ownerUid, requestedStoreId);
      res.json(overview);
    } catch (err) {
      console.error('Failed to load dashboard overview:', err);
      res.status(500).json({ error: 'Failed to load dashboard overview from database.' });
    }
  });

  // Authenticated Real-time Server-Sent Events stream for Overview KPIs
  app.get('/api/dashboard/stream', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const ownerUid = req.user!.uid;
      const requestedStoreId = typeof req.query.storeId === 'string' ? req.query.storeId : undefined;
      const store = await resolveOwnedStore(ownerUid, requestedStoreId);
      if (!store) {
        res.status(404).json({ error: 'Store not found' });
        return;
      }

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      let clients = sseClients.get(store.id);
      if (!clients) {
        clients = new Set();
        sseClients.set(store.id, clients);
      }
      const clientEntry = { res, ownerUid };
      clients.add(clientEntry);

      const initial = JSON.stringify(await getDashboardOverviewData(ownerUid, store.id));
      res.write(`event: overview_update\ndata: ${initial}\n\n`);

      const heartbeat = setInterval(() => {
        try {
          res.write(': heartbeat\n\n');
        } catch {
          clearInterval(heartbeat);
        }
      }, 25000);

      req.on('close', () => {
        clearInterval(heartbeat);
        clients?.delete(clientEntry);
      });
    } catch (err) {
      console.error('Failed to initialize overview stream:', err);
      res.status(500).json({ error: 'Failed to subscribe to dashboard updates.' });
    }
  });

  // Stores endpoints
  app.get('/api/stores', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const rows = await getStoresForOwner(req.user!.uid);
      res.json(
        rows.map((s) => ({
          id: s.id,
          businessName: s.businessName,
          ownerName: s.ownerName,
          email: s.email,
          phone: s.phone,
          gstin: s.gstin,
          category: s.category,
          city: s.city,
          storeSlug: s.storeSlug,
          status: s.status,
          createdAt: s.createdAt.toISOString(),
        }))
      );
    } catch (err) {
      console.error('Failed to list stores:', err);
      res.status(500).json({ error: 'Failed to load stores.' });
    }
  });

  app.patch('/api/stores/:id', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const ownerUid = req.user!.uid;
      const store = await resolveOwnedStore(ownerUid, String(req.params.id));
      if (!store) {
        res.status(404).json({ error: 'Store not found' });
        return;
      }

      const { businessName, ownerName, email, phone, gstin, category, city } = req.body ?? {};
      if (typeof businessName !== 'string' || !businessName.trim()) {
        res.status(400).json({ error: 'Valid businessName is required' });
        return;
      }

      const cleanEmail =
        typeof email === 'string' && email.trim() && email.includes('@')
          ? email.trim().toLowerCase().slice(0, 120)
          : undefined;

      const updated = await updateOwnedStoreSettings(ownerUid, store.id, {
        businessName: businessName.trim().slice(0, 120),
        ownerName: typeof ownerName === 'string' && ownerName.trim() ? ownerName.trim().slice(0, 100) : undefined,
        email: cleanEmail,
        phone: typeof phone === 'string' ? phone.trim().slice(0, 30) : undefined,
        gstin: typeof gstin === 'string' ? gstin.trim().toUpperCase().slice(0, 20) : undefined,
        category: typeof category === 'string' && category.trim() ? category.trim().slice(0, 60) : undefined,
        city: typeof city === 'string' && city.trim() ? city.trim().slice(0, 60) : undefined,
      });

      if (!updated) {
        res.status(404).json({ error: 'Store not found' });
        return;
      }

      await broadcastOverviewUpdate(ownerUid, updated.id);
      res.json({
        id: updated.id,
        businessName: updated.businessName,
        ownerName: updated.ownerName,
        email: updated.email,
        phone: updated.phone,
        gstin: updated.gstin,
        category: updated.category,
        city: updated.city,
        storeSlug: updated.storeSlug,
        status: updated.status,
      });
    } catch (err) {
      console.error('Failed to update store:', err);
      res.status(500).json({ error: 'Failed to update store settings.' });
    }
  });

  // Products endpoints
  app.get('/api/products', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const store = await resolveOwnedStore(
        req.user!.uid,
        typeof req.query.storeId === 'string' ? req.query.storeId : undefined
      );
      if (!store) {
        res.json([]);
        return;
      }
      const rows = await getStoreProducts(store.id);
      res.json(rows);
    } catch (err) {
      console.error('Failed to fetch products:', err);
      res.status(500).json({ error: 'Failed to load products.' });
    }
  });

  app.post('/api/products', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const ownerUid = req.user!.uid;
      const store = await resolveOwnedStore(ownerUid, req.body?.storeId);
      if (!store) {
        res.status(404).json({ error: 'Store not found' });
        return;
      }

      const { name, sku, category, price, stock, image } = req.body ?? {};
      if (typeof name !== 'string' || !name.trim()) {
        res.status(400).json({ error: 'Product name is required' });
        return;
      }
      const numericPrice = Number(price);
      const numericStock = Math.max(0, Math.floor(Number(stock) || 0));
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        res.status(400).json({ error: 'Valid positive price is required' });
        return;
      }

      const id = `p-${Date.now()}`;
      const safeSku = typeof sku === 'string' && sku.trim() ? sku.trim().slice(0, 32) : `SKU-${Math.floor(1000 + Math.random() * 9000)}`;
      const safeCategory = typeof category === 'string' && category.trim() ? category.trim().slice(0, 60) : 'General';
      const safeImage =
        typeof image === 'string' && (image.startsWith('https://') || image.startsWith('http://') || image.startsWith('/'))
          ? image
          : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80';
      const status = numericStock > 10 ? 'In Stock' : numericStock > 0 ? 'Low Stock' : 'Out of Stock';

      const created = await createStoreProduct({
        id,
        storeId: store.id,
        name: name.trim().slice(0, 140),
        sku: safeSku,
        category: safeCategory,
        price: numericPrice,
        stock: numericStock,
        status,
        image: safeImage,
      });

      recordAndNotifyOwner({
        storeId: store.id,
        recipientEmail: DEFAULT_OWNER_EMAIL,
        eventType: 'product_added',
        senderName: store.ownerName || 'Merchant',
        senderEmail: store.email || DEFAULT_OWNER_EMAIL,
        subject: `New Product Listed: ${created.name}`,
        message: `Product "${created.name}" (${created.sku}) was added at ₹${created.price} with ${created.stock} stock.`,
        metadata: {
          storeName: store.businessName,
          productId: created.id,
          price: created.price,
          stock: created.stock,
          imageUrl: created.image,
        },
      }).catch((err) => console.error('Product enquiry log error:', err));

      await broadcastOverviewUpdate(ownerUid, store.id);
      res.status(201).json(created);
    } catch (err) {
      console.error('Failed to create product:', err);
      res.status(500).json({ error: 'Failed to create product.' });
    }
  });

  app.patch('/api/products/:id/restock', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const ownerUid = req.user!.uid;
      const store = await resolveOwnedStore(ownerUid, req.body?.storeId);
      if (!store) {
        res.status(404).json({ error: 'Store not found' });
        return;
      }

      const amount = Math.max(1, Math.min(10000, Math.floor(Number(req.body?.amount) || 50)));
      const updated = await restockStoreProduct(store.id, String(req.params.id), amount);
      if (!updated) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      await broadcastOverviewUpdate(ownerUid, store.id);
      res.json({ id: updated.id, stock: updated.stock, status: updated.status });
    } catch (err) {
      console.error('Failed to restock product:', err);
      res.status(500).json({ error: 'Failed to restock product.' });
    }
  });

  app.delete('/api/products/:id', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const ownerUid = req.user!.uid;
      const store = await resolveOwnedStore(
        ownerUid,
        typeof req.query.storeId === 'string' ? req.query.storeId : undefined
      );
      if (!store) {
        res.status(404).json({ error: 'Store not found' });
        return;
      }

      const deleted = await deleteStoreProduct(store.id, String(req.params.id));
      if (!deleted) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      await broadcastOverviewUpdate(ownerUid, store.id);
      res.json({ ok: true });
    } catch (err) {
      console.error('Failed to delete product:', err);
      res.status(500).json({ error: 'Failed to delete product.' });
    }
  });

  // Customers endpoints
  app.get('/api/customers', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const store = await resolveOwnedStore(
        req.user!.uid,
        typeof req.query.storeId === 'string' ? req.query.storeId : undefined
      );
      if (!store) {
        res.json([]);
        return;
      }
      const rows = await getStoreCustomers(store.id);
      res.json(rows);
    } catch (err) {
      console.error('Failed to load customers:', err);
      res.status(500).json({ error: 'Failed to load customers.' });
    }
  });

  app.post('/api/customers', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const ownerUid = req.user!.uid;
      const store = await resolveOwnedStore(ownerUid, req.body?.storeId);
      if (!store) {
        res.status(404).json({ error: 'Store not found' });
        return;
      }

      const { name, email, phone, city } = req.body ?? {};
      if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof email !== 'string' ||
        !email.trim()
      ) {
        res.status(400).json({ error: 'Customer name and email are required' });
        return;
      }

      const result = await registerStoreCustomer({
        storeId: store.id,
        name: name.trim().slice(0, 100),
        email: email.trim().toLowerCase().slice(0, 120),
        phone: typeof phone === 'string' ? phone.trim().slice(0, 30) : '',
        city: typeof city === 'string' && city.trim() ? city.trim().slice(0, 60) : 'India',
      });

      if (result.conflict) {
        res.status(409).json({ error: 'A customer with this email is already registered' });
        return;
      }

      recordAndNotifyOwner({
        storeId: store.id,
        recipientEmail: DEFAULT_OWNER_EMAIL,
        eventType: 'customer_registered',
        senderName: result.customer.name,
        senderEmail: result.customer.email,
        subject: `New Customer Registered: ${result.customer.name}`,
        message: `${result.customer.name} (${result.customer.email}) from ${result.customer.city} registered in ${store.businessName}.`,
        metadata: { storeName: store.businessName, customerId: result.customer.id, city: result.customer.city },
      }).catch((err) => console.error('Customer enquiry log error:', err));

      await broadcastOverviewUpdate(ownerUid, store.id);
      res.status(201).json(result.customer);
    } catch (err) {
      console.error('Failed to register customer:', err);
      res.status(500).json({ error: 'Failed to register customer.' });
    }
  });

  // Orders endpoints
  app.get('/api/orders', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const store = await resolveOwnedStore(
        req.user!.uid,
        typeof req.query.storeId === 'string' ? req.query.storeId : undefined
      );
      if (!store) {
        res.json([]);
        return;
      }
      const rows = await getStoreOrders(store.id);
      res.json(rows);
    } catch (err) {
      console.error('Failed to load orders:', err);
      res.status(500).json({ error: 'Failed to load orders.' });
    }
  });

  app.post('/api/orders', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const ownerUid = req.user!.uid;
      const store = await resolveOwnedStore(ownerUid, req.body?.storeId);
      if (!store) {
        res.status(404).json({ error: 'Store not found' });
        return;
      }

      const {
        customerName,
        customerPhone,
        customerEmail,
        customerCity,
        itemsCount,
        totalAmount,
        paymentMethod,
      } = req.body ?? {};

      const hasPhone = typeof customerPhone === 'string' && Boolean(customerPhone.trim());
      const hasEmail = typeof customerEmail === 'string' && Boolean(customerEmail.trim());
      if (typeof customerName !== 'string' || !customerName.trim() || (!hasPhone && !hasEmail)) {
        res.status(400).json({ error: 'Customer name and contact email are required' });
        return;
      }
      const numericAmount = Number(totalAmount);
      const numericItems = Math.max(1, Math.floor(Number(itemsCount) || 1));
      if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        res.status(400).json({ error: 'Valid positive totalAmount is required' });
        return;
      }

      const allowedMethods = new Set(['UPI', 'Credit Card', 'COD', 'NetBanking']);
      const safeMethod =
        typeof paymentMethod === 'string' && allowedMethods.has(paymentMethod)
          ? paymentMethod
          : 'UPI';

      const created = await createStoreOrder({
        storeId: store.id,
        customerName: customerName.trim().slice(0, 100),
        customerPhone: hasPhone ? customerPhone.trim().slice(0, 30) : '',
        customerEmail: hasEmail ? customerEmail.trim().toLowerCase().slice(0, 120) : '',
        customerCity:
          typeof customerCity === 'string' && customerCity.trim()
            ? customerCity.trim().slice(0, 60)
            : 'India',
        itemsCount: numericItems,
        totalAmount: numericAmount,
        paymentMethod: safeMethod,
      });

      recordAndNotifyOwner({
        storeId: store.id,
        recipientEmail: DEFAULT_OWNER_EMAIL,
        eventType: 'new_order',
        senderName: created.customerName,
        senderEmail: hasEmail ? customerEmail.trim().toLowerCase().slice(0, 120) : '',
        subject: `New Order ${created.orderNumber} (₹${created.totalAmount})`,
        message: `${created.customerName} placed order ${created.orderNumber} for ${created.itemsCount} item(s) totaling ₹${created.totalAmount} via ${created.paymentMethod}.`,
        metadata: { storeName: store.businessName, orderNumber: created.orderNumber, totalAmount: created.totalAmount, paymentMethod: created.paymentMethod },
      }).catch((err) => console.error('Order enquiry log error:', err));

      await broadcastOverviewUpdate(ownerUid, store.id);
      res.status(201).json(created);
    } catch (err) {
      console.error('Failed to create order:', err);
      res.status(500).json({ error: 'Failed to create order.' });
    }
  });

  app.patch('/api/orders/:id/status', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const ownerUid = req.user!.uid;
      const store = await resolveOwnedStore(ownerUid, req.body?.storeId);
      if (!store) {
        res.status(404).json({ error: 'Store not found' });
        return;
      }

      const { status } = req.body ?? {};
      const allowedStatuses = new Set(['Processing', 'Shipped', 'Delivered', 'Cancelled']);
      if (typeof status !== 'string' || !allowedStatuses.has(status)) {
        res.status(400).json({ error: 'Invalid order status' });
        return;
      }

      const updated = await updateStoreOrderStatus(store.id, String(req.params.id), status);
      if (!updated) {
        res.status(404).json({ error: 'Order not found' });
        return;
      }

      recordAndNotifyOwner({
        storeId: store.id,
        recipientEmail: DEFAULT_OWNER_EMAIL,
        eventType: 'order_status_updated',
        senderName: updated.customerName,
        senderEmail: store.email || DEFAULT_OWNER_EMAIL,
        subject: `Order ${updated.orderNumber} Marked ${updated.status}`,
        message: `Order ${updated.orderNumber} for ${updated.customerName} (₹${updated.totalAmount}) updated to status: ${updated.status}.`,
        metadata: { orderNumber: updated.orderNumber, status: updated.status },
      }).catch((err) => console.error('Order status enquiry log error:', err));

      await broadcastOverviewUpdate(ownerUid, store.id);
      res.json({ id: updated.id, status: updated.status });
    } catch (err) {
      console.error('Failed to update order status:', err);
      res.status(500).json({ error: 'Failed to update order status.' });
    }
  });

  // Events endpoints
  app.get('/api/events', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const store = await resolveOwnedStore(
        req.user!.uid,
        typeof req.query.storeId === 'string' ? req.query.storeId : undefined
      );
      if (!store) {
        res.json([]);
        return;
      }
      const rows = await getStoreEvents(store.id);
      res.json(rows);
    } catch (err) {
      console.error('Failed to load events:', err);
      res.status(500).json({ error: 'Failed to load events.' });
    }
  });

  app.post('/api/events', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const ownerUid = req.user!.uid;
      const store = await resolveOwnedStore(ownerUid, req.body?.storeId);
      if (!store) {
        res.status(404).json({ error: 'Store not found' });
        return;
      }

      const { eventType, identifier, actorName, device, source } = req.body ?? {};
      if (typeof eventType !== 'string' || !eventType.trim()) {
        res.status(400).json({ error: 'eventType is required' });
        return;
      }

      const created = await createStoreEvent({
        storeId: store.id,
        eventType: eventType.trim().slice(0, 60),
        identifier: typeof identifier === 'string' ? identifier.slice(0, 100) : null,
        actorName: typeof actorName === 'string' ? actorName.slice(0, 100) : null,
        device: typeof device === 'string' ? device.slice(0, 20) : 'desktop',
        source: typeof source === 'string' ? source.slice(0, 20) : 'direct',
      });

      await broadcastOverviewUpdate(ownerUid, store.id);
      res.status(201).json(created);
    } catch (err) {
      console.error('Failed to record event:', err);
      res.status(500).json({ error: 'Failed to record analytics event.' });
    }
  });

  // Email & Enquiry Routing Endpoints (All alerts & enquiries routed to jaatlakshya496@gmail.com)
  app.get('/api/email/status', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const capabilities = getEmailDeliveryCapabilities();
      const rows = await getEnquiriesForOwner(
        req.user!.uid,
        req.user!.email || '',
        typeof req.query.storeId === 'string' ? req.query.storeId : undefined
      );
      const unreadCount = rows.filter((r) => r.status === 'Unread').length;
      res.json({
        ...capabilities,
        totalEnquiries: rows.length,
        unreadEnquiries: unreadCount,
      });
    } catch (err) {
      console.error('Failed to load email status:', err);
      res.status(500).json({ error: 'Failed to load email configuration status.' });
    }
  });

  app.get('/api/enquiries', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const rows = await getEnquiriesForOwner(
        req.user!.uid,
        req.user!.email || '',
        typeof req.query.storeId === 'string' ? req.query.storeId : undefined
      );
      res.json(rows);
    } catch (err) {
      console.error('Failed to load enquiries:', err);
      res.status(500).json({ error: 'Failed to load enquiries.' });
    }
  });

  app.post('/api/enquiries', async (req: Request, res: Response) => {
    try {
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      if (!checkEnquiryRateLimit(clientIp)) {
        res.status(429).json({ error: 'Too many enquiries submitted. Please wait a minute and try again.' });
        return;
      }

      const {
        id,
        senderName,
        senderEmail,
        subject,
        message,
        eventType,
        metadata,
        clientSupabaseSynced,
      } = req.body ?? {};

      if (
        typeof senderName !== 'string' ||
        !senderName.trim() ||
        typeof senderEmail !== 'string' ||
        !senderEmail.trim().includes('@') ||
        typeof message !== 'string' ||
        !message.trim()
      ) {
        res.status(400).json({ error: 'Name, valid email address, and message are required.' });
        return;
      }

      const safeId =
        typeof id === 'string' && /^enq-[a-zA-Z0-9_-]{4,40}$/.test(id.trim())
          ? id.trim()
          : `enq-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      const safeEventType =
        typeof eventType === 'string' && eventType.trim()
          ? eventType.trim().slice(0, 60)
          : 'contact_enquiry';

      const safeSubject =
        typeof subject === 'string' && subject.trim()
          ? subject.trim().slice(0, 160)
          : `New Enquiry from ${senderName.trim().slice(0, 60)}`;

      const safeMetadata =
        metadata && typeof metadata === 'object' && !Array.isArray(metadata)
          ? (metadata as Record<string, unknown>)
          : {};

      const saved = await recordAndNotifyOwner({
        id: safeId,
        storeId: null,
        recipientEmail: DEFAULT_OWNER_EMAIL,
        eventType: safeEventType,
        senderName: senderName.trim().slice(0, 100),
        senderEmail: senderEmail.trim().toLowerCase().slice(0, 120),
        subject: safeSubject,
        message: message.trim().slice(0, 3000),
        metadata: safeMetadata,
        clientSupabaseSynced: Boolean(clientSupabaseSynced),
      });

      res.status(201).json(saved);
    } catch (err) {
      console.error('Failed to process enquiry:', err);
      res.status(500).json({ error: 'Failed to submit enquiry.' });
    }
  });

  app.post('/api/enquiries/test', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const store = await resolveOwnedStore(
        req.user!.uid,
        typeof req.body?.storeId === 'string' ? req.body.storeId : undefined
      );

      const saved = await recordAndNotifyOwner({
        storeId: store?.id ?? null,
        recipientEmail: DEFAULT_OWNER_EMAIL,
        eventType: 'system_test_email',
        senderName: store?.ownerName || req.user!.displayName || 'Lakshya Malik',
        senderEmail: DEFAULT_OWNER_EMAIL,
        subject: 'VYAPAARX Email & Enquiry Pipeline Test',
        message: `Test alert verified for ${DEFAULT_OWNER_EMAIL}. All customer enquiries, orders, registrations, and storefront messages are routed here.`,
        metadata: { storeName: store?.businessName || 'VYAPAARX', triggeredBy: req.user!.email },
        clientSupabaseSynced: Boolean(req.body?.clientSupabaseSynced),
      });

      res.status(201).json(saved);
    } catch (err) {
      console.error('Failed to send test enquiry:', err);
      res.status(500).json({ error: 'Failed to trigger test email alert.' });
    }
  });

  app.patch('/api/enquiries/:id/status', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const { status } = req.body ?? {};
      const allowed = new Set(['Unread', 'Read', 'Replied']);
      if (typeof status !== 'string' || !allowed.has(status)) {
        res.status(400).json({ error: 'Invalid enquiry status' });
        return;
      }

      const updated = await updateEnquiryStatus(
        req.user!.uid,
        req.user!.email || '',
        String(req.params.id),
        status
      );
      if (!updated) {
        res.status(404).json({ error: 'Enquiry not found' });
        return;
      }
      res.json({ id: updated.id, status: updated.status });
    } catch (err) {
      console.error('Failed to update enquiry status:', err);
      res.status(500).json({ error: 'Failed to update enquiry status.' });
    }
  });

  app.post('/api/marketing/broadcast', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const ownerUid = req.user!.uid;
      const store = await resolveOwnedStore(ownerUid, req.body?.storeId);
      if (!store) {
        res.status(404).json({ error: 'Store not found' });
        return;
      }

      const couponCode =
        typeof req.body?.couponCode === 'string' && req.body.couponCode.trim()
          ? req.body.couponCode.trim().toUpperCase().slice(0, 32)
          : 'WELCOME10';
      const discountPct = Math.max(1, Math.min(90, Math.floor(Number(req.body?.discountPct) || 10)));
      const customersList = await getStoreCustomers(store.id);

      const saved = await recordAndNotifyOwner({
        storeId: store.id,
        recipientEmail: DEFAULT_OWNER_EMAIL,
        eventType: 'marketing_campaign',
        senderName: store.ownerName || 'Lakshya Malik',
        senderEmail: store.email || DEFAULT_OWNER_EMAIL,
        subject: `Email Campaign Dispatched (${couponCode} - ${discountPct}% OFF)`,
        message: `Promotional email campaign queued for ${customersList.length} registered customer(s) with coupon ${couponCode} (${discountPct}% OFF).`,
        metadata: {
          storeName: store.businessName,
          audienceCount: customersList.length,
          couponCode,
          discountPct,
        },
        clientSupabaseSynced: Boolean(req.body?.clientSupabaseSynced),
      });

      res.status(201).json({ ok: true, audienceCount: customersList.length, enquiry: saved });
    } catch (err) {
      console.error('Failed to dispatch marketing broadcast:', err);
      res.status(500).json({ error: 'Failed to dispatch email campaign.' });
    }
  });

  // Owner-Only Super Admin Platform Control Endpoints
  app.get(
    '/api/admin/overview',
    requireAuth,
    requireOwnerAdmin,
    async (_req: AuthRequest, res: Response) => {
      try {
        const overview = await getPlatformAdminOverview();
        res.json(overview);
      } catch (err) {
        console.error('Failed to load Super Admin overview:', err);
        res.status(500).json({ error: 'Failed to load Super Admin overview.' });
      }
    }
  );

  app.patch(
    '/api/admin/businesses/:id/status',
    requireAuth,
    requireOwnerAdmin,
    async (req: AuthRequest, res: Response) => {
      try {
        const { status } = req.body ?? {};
        const allowed = new Set(['Active', 'Pending Verification', 'Suspended']);
        if (typeof status !== 'string' || !allowed.has(status)) {
          res.status(400).json({ error: 'Invalid business account status.' });
          return;
        }
        const updated = await updateBusinessAccountStatus(
          String(req.params.id),
          status as 'Active' | 'Pending Verification' | 'Suspended'
        );
        if (!updated) {
          res.status(404).json({ error: 'Business store not found.' });
          return;
        }
        res.json({ id: updated.id, status: updated.status, verified: updated.status === 'Active' });
      } catch (err) {
        console.error('Failed to update business status:', err);
        res.status(500).json({ error: 'Failed to update business status.' });
      }
    }
  );

  // Server-side Groq AI proxy (authenticated & keeps GROQ_API_KEY strictly on server)
  app.post('/api/ai/assist', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      if (!prompt) {
        res.status(400).json({ error: 'Prompt is required' });
        return;
      }
      if (prompt.length > 2000) {
        res.status(400).json({ error: 'Prompt must be under 2000 characters' });
        return;
      }

      const ownerUid = req.user!.uid;
      const requestedStoreId = typeof req.body?.storeId === 'string' ? req.body.storeId : undefined;
      const overview = await getDashboardOverviewData(ownerUid, requestedStoreId);

      const result = await generateAiReply({
        prompt,
        history: req.body?.history,
        storeContext: {
          businessName: overview.store?.businessName,
          category: overview.store?.category,
          totalOrders: overview.kpis.totalOrders,
          totalSales: overview.kpis.totalSales,
          activeCustomers: overview.kpis.activeCustomers,
          productsCount: overview.kpis.productsCount,
          lowStockCount: overview.kpis.lowStockCount,
        },
      });

      res.json(result);
    } catch (err) {
      console.error('Failed to process AI assist request:', err);
      res.status(500).json({ error: 'Failed to generate AI assistant reply.' });
    }
  });

  // Public rate-limited Groq AI endpoint for visitors & Live Demo Dashboard (no private PII exposed)
  app.post('/api/ai/public-assist', async (req: Request, res: Response) => {
    try {
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      if (!checkEnquiryRateLimit(`ai:${ip}`)) {
        res.status(429).json({ error: 'Too many AI requests. Please wait a minute and try again.' });
        return;
      }

      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      if (!prompt) {
        res.status(400).json({ error: 'Prompt is required' });
        return;
      }
      if (prompt.length > 2000) {
        res.status(400).json({ error: 'Prompt must be under 2000 characters' });
        return;
      }

      const result = await generateAiReply({
        prompt,
        history: req.body?.history,
      });

      res.json(result);
    } catch (err) {
      console.error('Failed to process public AI assist request:', err);
      res.status(500).json({ error: 'Failed to generate AI assistant reply.' });
    }
  });

  // Structured JSON 404 & payload error handling for /api/* routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: unknown, req: Request, res: Response, next: express.NextFunction) => {
    const typedErr = err as { type?: string; status?: number; message?: string };
    if (typedErr?.type === 'entity.too.large' || typedErr?.status === 413) {
      res.status(413).json({ error: 'Uploaded file or payload exceeds the maximum allowed size.' });
      return;
    }
    if (typedErr instanceof SyntaxError || typedErr?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Malformed JSON request body.' });
      return;
    }
    if (req.path.startsWith('/api')) {
      console.error('Unhandled API error:', err);
      res.status(500).json({ error: 'Internal server error.' });
      return;
    }
    next(err);
  });

  // Vite dev middleware or static dist serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VYAPAARX server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
