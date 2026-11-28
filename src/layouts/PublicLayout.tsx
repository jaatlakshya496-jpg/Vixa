import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, X, Mail, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isOwnerEmail } from '../lib/owner';
import WorkspaceProfileMenu from '../components/WorkspaceProfileMenu';

export default function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const { user } = useAuth();
  const isOwner = isOwnerEmail(user?.email);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#050B14] text-slate-100 font-sans selection:bg-purple-500 selection:text-white flex flex-col">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-900/80 via-indigo-900/80 to-purple-900/80 border-b border-purple-500/20 py-2 px-4 text-xs text-center font-medium text-purple-200">
        <span className="bg-purple-500 text-white text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider mr-2 font-bold">New v3.5</span>
        AI-Powered Business Management & Online Storefronts for Indian MSMEs. 
        <Link to="/register" className="underline ml-2 hover:text-white">Start Free Trial &rarr;</Link>
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-[#050B14]/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-violet-500 p-0.5 shadow-lg shadow-purple-500/30 group-hover:scale-105 transition-transform flex items-center justify-center">
              <div className="w-full h-full bg-[#050B14] rounded-[10px] flex items-center justify-center">
                <span className="text-xl font-black bg-gradient-to-r from-purple-400 to-indigo-300 bg-clip-text text-transparent">V</span>
              </div>
            </div>
            <div>
              <div className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-purple-300 bg-clip-text text-transparent">
                VYAPAARX
              </div>
              <div className="text-[10px] text-purple-400 font-medium tracking-widest uppercase">Smart Business. Simple Growth.</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/60 border border-slate-800/80 px-3 py-1.5 rounded-full shadow-inner">
            <Link to="/" className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${isActive('/') ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'}`}>Home</Link>
            <Link to="/features" className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${isActive('/features') ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'}`}>Features</Link>
            <Link to="/how-it-works" className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${isActive('/how-it-works') ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'}`}>How It Works</Link>
            <Link to="/pricing" className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${isActive('/pricing') ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'}`}>Pricing</Link>
            <Link to="/about" className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${isActive('/about') ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'}`}>About</Link>
            <Link to="/help" className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${isActive('/help') ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'}`}>Help</Link>
            <Link to="/contact" className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${isActive('/contact') ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'}`}>Contact</Link>
          </nav>

          {/* Right CTAs */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <WorkspaceProfileMenu compact />
            ) : (
              <div className="hidden lg:flex items-center gap-3">
                <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white px-3 py-2 transition-colors">
                  Login
                </Link>
                <Link to="/dashboard" className="text-xs bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-500/30 px-3 py-2 rounded-lg font-medium transition-colors">
                  Demo Dashboard
                </Link>
                <Link to="/register" className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2">
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#050B14] border-b border-slate-800 px-4 pt-2 pb-6 space-y-2 animate-fadeIn">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-900">Home</Link>
            <Link to="/features" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-900">Features</Link>
            <Link to="/how-it-works" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-900">How It Works</Link>
            <Link to="/pricing" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-900">Pricing</Link>
            <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-900">About Us</Link>
            <Link to="/help" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-900">Help Center</Link>
            <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-900">Contact</Link>
            <div className="pt-4 border-t border-slate-800 grid grid-cols-2 gap-2">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-center py-2.5 rounded-lg border border-slate-700 text-sm font-medium">Login</Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="text-center py-2.5 rounded-lg bg-purple-600 text-white text-sm font-semibold">Register</Link>
            </div>
            <div className="pt-2 space-y-2">
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block text-center py-2.5 rounded-lg bg-slate-900 border border-purple-500/30 text-purple-300 text-xs font-medium">Business Dashboard</Link>
              {isOwner && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="block text-center py-2.5 rounded-lg bg-indigo-950/60 border border-indigo-500/40 text-indigo-300 text-xs font-medium">Super Admin</Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#03070d] border-t border-slate-800/80 pt-16 pb-12 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 p-0.5 flex items-center justify-center">
                  <div className="w-full h-full bg-[#050B14] rounded-[10px] flex items-center justify-center">
                    <span className="text-lg font-black text-purple-400">V</span>
                  </div>
                </div>
                <span className="text-xl font-bold text-white tracking-tight">VYAPAARX</span>
              </div>
              <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
                The ultimate AI-powered business management platform designed specifically for Indian retailers, wholesalers, D2C brands, and MSMEs. Sell online, manage inventory, and grow faster.
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-purple-400" /> Bandra Kurla Complex, Mumbai, India</span>
                <a href="mailto:jaatlakshya496@gmail.com" className="flex items-center gap-1.5 hover:text-purple-300 transition-colors">
                  <Mail className="w-3.5 h-3.5 text-purple-400" /> jaatlakshya496@gmail.com
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Platform</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/features" className="hover:text-purple-400 transition-colors">Features & AI Tools</Link></li>
                <li><Link to="/how-it-works" className="hover:text-purple-400 transition-colors">How It Works</Link></li>
                <li><Link to="/pricing" className="hover:text-purple-400 transition-colors">Pricing Plans</Link></li>
                <li><Link to="/dashboard" className="hover:text-purple-400 transition-colors">Business Dashboard</Link></li>
                <li><Link to="/login?mode=create-profile" className="hover:text-purple-400 transition-colors">Customer Profile</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Resources</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/help" className="hover:text-purple-400 transition-colors">Help Center & FAQs</Link></li>
                <li><Link to="/about" className="hover:text-purple-400 transition-colors">About VYAPAARX</Link></li>
                <li><Link to="/contact" className="hover:text-purple-400 transition-colors">Contact Support</Link></li>
                <li><Link to="/help" className="hover:text-purple-400 transition-colors">Privacy Policy</Link></li>
                <li><Link to="/help" className="hover:text-purple-400 transition-colors">Terms of Service</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Get Started</h4>
              <p className="text-xs text-slate-400 mb-3">Join 25,000+ Indian businesses growing with VYAPAARX.</p>
              <Link to="/register" className="block text-center bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold py-2.5 px-4 rounded-xl shadow-md transition-all">
                Create Store Free
              </Link>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400">
            <p>&copy; {new Date().getFullYear()} VYAPAARX Technologies India Pvt. Ltd. All rights reserved.</p>
            <div className="flex items-center gap-6 mt-4 md:mt-0">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> All Systems Operational
              </span>
              <span>Made with ❤️ for Indian MSMEs</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
