import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Target, Users, Award, Heart, ArrowRight } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-widest bg-purple-950/60 px-3.5 py-1.5 rounded-full border border-purple-500/30">About VYAPAARX</span>
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight">Empowering India's Digital Commerce Evolution</h1>
        <p className="text-slate-400 text-lg leading-relaxed">
          VYAPAARX is built with a singular mission: to provide Indian small businesses, local retailers, wholesalers, and D2C brands with world-class enterprise technology at a fraction of the cost.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Founded In', val: '2025' },
          { label: 'Merchant MSMEs', val: '25,000+' },
          { label: 'Indian Cities', val: '450+' },
          { label: 'Team Members', val: '120+' },
        ].map((stat, idx) => (
          <div key={idx} className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
            <div className="text-3xl sm:text-4xl font-black text-white mb-1">{stat.val}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Vision & Mission */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="p-8 rounded-3xl bg-gradient-to-br from-purple-950/40 via-slate-900 to-[#050B14] border border-purple-500/30 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-white">Our Vision</h3>
          <p className="text-slate-300 text-sm leading-relaxed">
            To bridge the technology gap for over 65 million Indian MSMEs by delivering lightning-fast, intuitive AI-driven tools that simplify inventory, sales, GST billing, and customer relationships.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-gradient-to-br from-indigo-950/40 via-slate-900 to-[#050B14] border border-indigo-500/30 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-white">Our Commitment</h3>
          <p className="text-slate-300 text-sm leading-relaxed">
            We believe that every local shopkeeper in Mumbai, Delhi, Bengaluru, or Tier-2/Tier-3 towns deserves enterprise-grade security, instant UPI settlements, and 24/7 AI business assistance.
          </p>
        </div>
      </div>

      {/* Leadership Team */}
      <div className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-black text-white mb-2">Leadership Team</h2>
          <p className="text-slate-400 text-sm">Passionate technologists and commerce experts building India's digital future.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {[
            { name: 'Lakshya Malik', role: 'Founder & CEO', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80' },
            { name: 'Neha Verma', role: 'Chief Technology Officer', img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80' },
            { name: 'Siddharth Rao', role: 'Head of Merchant Success', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80' },
          ].map((member, idx) => (
            <div key={idx} className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 text-center space-y-4">
              <img src={member.img} alt={member.name} className="w-24 h-24 rounded-full mx-auto object-cover border-2 border-purple-500/40 shadow-xl" />
              <div>
                <h4 className="text-lg font-bold text-white">{member.name}</h4>
                <div className="text-xs text-purple-400 font-medium">{member.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="p-10 rounded-3xl bg-gradient-to-r from-purple-900 to-indigo-900 text-center space-y-4 border border-purple-500/30">
        <h3 className="text-2xl sm:text-3xl font-black text-white">Join the VYAPAARX Revolution</h3>
        <p className="text-slate-200 text-sm max-w-xl mx-auto">Start your digital transformation today with India's most advanced business platform.</p>
        <Link to="/register" className="inline-flex items-center gap-2 bg-white text-purple-950 px-6 py-3 rounded-xl font-bold text-sm hover:bg-purple-50 transition-colors shadow-lg">
          Create Your Store Now <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
