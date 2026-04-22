import { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PhoneAuthProvider } from './context/PhoneAuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import AdminOrdersDashboard from './pages/AdminOrdersDashboard';
import AdminAnalyticsDashboard from './pages/AdminAnalyticsDashboard';
import PhoneLogin from './pages/PhoneLogin';
import AccountCreation from './pages/AccountCreation';
import UserProfile from './pages/UserProfile';
import OrderHistory from './pages/OrderHistory';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmed from './pages/OrderConfirmed';
import TermsAndConditions from './pages/TermsAndConditions';
import PrivacyPolicy from './pages/PrivacyPolicy';
import FAQ from './pages/FAQ';
import Feedback from './pages/Feedback';
import { Toaster } from 'react-hot-toast';
import './index.css';

function PageViewTracker() {
  const location = useLocation();
  const isFirstLoad = useRef(true);

  useEffect(() => {
    // Skip the first render — index.html gtag('config') already fires the initial page_view
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      return;
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_path: location.pathname + location.search,
        page_title: document.title,
      });
    }
  }, [location]);

  return null;
}

function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/admin/login" />;
}

function App() {
  return (
    <BrowserRouter>
      <PageViewTracker />
      <AuthProvider>
        <PhoneAuthProvider>
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#2d3b2d',
                color: '#fff',
                borderRadius: '12px',
                padding: '12px 16px',
                fontSize: '14px',
              },
              success: {
                iconTheme: { primary: '#a3b899', secondary: '#fff' },
              },
              error: {
                style: { background: '#c0392b' },
              },
            }}
          />
          <Routes>
            {/* Customer Routes */}
            <Route path="/" element={<Home />} />
            
            {/* Phone Authentication Routes */}
            <Route path="/login" element={<PhoneLogin />} />
            <Route path="/create-account" element={<AccountCreation />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <UserProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <OrderHistory />
                </ProtectedRoute>
              }
            />

            {/* Checkout & Order Confirmation */}
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-confirmed" element={<OrderConfirmed />} />

            {/* Legal & Info Pages */}
            <Route path="/terms" element={<TermsAndConditions />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/feedback" element={<Feedback />} />

            {/* Admin Routes (Legacy) */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedAdminRoute>
                  <AdminDashboard />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/products"
              element={
                <ProtectedAdminRoute>
                  <AdminProducts />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedAdminRoute>
                  <AdminOrdersDashboard />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedAdminRoute>
                  <AdminAnalyticsDashboard />
                </ProtectedAdminRoute>
              }
            />

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PhoneAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
