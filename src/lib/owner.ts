export const OWNER_EMAILS = [
  'jaatlakshya496@gmail.com',
  'maliklakshya30@gmail.com',
] as const;

export function isOwnerEmail(email?: string | null): boolean {
  const normalized = (email || '').trim().toLowerCase();
  if (!normalized) return false;
  return (OWNER_EMAILS as readonly string[]).includes(normalized);
}
