import nodemailer from 'nodemailer';

export const DEFAULT_OWNER_EMAIL = 'jaatlakshya496@gmail.com';

export function getOwnerNotificationEmail(): string {
  const configured = process.env.OWNER_NOTIFICATION_EMAIL?.trim();
  return configured && configured.includes('@') ? configured : DEFAULT_OWNER_EMAIL;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface EmailCapabilities {
  recipientEmail: string;
  smtpConfigured: boolean;
  resendConfigured: boolean;
  supabaseServerConfigured: boolean;
  activeProvider: 'smtp' | 'resend' | 'database-inbox';
}

function resolveSmtpHost(rawHost: string | undefined, smtpUser: string): string {
  const cleaned = rawHost?.trim() || '';
  // Accept valid dotted domain hostnames only (rejects non-host strings like "Jaat")
  if (cleaned && /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(cleaned)) {
    return cleaned;
  }

  const domain = smtpUser.split('@')[1]?.toLowerCase() || '';
  if (domain === 'outlook.com' || domain === 'hotmail.com' || domain === 'live.com') {
    return 'smtp.office365.com';
  }
  if (domain === 'yahoo.com' || domain === 'yahoo.in') {
    return 'smtp.mail.yahoo.com';
  }
  return 'smtp.gmail.com';
}

function resolveSmtpPort(rawPort: string | undefined): number {
  const parsed = Number(rawPort?.trim());
  if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 65535) {
    return parsed;
  }
  return 465;
}

export function getEmailDeliveryCapabilities(): EmailCapabilities {
  const smtpUser = process.env.SMTP_USER?.trim() || '';
  const smtpPass = process.env.SMTP_PASS?.trim() || '';
  const smtpConfigured = Boolean(smtpUser.includes('@') && smtpPass);
  const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
  const supabaseUrl = process.env.SUPABASE_URL?.trim() || '';
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
  const supabaseServerConfigured = Boolean(
    supabaseUrl &&
      supabaseKey &&
      (supabaseUrl.startsWith('https://') || supabaseUrl.startsWith('http://'))
  );

  const activeProvider: EmailCapabilities['activeProvider'] = smtpConfigured
    ? 'smtp'
    : resendConfigured
      ? 'resend'
      : 'database-inbox';

  return {
    recipientEmail: getOwnerNotificationEmail(),
    smtpConfigured,
    resendConfigured,
    supabaseServerConfigured,
    activeProvider,
  };
}

export interface DispatchEmailInput {
  to?: string;
  eventType: string;
  senderName: string;
  senderEmail?: string;
  subject: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface DispatchEmailResult {
  recipientEmail: string;
  emailStatus: string;
  deliveryProvider: 'smtp' | 'resend' | 'database-inbox';
  deliveredToInbox: boolean;
}

export async function dispatchOwnerEmailNotification(
  input: DispatchEmailInput
): Promise<DispatchEmailResult> {
  const recipientEmail =
    input.to && input.to.trim().includes('@') ? input.to.trim() : getOwnerNotificationEmail();

  const safeReplyTo =
    input.senderEmail && input.senderEmail.trim().includes('@')
      ? input.senderEmail.trim()
      : undefined;

  const metaLines = input.metadata
    ? Object.entries(input.metadata)
        .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
        .map(([k, v]) => `${k}: ${String(v)}`)
    : [];

  const textBody = [
    `VYAPAARX Activity & Enquiry Alert`,
    `==================================`,
    `Event: ${input.eventType}`,
    `From: ${input.senderName}${safeReplyTo ? ` <${safeReplyTo}>` : ''}`,
    `Recipient: ${recipientEmail}`,
    `Subject: ${input.subject}`,
    ``,
    `Message:`,
    input.message,
    ...(metaLines.length > 0 ? [``, `Details:`, ...metaLines] : []),
    ``,
    `Timestamp: ${new Date().toISOString()}`,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f1f5f9; border-radius: 16px; padding: 24px; border: 1px solid #334155;">
      <div style="font-size: 12px; font-weight: 700; color: #c084fc; text-transform: uppercase; letter-spacing: 0.08em;">VYAPAARX Live Alert</div>
      <h2 style="margin: 8px 0 16px; font-size: 20px; color: #ffffff;">${escapeHtml(input.subject)}</h2>
      <div style="background: #020617; border: 1px solid #1e293b; border-radius: 12px; padding: 16px; font-size: 14px; line-height: 1.6;">
        <p style="margin: 0 0 8px;"><strong>Event Type:</strong> ${escapeHtml(input.eventType)}</p>
        <p style="margin: 0 0 8px;"><strong>Sender:</strong> ${escapeHtml(input.senderName)}${safeReplyTo ? ` (${escapeHtml(safeReplyTo)})` : ''}</p>
        <p style="margin: 12px 0 0; white-space: pre-wrap;">${escapeHtml(input.message)}</p>
      </div>
      ${
        metaLines.length > 0
          ? `<div style="margin-top: 16px; font-size: 12px; color: #cbd5e1;"><strong>Additional Info:</strong><br/>${metaLines
              .map((line) => escapeHtml(line))
              .join('<br/>')}</div>`
          : ''
      }
      <div style="margin-top: 20px; font-size: 11px; color: #64748b;">Delivered to ${escapeHtml(recipientEmail)} via VYAPAARX Notification Engine.</div>
    </div>
  `;

  // 1. Try SMTP (Gmail App Password / custom SMTP)
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpUser.includes('@') && smtpPass) {
    try {
      const host = resolveSmtpHost(process.env.SMTP_HOST, smtpUser);
      const port = resolveSmtpPort(process.env.SMTP_PORT);
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 10_000,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: `"VYAPAARX Alerts" <${smtpUser}>`,
        to: recipientEmail,
        replyTo: safeReplyTo,
        subject: `[VYAPAARX] ${input.subject}`,
        text: textBody,
        html: htmlBody,
      });

      return {
        recipientEmail,
        emailStatus: 'Delivered via SMTP',
        deliveryProvider: 'smtp',
        deliveredToInbox: true,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.warn('SMTP email dispatch skipped, falling back:', message);
    }
  }

  // 2. Try Resend HTTPS API
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    try {
      const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || 'VYAPAARX Alerts <onboarding@resend.dev>';
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipientEmail],
          reply_to: safeReplyTo,
          subject: `[VYAPAARX] ${input.subject}`,
          html: htmlBody,
          text: textBody,
        }),
        signal: AbortSignal.timeout(10_000),
      });

      if (response.ok) {
        return {
          recipientEmail,
          emailStatus: 'Delivered via Resend',
          deliveryProvider: 'resend',
          deliveredToInbox: true,
        };
      }
      const errText = await response.text().catch(() => '');
      console.warn('Resend API dispatch skipped:', response.status, errText);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.warn('Resend API request skipped:', message);
    }
  }

  // 3. Fallback: Saved reliably to PostgreSQL Enquiries Inbox
  return {
    recipientEmail,
    emailStatus: 'Saved to Inbox',
    deliveryProvider: 'database-inbox',
    deliveredToInbox: false,
  };
}

export async function syncEnquiryToSupabaseServer(payload: {
  id: string;
  recipientEmail: string;
  eventType: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  metadata: Record<string, unknown>;
  emailStatus: string;
  status: string;
}): Promise<'synced' | 'pending'> {
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceKey) {
    return 'pending';
  }
  if (!supabaseUrl.startsWith('https://') && !supabaseUrl.startsWith('http://')) {
    return 'pending';
  }

  try {
    const endpoint = new URL('/rest/v1/enquiries', supabaseUrl).toString();
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        id: payload.id,
        recipient_email: payload.recipientEmail,
        event_type: payload.eventType,
        sender_name: payload.senderName,
        sender_email: payload.senderEmail,
        subject: payload.subject,
        message: payload.message,
        metadata: payload.metadata,
        email_status: payload.emailStatus,
        status: payload.status,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) {
      return 'synced';
    }
    return 'pending';
  } catch (err) {
    console.warn('Server-side Supabase enquiry sync skipped:', err instanceof Error ? err.message : String(err));
    return 'pending';
  }
}
