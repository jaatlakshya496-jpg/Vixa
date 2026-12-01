import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from './AuthContext';
import {
  DEFAULT_SITE_CONTENT,
  normalizeSiteContent,
  type SiteContent,
  type ThemePreset,
} from '../content/defaultSiteContent';

const STORAGE_KEY = 'vixa.site-content.v1';

interface SiteContentContextType {
  content: SiteContent;
  loading: boolean;
  saving: boolean;
  error: string | null;
  notice: string | null;
  hasLocalDraft: boolean;
  saveContent: (next: SiteContent) => Promise<boolean>;
  resetContent: () => Promise<boolean>;
  setThemePreview: (preset: ThemePreset) => void;
}

const SiteContentContext = createContext<SiteContentContextType | undefined>(undefined);

function readLocalDraft(): SiteContent | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeSiteContent(JSON.parse(raw));
  } catch {
    return null;
  }
}

function writeLocalDraft(content: SiteContent) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
  } catch {
    // Storage can be full or disabled; server persistence still works when configured.
  }
}

function applyTheme(preset: ThemePreset) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = preset;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const colors: Record<ThemePreset, string> = {
      aurora: '#05030f',
      royal: '#030817',
      ocean: '#031217',
      emerald: '#03140f',
      sunset: '#150705',
      rose: '#150310',
    };
    meta.setAttribute('content', colors[preset]);
  }
}

export function SiteContentProvider({ children }: { children: React.ReactNode }) {
  const { authFetch } = useAuth();
  const [content, setContent] = useState<SiteContent>(() => {
    if (typeof window === 'undefined') return DEFAULT_SITE_CONTENT;
    return readLocalDraft() ?? DEFAULT_SITE_CONTENT;
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [hasLocalDraft, setHasLocalDraft] = useState(() =>
    typeof window === 'undefined' ? false : Boolean(readLocalDraft())
  );

  useEffect(() => {
    applyTheme(content.theme.preset);
  }, [content.theme.preset]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const res = await fetch('/api/site-content', {
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) throw new Error('Unable to load saved website content.');
        const payload = (await res.json()) as
          | { content?: unknown; source?: string }
          | Record<string, unknown>;

        if (!mounted) return;

        const isWrapped = 'content' in payload;
        const source = isWrapped ? payload.source : 'database';
        const rawContent = isWrapped ? payload.content : payload;

        if (source === 'database') {
          const normalized = normalizeSiteContent(rawContent);
          setContent(normalized);
          writeLocalDraft(normalized);
          setHasLocalDraft(false);
          setError(null);
        } else {
          // The server database is not configured yet. Keep a local admin draft if one exists.
          const localDraft = readLocalDraft();
          if (localDraft) {
            setContent(localDraft);
            setHasLocalDraft(true);
            setNotice(
              'Showing your saved local website draft. Connect the database to publish these changes to every visitor.'
            );
          } else {
            setContent(normalizeSiteContent(rawContent));
            setHasLocalDraft(false);
          }
        }
      } catch {
        if (!mounted) return;
        const localDraft = readLocalDraft();
        if (localDraft) {
          setContent(localDraft);
          setHasLocalDraft(true);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const saveContent = useCallback(
    async (next: SiteContent) => {
      const normalized = normalizeSiteContent(next);
      setSaving(true);
      setError(null);
      setNotice(null);
      setContent(normalized);
      writeLocalDraft(normalized);
      setHasLocalDraft(true);
      applyTheme(normalized.theme.preset);

      try {
        const res = await authFetch('/api/site-content', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(normalized),
        });

        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            typeof payload.error === 'string'
              ? payload.error
              : 'Could not publish website content to the server.'
          );
        }

        if (payload?.content) {
          const saved = normalizeSiteContent(payload.content);
          setContent(saved);
          writeLocalDraft(saved);
          applyTheme(saved.theme.preset);
        }

        setHasLocalDraft(false);
        setNotice('Website content published successfully.');
        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? `${err.message} Your changes are saved on this device and can be published after the database is connected.`
            : 'Website content was saved on this device only.'
        );
        return false;
      } finally {
        setSaving(false);
      }
    },
    [authFetch]
  );

  const resetContent = useCallback(async () => {
    return saveContent(DEFAULT_SITE_CONTENT);
  }, [saveContent]);

  const setThemePreview = useCallback((preset: ThemePreset) => {
    applyTheme(preset);
  }, []);

  const value = useMemo(
    () => ({
      content,
      loading,
      saving,
      error,
      notice,
      hasLocalDraft,
      saveContent,
      resetContent,
      setThemePreview,
    }),
    [
      content,
      loading,
      saving,
      error,
      notice,
      hasLocalDraft,
      saveContent,
      resetContent,
      setThemePreview,
    ]
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used within a SiteContentProvider');
  return ctx;
}
