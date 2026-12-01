import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  Palette,
  RotateCcw,
  Save,
  Sparkles,
  Type,
} from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';
import ImageUploadField from '../../components/ImageUploadField';
import {
  DEFAULT_SITE_CONTENT,
  PAGE_LABELS,
  THEME_PRESETS,
  type PageKey,
  type SiteContent,
  type ThemePreset,
} from '../../content/defaultSiteContent';

type TabId = 'brand' | 'home' | 'pages' | 'theme' | 'contact';

const PAGE_KEYS = Object.keys(PAGE_LABELS) as PageKey[];

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'brand', label: 'Brand & Logo', icon: Type },
  { id: 'home', label: 'Home Hero', icon: LayoutDashboard },
  { id: 'pages', label: '9 Page Images', icon: ImageIcon },
  { id: 'theme', label: 'Colours', icon: Palette },
  { id: 'contact', label: 'Footer & Contact', icon: Mail },
];

function Field({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  type?: 'text' | 'email' | 'tel';
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</span>
      <input
        type={type}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl bg-slate-950/90 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows = 3,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  maxLength?: number;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</span>
      <textarea
        rows={rows}
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl bg-slate-950/90 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-purple-500 resize-y"
      />
    </label>
  );
}

export default function SiteContentManager() {
  const {
    content,
    saving,
    error,
    notice,
    hasLocalDraft,
    saveContent,
    resetContent,
    setThemePreview,
  } = useSiteContent();
  const [tab, setTab] = useState<TabId>('brand');
  const [draft, setDraft] = useState<SiteContent>(content);
  const [dirty, setDirty] = useState(false);
  const [selectedPage, setSelectedPage] = useState<PageKey>('about');

  useEffect(() => {
    if (!dirty) setDraft(content);
  }, [content, dirty]);

  useEffect(() => {
    if (!dirty) setThemePreview(draft.theme.preset);
  }, [draft.theme.preset, dirty, setThemePreview]);

  const update = (mutator: (copy: SiteContent) => void) => {
    setDraft((prev) => {
      const copy: SiteContent = JSON.parse(JSON.stringify(prev));
      mutator(copy);
      return copy;
    });
    setDirty(true);
  };

  const selectedPageContent = draft.pages[selectedPage];
  const changedCount = useMemo(() => {
    try {
      return JSON.stringify(draft) === JSON.stringify(content) ? 0 : 1;
    } catch {
      return 1;
    }
  }, [draft, content]);

  const handleSave = async () => {
    const ok = await saveContent(draft);
    if (ok) setDirty(false);
  };

  const handleReset = async () => {
    if (!window.confirm('Restore the original website text, images and colours? This will publish the default content.')) {
      return;
    }
    const ok = await resetContent();
    if (ok) {
      setDraft(DEFAULT_SITE_CONTENT);
      setDirty(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-24">
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-950/70 via-indigo-950/50 to-[#03060b] border border-purple-500/25 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-purple-300 uppercase tracking-[0.18em] flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" /> Website Control Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Edit Website Content, Images & Colours</h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Every change below is applied to the public website. Upload new page pictures, change the brand,
            rewrite the home hero and switch the full colour theme.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-2 disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restore Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-600/30 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" /> {saving ? 'Publishing...' : 'Publish Changes'}
          </button>
        </div>
      </div>

      {(error || notice || hasLocalDraft) && (
        <div className="space-y-2">
          {error && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> <span>{error}</span>
            </div>
          )}
          {notice && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" /> <span>{notice}</span>
            </div>
          )}
          {hasLocalDraft && !error && (
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-slate-300 text-xs">
              A local draft is active. Connect Supabase/PostgreSQL and press Publish to make it visible to every visitor.
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[230px_1fr] gap-6">
        <aside className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 h-fit lg:sticky lg:top-24">
          <div className="space-y-1">
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {item.label}
                </button>
              );
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800 text-[11px] text-slate-500 leading-relaxed px-1">
            All contact forms, orders and messages are delivered to
            <span className="block text-purple-300 font-mono mt-1 break-all">jaatlakshya496@gmail.com</span>
          </div>
        </aside>

        <section className="p-5 sm:p-7 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl min-h-[480px]">
          {tab === 'brand' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-white">Brand identity</h2>
                <p className="text-xs text-slate-400 mt-1">This name and logo appear in the navbar, footer, login and admin area.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Website / Brand Name"
                  value={draft.brand.name}
                  maxLength={80}
                  onChange={(value) => update((copy) => { copy.brand.name = value; })}
                />
                <Field
                  label="Tagline"
                  value={draft.brand.tagline}
                  maxLength={160}
                  onChange={(value) => update((copy) => { copy.brand.tagline = value; })}
                />
              </div>
              <ImageUploadField
                label="Logo Image (optional — leave empty to use the V mark)"
                value={draft.brand.logoUrl}
                onChange={(url) => update((copy) => { copy.brand.logoUrl = url; })}
                allowVideo={false}
                compact
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Support Email (display)"
                  type="email"
                  value={draft.brand.supportEmail}
                  onChange={(value) => update((copy) => { copy.brand.supportEmail = value; })}
                />
                <Field
                  label="Phone (optional)"
                  value={draft.brand.phone}
                  onChange={(value) => update((copy) => { copy.brand.phone = value; })}
                />
              </div>
              <TextArea
                label="Address (optional)"
                value={draft.brand.address}
                onChange={(value) => update((copy) => { copy.brand.address = value; })}
              />
            </div>
          )}

          {tab === 'home' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-white">Home page hero</h2>
                <p className="text-xs text-slate-400 mt-1">Edit the first headline every visitor sees, plus its buttons and hero picture.</p>
              </div>
              <Field
                label="Small eyebrow text above headline"
                value={draft.home.eyebrow}
                maxLength={200}
                onChange={(value) => update((copy) => { copy.home.eyebrow = value; })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Headline — first line"
                  value={draft.home.titleTop}
                  maxLength={120}
                  onChange={(value) => update((copy) => { copy.home.titleTop = value; })}
                />
                <Field
                  label="Headline — highlighted line"
                  value={draft.home.titleHighlight}
                  maxLength={120}
                  onChange={(value) => update((copy) => { copy.home.titleHighlight = value; })}
                />
              </div>
              <TextArea
                label="Hero description"
                rows={4}
                value={draft.home.subtitle}
                maxLength={600}
                onChange={(value) => update((copy) => { copy.home.subtitle = value; })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Primary button text"
                  value={draft.home.primaryCtaLabel}
                  onChange={(value) => update((copy) => { copy.home.primaryCtaLabel = value; })}
                />
                <Field
                  label="Primary button link"
                  value={draft.home.primaryCtaHref}
                  onChange={(value) => update((copy) => { copy.home.primaryCtaHref = value; })}
                />
                <Field
                  label="Secondary button text"
                  value={draft.home.secondaryCtaLabel}
                  onChange={(value) => update((copy) => { copy.home.secondaryCtaLabel = value; })}
                />
                <Field
                  label="Secondary button link"
                  value={draft.home.secondaryCtaHref}
                  onChange={(value) => update((copy) => { copy.home.secondaryCtaHref = value; })}
                />
              </div>
              <ImageUploadField
                label="Hero Picture (upload your airplane / store / banner image)"
                value={draft.home.heroImage}
                onChange={(url) => update((copy) => { copy.home.heroImage = url; })}
                helperText="Recommended 1600×900. PNG, JPG or WEBP up to 5 MB."
                allowVideo={false}
              />
              <Field
                label="Hero image description (accessibility text)"
                value={draft.home.heroImageAlt}
                onChange={(value) => update((copy) => { copy.home.heroImageAlt = value; })}
              />
            </div>
          )}

          {tab === 'pages' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-white">All 9 page pictures & headers</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Choose a page, edit its heading and upload its picture. Empty picture = text-only page.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {PAGE_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedPage(key)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all ${
                      selectedPage === key
                        ? 'bg-purple-600 border-purple-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {PAGE_LABELS[key]}
                  </button>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">{PAGE_LABELS[selectedPage]} page</h3>
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 font-mono">/{selectedPage === 'howItWorks' ? 'how-it-works' : selectedPage}</span>
                </div>
                <Field
                  label="Badge text"
                  value={selectedPageContent.badge}
                  maxLength={120}
                  onChange={(value) => update((copy) => { copy.pages[selectedPage].badge = value; })}
                />
                <Field
                  label="Page heading"
                  value={selectedPageContent.title}
                  maxLength={240}
                  onChange={(value) => update((copy) => { copy.pages[selectedPage].title = value; })}
                />
                <TextArea
                  label="Page description"
                  value={selectedPageContent.subtitle}
                  maxLength={800}
                  onChange={(value) => update((copy) => { copy.pages[selectedPage].subtitle = value; })}
                />
                <ImageUploadField
                  label="Page Picture"
                  value={selectedPageContent.image}
                  onChange={(url) => update((copy) => { copy.pages[selectedPage].image = url; })}
                  allowVideo={false}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {PAGE_KEYS.map((key) => (
                  <button
                    key={`thumb-${key}`}
                    type="button"
                    onClick={() => setSelectedPage(key)}
                    className={`rounded-xl overflow-hidden border text-left ${selectedPage === key ? 'border-purple-500' : 'border-slate-800'}`}
                  >
                    <div className="h-20 bg-slate-950 flex items-center justify-center">
                      {draft.pages[key].image ? (
                        <img src={draft.pages[key].image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-5 h-5 text-slate-600" />
                      )}
                    </div>
                    <div className="px-2 py-1.5 text-[10px] text-slate-400 bg-slate-900 truncate">{PAGE_LABELS[key]}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'theme' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-white">Website colour theme</h2>
                <p className="text-xs text-slate-400 mt-1">Pick a palette. The full website updates instantly — buttons, links, glows and charts.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {THEME_PRESETS.map((preset) => {
                  const selected = draft.theme.preset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setThemePreview(preset.id);
                        update((copy) => { copy.theme.preset = preset.id as ThemePreset; });
                      }}
                      className={`text-left p-4 rounded-2xl border transition-all ${
                        selected
                          ? 'border-purple-400 bg-purple-950/40 shadow-lg shadow-purple-900/30'
                          : 'border-slate-800 bg-slate-950/60 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white">{preset.name}</span>
                        {selected && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{preset.description}</p>
                      <div className="flex gap-1.5 mt-3">
                        {preset.swatch.map((color) => (
                          <span key={color} className="w-5 h-5 rounded-full border border-white/20" style={{ backgroundColor: color }} />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-400">
                Colour changes are a preview until you press <span className="text-white font-semibold">Publish Changes</span>.
              </div>
            </div>
          )}

          {tab === 'contact' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-white">Contact & footer</h2>
                <p className="text-xs text-slate-400 mt-1">These details appear on the contact page and public footer.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Owner / contact name"
                  value={draft.contact.ownerName}
                  onChange={(value) => update((copy) => { copy.contact.ownerName = value; })}
                />
                <Field
                  label="Display email"
                  type="email"
                  value={draft.contact.email}
                  onChange={(value) => update((copy) => { copy.contact.email = value; })}
                />
              </div>
              <TextArea
                label="Office address"
                value={draft.contact.address}
                onChange={(value) => update((copy) => { copy.contact.address = value; })}
              />
              <TextArea
                label="Footer description"
                rows={4}
                value={draft.footer.description}
                maxLength={500}
                onChange={(value) => update((copy) => { copy.footer.description = value; })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="System status text"
                  value={draft.footer.statusText}
                  onChange={(value) => update((copy) => { copy.footer.statusText = value; })}
                />
                <Field
                  label="Copyright line"
                  value={draft.footer.copyright}
                  onChange={(value) => update((copy) => { copy.footer.copyright = value; })}
                />
              </div>
              <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/25 text-xs text-purple-200 leading-relaxed">
                <strong className="text-white">Delivery rule:</strong> all contact forms, enquiries, orders and
                customer messages are always routed to <span className="font-mono">jaatlakshya496@gmail.com</span>,
                even if the display email above is changed.
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-slate-950/95 border border-purple-500/30 shadow-2xl backdrop-blur">
        <span className={`text-[11px] ${dirty ? 'text-amber-300' : 'text-slate-400'}`}>
          {dirty ? 'Unsaved changes' : 'All changes published'}
        </span>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Publish'}
        </button>
      </div>
    </div>
  );
}
