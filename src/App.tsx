/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SupabaseProvider } from './context/SupabaseContext';
import { AuthProvider } from './context/AuthContext';
import { SiteContentProvider } from './context/SiteContentContext';
import { StoreProvider } from './context/StoreContext';
import ErrorBoundary from './components/ErrorBoundary';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import Features from './pages/public/Features';
import HowItWorks from './pages/public/HowItWorks';
import Pricing from './pages/public/Pricing';
import Contact from './pages/public/Contact';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import HelpCenter from './pages/public/HelpCenter';

// Business Dashboard Pages
import DashboardOverview from './pages/dashboard/Overview';
import OnlineStore from './pages/dashboard/OnlineStore';
import ProductsManagement from './pages/dashboard/Products';
import InventoryManagement from './pages/dashboard/Inventory';
import OrdersManagement from './pages/dashboard/Orders';
import CustomersCrm from './pages/dashboard/Customers';
import SalesReports from './pages/dashboard/Reports';
import AiAssistant from './pages/dashboard/AiAssistant';
import MarketingTools from './pages/dashboard/Marketing';
import BillingSubscription from './pages/dashboard/Billing';
import StoreSettings from './pages/dashboard/Settings';
import EnquiriesInbox from './pages/dashboard/Enquiries';

// Business Analytics Pages (11 individual pages)
import AnalyticsOverview from './pages/dashboard/analytics/AnalyticsOverview';
import CustomerAnalytics from './pages/dashboard/analytics/CustomerAnalytics';
import CustomerEngagement from './pages/dashboard/analytics/CustomerEngagement';
import WebsiteTraffic from './pages/dashboard/analytics/WebsiteTraffic';
import ProductPerformance from './pages/dashboard/analytics/ProductPerformance';
import SalesAnalytics from './pages/dashboard/analytics/SalesAnalytics';
import OrderAnalytics from './pages/dashboard/analytics/OrderAnalytics';
import ConversionAnalytics from './pages/dashboard/analytics/ConversionAnalytics';
import CustomerRetention from './pages/dashboard/analytics/CustomerRetention';
import MarketingPerformance from './pages/dashboard/analytics/MarketingPerformance';
import ReportsExport from './pages/dashboard/analytics/ReportsExport';

// Super Admin Pages
import AdminOverview from './pages/admin/AdminOverview';
import TotalUsers from './pages/admin/TotalUsers';
import BusinessAccounts from './pages/admin/BusinessAccounts';
import SubscriptionsMgmt from './pages/admin/Subscriptions';
import RevenueAnalytics from './pages/admin/RevenueAnalytics';
import UserManagement from './pages/admin/UserManagement';
import BusinessVerification from './pages/admin/BusinessVerification';
import SupportTickets from './pages/admin/SupportTickets';
import AdminReports from './pages/admin/AdminReports';
import PlatformSettings from './pages/admin/PlatformSettings';
import AuditLogs from './pages/admin/AuditLogs';
import SiteContentManager from './pages/admin/SiteContentManager';

export default function App() {
  return (
    <ErrorBoundary>
      <SupabaseProvider>
        <AuthProvider>
          <SiteContentProvider>
            <StoreProvider>
              <BrowserRouter>
              <Routes>
                {/* Public Website Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/features" element={<Features />} />
                  <Route path="/how-it-works" element={<HowItWorks />} />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/help" element={<HelpCenter />} />
                  <Route path="*" element={<Home />} />
                </Route>

                {/* Business Dashboard Routes */}
                <Route element={<DashboardLayout />}>
                  <Route path="/dashboard" element={<DashboardOverview />} />
                  <Route path="/dashboard/store" element={<OnlineStore />} />
                  <Route path="/dashboard/products" element={<ProductsManagement />} />
                  <Route path="/dashboard/inventory" element={<InventoryManagement />} />
                  <Route path="/dashboard/orders" element={<OrdersManagement />} />
                  <Route path="/dashboard/customers" element={<CustomersCrm />} />
                  <Route path="/dashboard/reports" element={<SalesReports />} />
                  <Route path="/dashboard/ai-assistant" element={<AiAssistant />} />
                  <Route path="/dashboard/marketing" element={<MarketingTools />} />
                  <Route path="/dashboard/billing" element={<BillingSubscription />} />
                  <Route path="/dashboard/settings" element={<StoreSettings />} />
                  <Route path="/dashboard/enquiries" element={<EnquiriesInbox />} />

                  {/* Business Analytics 11 Individual Pages */}
                  <Route path="/dashboard/analytics" element={<AnalyticsOverview />} />
                  <Route path="/dashboard/analytics/customer" element={<CustomerAnalytics />} />
                  <Route path="/dashboard/analytics/engagement" element={<CustomerEngagement />} />
                  <Route path="/dashboard/analytics/traffic" element={<WebsiteTraffic />} />
                  <Route path="/dashboard/analytics/products" element={<ProductPerformance />} />
                  <Route path="/dashboard/analytics/sales" element={<SalesAnalytics />} />
                  <Route path="/dashboard/analytics/orders" element={<OrderAnalytics />} />
                  <Route path="/dashboard/analytics/conversion" element={<ConversionAnalytics />} />
                  <Route path="/dashboard/analytics/retention" element={<CustomerRetention />} />
                  <Route path="/dashboard/analytics/marketing" element={<MarketingPerformance />} />
                  <Route path="/dashboard/analytics/reports" element={<ReportsExport />} />
                </Route>

                {/* Super Admin Panel Routes */}
                <Route element={<AdminLayout />}>
                  <Route path="/admin" element={<AdminOverview />} />
                  <Route path="/admin/users" element={<TotalUsers />} />
                  <Route path="/admin/businesses" element={<BusinessAccounts />} />
                  <Route path="/admin/subscriptions" element={<SubscriptionsMgmt />} />
                  <Route path="/admin/revenue" element={<RevenueAnalytics />} />
                  <Route path="/admin/user-management" element={<UserManagement />} />
                  <Route path="/admin/verification" element={<BusinessVerification />} />
                  <Route path="/admin/support" element={<SupportTickets />} />
                  <Route path="/admin/reports" element={<AdminReports />} />
                  <Route path="/admin/settings" element={<PlatformSettings />} />
                  <Route path="/admin/content" element={<SiteContentManager />} />
                  <Route path="/admin/audit-logs" element={<AuditLogs />} />
                </Route>
              </Routes>
                  </BrowserRouter>
            </StoreProvider>
          </SiteContentProvider>
        </AuthProvider>
      </SupabaseProvider>
    </ErrorBoundary>
  );
}
