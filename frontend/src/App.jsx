import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { GlobalLoader, IntroOverlay, ModalContainer, ScrollTopButton, ToastContainer } from './components/IntroAndChrome';

import HomePage from './pages/public/HomePage';
import CataloguePage from './pages/public/CataloguePage';
import ProductDetailsPage from './pages/public/ProductDetailsPage';
import { AboutPage, ContactPage, ServicesPage } from './pages/public/StaticPublicPages';

import LoginPage from './pages/admin/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import { ProductFormPage, ProductsListPage } from './pages/admin/ProductsPage';
import CategoriesPage from './pages/admin/CategoriesPage';
import { InventoryPage, PricingPage, StockHistoryPage } from './pages/admin/PricingAndInventoryPage';
import { OrderNewPage, SupplierOrdersPage } from './pages/admin/SupplierOrdersPage';
import { InvoicePreviewPage, PosBillingPage, SalesHistoryPage, SalesReturnPage } from './pages/admin/PosBillingPage';
import { RepairDetailsPage, RepairInvoicePage, RepairListPage, RepairNewPage } from './pages/admin/RepairsPage';
import { CustomerProfilePage, CustomersPage } from './pages/admin/CustomersPage';
import { EnquiriesPage, ExpensesPage, GuidePage, PaymentsPage, ReportsPage, SettingsPage } from './pages/admin/FinancePages';

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RequireAdmin({ children }) {
  const { token, loadingAdmin } = useApp();
  if (!token) return <Navigate to="/admin/login" replace />;
  if (loadingAdmin && !token) return <GlobalLoader active />;
  return children;
}

function AppRoutes() {
  const { loadingPublic } = useApp();
  return (
    <>
      <ScrollToTopOnRoute />
      <IntroOverlay />
      <GlobalLoader active={loadingPublic} />
      <div id="app-root">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<CataloguePage />} />
          <Route path="/category/:categoryId" element={<CataloguePage />} />
          <Route path="/product/:productId" element={<ProductDetailsPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          <Route path="/admin/login" element={<LoginPage />} />
          <Route path="/admin" element={<RequireAdmin><DashboardPage /></RequireAdmin>} />
          <Route path="/admin/products" element={<RequireAdmin><ProductsListPage /></RequireAdmin>} />
          <Route path="/admin/product-new" element={<RequireAdmin><ProductFormPage /></RequireAdmin>} />
          <Route path="/admin/product-edit/:id" element={<RequireAdmin><ProductFormPage /></RequireAdmin>} />
          <Route path="/admin/categories" element={<RequireAdmin><CategoriesPage /></RequireAdmin>} />
          <Route path="/admin/pricing" element={<RequireAdmin><PricingPage /></RequireAdmin>} />
          <Route path="/admin/inventory" element={<RequireAdmin><InventoryPage initialTab="all" /></RequireAdmin>} />
          <Route path="/admin/inventory-low" element={<RequireAdmin><InventoryPage initialTab="low" /></RequireAdmin>} />
          <Route path="/admin/stock-history" element={<RequireAdmin><StockHistoryPage /></RequireAdmin>} />
          <Route path="/admin/orders" element={<RequireAdmin><SupplierOrdersPage /></RequireAdmin>} />
          <Route path="/admin/order-new" element={<RequireAdmin><OrderNewPage /></RequireAdmin>} />
          <Route path="/admin/pos" element={<RequireAdmin><PosBillingPage /></RequireAdmin>} />
          <Route path="/admin/pos/:customerId" element={<RequireAdmin><PosBillingPage /></RequireAdmin>} />
          <Route path="/admin/invoice/:id" element={<RequireAdmin><InvoicePreviewPage /></RequireAdmin>} />
          <Route path="/admin/sales" element={<RequireAdmin><SalesHistoryPage /></RequireAdmin>} />
          <Route path="/admin/return/:id" element={<RequireAdmin><SalesReturnPage /></RequireAdmin>} />
          <Route path="/admin/repairs" element={<RequireAdmin><RepairListPage /></RequireAdmin>} />
          <Route path="/admin/repair-new" element={<RequireAdmin><RepairNewPage /></RequireAdmin>} />
          <Route path="/admin/repair-new/:customerId" element={<RequireAdmin><RepairNewPage /></RequireAdmin>} />
          <Route path="/admin/repair/:id" element={<RequireAdmin><RepairDetailsPage /></RequireAdmin>} />
          <Route path="/admin/repair-invoice/:id" element={<RequireAdmin><RepairInvoicePage /></RequireAdmin>} />
          <Route path="/admin/customers" element={<RequireAdmin><CustomersPage /></RequireAdmin>} />
          <Route path="/admin/customer/:id" element={<RequireAdmin><CustomerProfilePage /></RequireAdmin>} />
          <Route path="/admin/enquiries" element={<RequireAdmin><EnquiriesPage /></RequireAdmin>} />
          <Route path="/admin/payments" element={<RequireAdmin><PaymentsPage /></RequireAdmin>} />
          <Route path="/admin/expenses" element={<RequireAdmin><ExpensesPage /></RequireAdmin>} />
          <Route path="/admin/reports" element={<RequireAdmin><ReportsPage /></RequireAdmin>} />
          <Route path="/admin/guide" element={<RequireAdmin><GuidePage /></RequireAdmin>} />
          <Route path="/admin/settings" element={<RequireAdmin><SettingsPage /></RequireAdmin>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <ModalContainer />
      <ToastContainer />
      <ScrollTopButton />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}
