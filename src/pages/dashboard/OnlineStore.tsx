import React, { useState, useEffect } from 'react';
import {
  Globe,
  Eye,
  Copy,
  Check,
  Smartphone,
  Palette,
  Package,
  CheckCircle2,
  X,
  Mail,
  Send,
  Plus,
  UserPlus,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { OWNER_EMAIL, syncEnquiryToSupabase } from '../../lib/supabaseEnquiries';
import ImageUploadField from '../../components/ImageUploadField';
import MediaPreview from '../../components/MediaPreview';

export default function OnlineStore() {
  const { activeStore, products, updateStoreSettings, refreshAll } = useStore();
  const [copied, setCopied] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [modalActionTab, setModalActionTab] = useState<'upload' | 'profile' | 'enquiry'>('upload');
  const [accentColor, setAccentColor] = useState<'purple' | 'indigo' | 'emerald' | 'amber'>('purple');
  const [headline, setHeadline] = useState('Quality Products Direct From Our Store');
  const [supportEmail, setSupportEmail] = useState('jaatlakshya496@gmail.com');

  const [enquiryForm, setEnquiryForm] = useState({ name: '', email: '', message: '' });
  const [enquirySent, setEnquirySent] = useState(false);
  const [enquirySending, setEnquirySending] = useState(false);

  const [custProductForm, setCustProductForm] = useState({
    name: '',
    price: 499,
    stock: 20,
    category: 'Apparel & Fashion',
    image: '',
    uploaderName: '',
    uploaderEmail: '',
  });
  const [custProductSaving, setCustProductSaving] = useState(false);
  const [custProductStatus, setCustProductStatus] = useState<string | null>(null);

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    city: '',
    phone: '',
    avatarUrl: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileStatus, setProfileStatus] = useState<string | null>(null);

  useEffect(() => {
    if (activeStore) {
      setSupportEmail(activeStore.email || 'jaatlakshya496@gmail.com');
    }
  }, [activeStore]);

  const storeSlug = activeStore?.storeSlug || 'vyapaarx-merchant-store';
  const storeName = activeStore?.businessName || 'VYAPAARX Merchant Store';
  const storeUrl = `https://vyapaarx.shop/${storeSlug}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveTheme = async () => {
    if (!activeStore) return;
    await updateStoreSettings(activeStore.id, {
      businessName: storeName,
      email: supportEmail.trim() || 'jaatlakshya496@gmail.com',
      phone: '',
    });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  const handleStorefrontEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enquirySending) return;
    setEnquirySending(true);
    const id = `enq-store-${Date.now()}`;
    try {
      const supa = await syncEnquiryToSupabase({
        id,
        eventType: 'storefront_enquiry',
        senderName: enquiryForm.name.trim(),
        senderEmail: enquiryForm.email.trim(),
        subject: `Storefront Enquiry: ${storeName}`,
        message: enquiryForm.message.trim(),
        recipientEmail: OWNER_EMAIL,
        metadata: { storeName, storeSlug },
      });

      await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          eventType: 'storefront_enquiry',
          senderName: enquiryForm.name.trim(),
          senderEmail: enquiryForm.email.trim(),
          subject: `Storefront Enquiry: ${storeName}`,
          message: enquiryForm.message.trim(),
          metadata: { storeName, storeSlug },
          clientSupabaseSynced: supa.synced,
        }),
      });
      setEnquirySent(true);
      setEnquiryForm({ name: '', email: '', message: '' });
      setTimeout(() => setEnquirySent(false), 4000);
    } finally {
      setEnquirySending(false);
    }
  };

  const handleCustomerProductUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (custProductSaving) return;
    setCustProductSaving(true);
    setCustProductStatus(null);
    try {
      const res = await fetch('/api/customer-portal/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...custProductForm,
          storeSlug,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'Failed to upload product.');
      setCustProductStatus(`Product "${custProductForm.name}" uploaded to storefront!`);
      setCustProductForm({
        name: '',
        price: 499,
        stock: 20,
        category: 'Apparel & Fashion',
        image: '',
        uploaderName: '',
        uploaderEmail: '',
      });
      await refreshAll();
    } catch (err) {
      setCustProductStatus(err instanceof Error ? err.message : 'Unable to upload product.');
    } finally {
      setCustProductSaving(false);
    }
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profileSaving) return;
    setProfileSaving(true);
    setProfileStatus(null);
    try {
      const res = await fetch('/api/customer-portal/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...profileForm,
          storeSlug,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'Failed to create customer profile.');
      setProfileStatus(`Customer profile active for ${profileForm.name}!`);
      setProfileForm({ name: '', email: '', city: '', phone: '', avatarUrl: '' });
      await refreshAll();
    } catch (err) {
      setProfileStatus(err instanceof Error ? err.message : 'Unable to create profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const bannerClasses: Record<typeof accentColor, string> = {
    purple: 'from-purple-950/60 to-indigo-950/60 border-purple-500/20',
    indigo: 'from-indigo-950/60 to-blue-950/60 border-indigo-500/20',
    emerald: 'from-emerald-950/60 to-teal-950/60 border-emerald-500/20',
    amber: 'from-amber-950/60 to-orange-950/60 border-amber-500/20',
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Storefront Builder</span>
          <h1 className="text-2xl font-black text-white">My Online Store</h1>
          <p className="text-xs text-slate-400">Manage your storefront URL, customer theme, photo product uploads, and customer profile access.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowPreviewModal(true)}
            className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2"
          >
            <Eye className="w-4 h-4" /> View Live Store
          </button>
        </div>
      </div>

      {/* URL Banner */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-400">Your Public Store Link</div>
            <div className="text-sm font-mono font-bold text-purple-300">{storeUrl}</div>
          </div>
        </div>
        <button onClick={handleCopy} className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all border border-slate-700">
          {copied ? <><Check className="w-4 h-4 text-emerald-400" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Store Link</>}
        </button>
      </div>

      {/* Theme & Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Palette className="w-4 h-4 text-purple-400" /> Store Theme Customization
            </h3>
            {savedMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Storefront contact updated!
              </div>
            )}
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 mb-1 block">Store Accent Color</label>
                <div className="flex items-center gap-3">
                  {(['purple', 'indigo', 'emerald', 'amber'] as const).map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={`Select ${color} accent`}
                      onClick={() => setAccentColor(color)}
                      className={`w-8 h-8 rounded-full transition-all ${
                        color === 'purple'
                          ? 'bg-purple-600'
                          : color === 'indigo'
                          ? 'bg-indigo-600'
                          : color === 'emerald'
                          ? 'bg-emerald-600'
                          : 'bg-amber-600'
                      } ${accentColor === color ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'}`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="text-slate-400 mb-1 block">Hero Banner Headline</label>
                <input
                  type="text"
                  value={headline}
                  onChange={e => setHeadline(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="text-slate-400 mb-1 block">Order Contact Email</label>
                <input
                  type="email"
                  value={supportEmail}
                  onChange={e => setSupportEmail(e.target.value)}
                  placeholder="jaatlakshya496@gmail.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveTheme}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white py-2.5 rounded-xl font-semibold text-xs shadow-md"
              >
                Save Store Settings
              </button>
            </div>
          </div>
        </div>

        {/* Live Preview Showcase */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <h3 className="text-base font-bold text-white">Live Customer Store Preview</h3>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Smartphone className="w-4 h-4 text-purple-400" /> Mobile View
            </div>
          </div>

          <div className="bg-[#03060b] p-6 rounded-2xl border border-slate-800 space-y-6">
            <div className={`text-center space-y-2 py-6 bg-gradient-to-r rounded-2xl border ${bannerClasses[accentColor]}`}>
              <h2 className="text-xl font-black text-white">{storeName}</h2>
              <p className="text-xs text-slate-300">{headline}</p>
            </div>

            {products.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                <Package className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs font-semibold text-slate-300">No products published yet</p>
                <p className="text-[11px] text-slate-400">Click "View Live Store" to upload products with pictures or add items in Products Management.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {products.slice(0, 4).map((p) => (
                  <div key={p.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <MediaPreview src={p.image} alt={p.name} className="w-full h-28 object-cover rounded-lg" />
                    <div className="text-xs font-bold text-white truncate">{p.name}</div>
                    <div className="text-xs text-purple-300 font-semibold">₹{p.price.toLocaleString('en-IN')}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showPreviewModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-[#050B14] border border-slate-800 rounded-3xl p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="text-sm font-bold text-white">{storeName} — Customer Portal & Live Preview</div>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className={`text-center space-y-2 py-6 bg-gradient-to-r rounded-2xl border ${bannerClasses[accentColor]}`}>
              <h2 className="text-2xl font-black text-white">{storeName}</h2>
              <p className="text-xs text-slate-300">{headline}</p>
            </div>

            {products.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                <Package className="w-9 h-9 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-white">Your storefront catalog is empty</p>
                <p className="text-xs text-slate-400">Upload a product picture below to list your first item.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {products.map((p) => (
                  <div key={p.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                    <MediaPreview src={p.image} alt={p.name} className="w-full h-36 object-cover rounded-xl" />
                    <div className="text-sm font-bold text-white">{p.name}</div>
                    <div className="text-xs text-slate-400">{p.category}</div>
                    <div className="text-sm font-black text-purple-300">₹{p.price.toLocaleString('en-IN')}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Customer Access Tabs: Upload Product Media / Create Profile / Send Enquiry */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
                <button
                  type="button"
                  onClick={() => setModalActionTab('upload')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                    modalActionTab === 'upload'
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-950 text-slate-300 border border-slate-800'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" /> Upload Product (Pic / Video)
                </button>
                <button
                  type="button"
                  onClick={() => setModalActionTab('profile')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                    modalActionTab === 'profile'
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-950 text-slate-300 border border-slate-800'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" /> Create a New Profile
                </button>
                <button
                  type="button"
                  onClick={() => setModalActionTab('enquiry')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                    modalActionTab === 'enquiry'
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-950 text-slate-300 border border-slate-800'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" /> Send Enquiry
                </button>
              </div>

              {modalActionTab === 'upload' && (
                <form onSubmit={handleCustomerProductUpload} className="space-y-3 text-xs">
                  {custProductStatus && (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                      {custProductStatus}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Product Name"
                      value={custProductForm.name}
                      onChange={(e) => setCustProductForm({ ...custProductForm, name: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                    <input
                      type="number"
                      min={1}
                      required
                      placeholder="Price (₹)"
                      value={custProductForm.price}
                      onChange={(e) => setCustProductForm({ ...custProductForm, price: Number(e.target.value) })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={custProductForm.uploaderName}
                      onChange={(e) => setCustProductForm({ ...custProductForm, uploaderName: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                    <input
                      type="email"
                      placeholder="Your Email"
                      value={custProductForm.uploaderEmail}
                      onChange={(e) => setCustProductForm({ ...custProductForm, uploaderEmail: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <ImageUploadField
                    label="Upload Product Photo or Video"
                    value={custProductForm.image}
                    onChange={(url) => setCustProductForm({ ...custProductForm, image: url })}
                    compact
                  />
                  <button
                    type="submit"
                    disabled={custProductSaving}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold disabled:opacity-50"
                  >
                    {custProductSaving ? 'Uploading...' : 'Publish Product with Media'}
                  </button>
                </form>
              )}

              {modalActionTab === 'profile' && (
                <form onSubmit={handleCreateProfile} className="space-y-3 text-xs">
                  {profileStatus && (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                      {profileStatus}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Email Address"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="City"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                    <input
                      type="text"
                      placeholder="Optional Contact Info"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <ImageUploadField
                    label="Profile Photo (Optional)"
                    value={profileForm.avatarUrl}
                    onChange={(url) => setProfileForm({ ...profileForm, avatarUrl: url })}
                    compact
                  />
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold disabled:opacity-50"
                  >
                    {profileSaving ? 'Creating...' : 'Create a New Profile'}
                  </button>
                </form>
              )}

              {modalActionTab === 'enquiry' && (
                <>
                  {enquirySent ? (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" /> Storefront enquiry sent to {OWNER_EMAIL}!
                    </div>
                  ) : (
                    <form onSubmit={handleStorefrontEnquiry} className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Your Name"
                          value={enquiryForm.name}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                          className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                        />
                        <input
                          type="email"
                          required
                          placeholder="Your Email"
                          value={enquiryForm.email}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                          className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                        />
                      </div>
                      <textarea
                        rows={2}
                        required
                        placeholder="Ask about pricing, bulk orders, or delivery..."
                        value={enquiryForm.message}
                        onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                      />
                      <button
                        type="submit"
                        disabled={enquirySending}
                        className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {enquirySending ? 'Sending...' : 'Send Enquiry'}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
