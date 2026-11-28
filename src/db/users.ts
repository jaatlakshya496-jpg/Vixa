import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { stores, users } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName = '') {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(displayName ? { displayName } : {}),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Failed to upsert user record:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}

export async function ensureUserDefaultStore(
  ownerUid: string,
  email: string,
  ownerName = 'Lakshya Malik'
) {
  try {
    const existing = await db
      .select()
      .from(stores)
      .where(eq(stores.ownerUid, ownerUid));

    if (existing.length > 0) {
      return existing[0];
    }

    const safeId = `store-${ownerUid.slice(0, 18)}`;
    const safeSlug = `vyapaarx-${ownerUid.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)}`;

    const inserted = await db
      .insert(stores)
      .values({
        id: safeId,
        ownerUid,
        businessName: 'VYAPAARX Merchant Store',
        ownerName: ownerName || 'Lakshya Malik',
        email: email || 'jaatlakshya496@gmail.com',
        phone: '',
        gstin: '',
        category: 'Multi-Category Retail',
        city: 'Mumbai',
        storeSlug: safeSlug,
        status: 'Active',
      })
      .onConflictDoNothing({ target: stores.id })
      .returning();

    if (inserted.length > 0) {
      return inserted[0];
    }

    const fallback = await db
      .select()
      .from(stores)
      .where(eq(stores.ownerUid, ownerUid));
    return fallback[0];
  } catch (error) {
    console.error('Failed to ensure default store for user:', error);
    throw new Error('Failed to initialize merchant store.', { cause: error });
  }
}
