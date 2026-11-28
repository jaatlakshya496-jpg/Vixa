import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronDown, ChevronUp, HelpCircle, MessageSquare } from 'lucide-react';

export default function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How do I setup my online store on VYAPAARX?',
      a: 'Simply register for a free account, enter your store name, upload your product catalog with prices and photos, and your mobile store is instantly live at your store URL.'
    },
    {
      q: 'How are UPI and online payments processed?',
      a: 'VYAPAARX integrates seamlessly with top Indian payment gateways like Razorpay, Cashfree, and UPI QR codes, ensuring direct settlement to your bank account with zero platform commission.'
    },
    {
      q: 'Can I generate GST-compliant invoices?',
      a: 'Yes! Every order processed on VYAPAARX generates an automated GST-compliant tax invoice with HSN codes, tax breakdown, and your business GSTIN.'
    },
    {
      q: 'How does the AI Business Assistant work?',
      a: 'Our built-in AI assistant uses advanced models to generate product descriptions, analyze customer sales trends, and suggest optimal pricing strategies for your merchandise.'
    },
    {
      q: 'Is there a limit on products or orders?',
      a: 'Depending on your plan (Starter, Growth, or Enterprise), product limits range from 100 items to unlimited catalogs.'
    }
  ];

  const filteredFaqs = faqs.filter(f => f.q.toLowerCase().includes(searchQuery.toLowerCase()) || f.a.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center space-y-4">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-widest bg-purple-950/60 px-3.5 py-1.5 rounded-full border border-purple-500/30">Help & Support</span>
        <h1 className="text-4xl sm:text-5xl font-black text-white">How Can We Help You Today?</h1>
        <p className="text-slate-400 text-base max-w-xl mx-auto">Search our knowledge base for instant answers on store setup, payments, and AI tools.</p>
        
        <div className="relative max-w-xl mx-auto pt-4">
          <Search className="absolute left-4 top-1/2 translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search questions (e.g. GST, UPI, Inventory)..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-4 py-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 shadow-xl" 
          />
        </div>
      </div>

      <div className="space-y-4 max-w-3xl mx-auto">
        {filteredFaqs.map((faq, idx) => (
          <div key={idx} className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden transition-all">
            <button 
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors"
            >
              <span className="text-base font-bold text-white flex items-center gap-3">
                <HelpCircle className="w-5 h-5 text-purple-400 flex-shrink-0" /> {faq.q}
              </span>
              {openIdx === idx ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
            </button>
            {openIdx === idx && (
              <div className="px-6 pb-6 text-sm text-slate-400 leading-relaxed border-t border-slate-800/80 pt-4">
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-8 rounded-3xl bg-gradient-to-r from-purple-900/60 to-indigo-900/60 border border-purple-500/30 text-center space-y-4 max-w-3xl mx-auto">
        <h3 className="text-xl font-bold text-white">Still have questions?</h3>
        <p className="text-slate-300 text-xs">Our customer success team is available 24/7 via email at jaatlakshya496@gmail.com.</p>
        <Link to="/contact" className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-2.5 rounded-xl text-xs font-semibold shadow-lg">
          <MessageSquare className="w-4 h-4" /> Contact Support Team
        </Link>
      </div>
    </div>
  );
}
