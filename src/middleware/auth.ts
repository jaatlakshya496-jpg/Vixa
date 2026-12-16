import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { isOwnerEmail } from '../lib/owner.ts';
import { ensureUserDefaultStore, getOrCreateUser } from '../db/users.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

// OAuth error helper — renders a friendly browser page instead of JSON
function oAuthError(res: Response, message: string, status = 401) {
  // If this is a Vercel/Render Serverless Function, send JSON;
  // otherwise render a simple HTML page for local/dev mode.
  if (process.env.VERCEL || process.env.RENDER) {
    res.status(status).json({ error: message });
    return;
  }
  res.status(status).send(`<h1>${message}</h1><p>Please <a href="/">return home</a> and ensure you're signed in via Google.</p>`);
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return oAuthError(res, 'Unauthorized: Missing token');
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    const email = decodedToken.email || '';
    const displayName =
      typeof decodedToken.name === 'string' && decodedToken.name.trim()
        ? decodedToken.name.trim()
        : email.split('@')[0] || 'Merchant';

    await getOrCreateUser(decodedToken.uid, email, displayName);
    await ensureUserDefaultStore(decodedToken.uid, email, displayName);

    next();
  } catch (error: any) {
    console.error('Error verifying Firebase ID token:', error);
    // Invalid/expired token — prompt user to re-authenticate via browser
    return oAuthError(res, 'Unauthorized: Invalid or expired token. Please sign in again.');
  }
};

export const requireOwnerAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user || !isOwnerEmail(req.user.email)) {
    return oAuthError(res, 'Forbidden: Super Admin access is restricted exclusively to the platform owner.', 403);
  }
  next();
};
