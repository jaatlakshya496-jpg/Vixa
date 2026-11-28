import { supabase, isSupabaseConfigured } from './supabase';

export const OWNER_EMAIL = 'jaatlakshya496@gmail.com';

export interface SupabaseEnquiryPayload {
  id: string;
  eventType: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  metadata?: Record<string, unknown>;
  recipientEmail?: string;
}

export async function syncEnquiryToSupabase(payload: SupabaseEnquiryPayload): Promise<{
  synced: boolean;
  edgeTriggered: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { synced: false, edgeTriggered: false };
  }

  const recipientEmail = payload.recipientEmail?.trim() || OWNER_EMAIL;
  let synced = false;
  let edgeTriggered = false;

  try {
    const { error } = await supabase.from('enquiries').insert([
      {
        id: payload.id,
        recipient_email: recipientEmail,
        event_type: payload.eventType,
        sender_name: payload.senderName,
        sender_email: payload.senderEmail,
        subject: payload.subject,
        message: payload.message,
        metadata: payload.metadata ?? {},
        status: 'Unread',
      },
    ]);
    if (!error) {
      synced = true;
    }
  } catch {
    // Table may not yet be created in the user's Supabase project
  }

  try {
    const { error: fnError } = await supabase.functions.invoke('send-enquiry-email', {
      body: {
        to: recipientEmail,
        eventType: payload.eventType,
        senderName: payload.senderName,
        senderEmail: payload.senderEmail,
        subject: payload.subject,
        message: payload.message,
        metadata: payload.metadata ?? {},
      },
    });
    if (!fnError) {
      edgeTriggered = true;
    }
  } catch {
    // Optional Supabase Edge Function not deployed yet
  }

  return { synced, edgeTriggered };
}

export const SUPABASE_ENQUIRIES_SQL = `-- Run this in your Supabase SQL Editor to store & route all website enquiries to ${OWNER_EMAIL}
CREATE TABLE IF NOT EXISTS public.enquiries (
  id TEXT PRIMARY KEY,
  recipient_email TEXT NOT NULL DEFAULT '${OWNER_EMAIL}',
  event_type TEXT NOT NULL DEFAULT 'contact_enquiry',
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  email_status TEXT NOT NULL DEFAULT 'Saved',
  status TEXT NOT NULL DEFAULT 'Unread',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- Allow website visitors & storefront actions to submit new enquiries to ${OWNER_EMAIL}
CREATE POLICY "Allow public enquiry inserts"
  ON public.enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (recipient_email = '${OWNER_EMAIL}');

-- Allow signed-in owner (${OWNER_EMAIL}) to read and manage their enquiries
CREATE POLICY "Allow owner to read enquiries"
  ON public.enquiries
  FOR SELECT
  TO authenticated
  USING (auth.jwt() ->> 'email' = recipient_email);

CREATE POLICY "Allow owner to update enquiries"
  ON public.enquiries
  FOR UPDATE
  TO authenticated
  USING (auth.jwt() ->> 'email' = recipient_email);`;
