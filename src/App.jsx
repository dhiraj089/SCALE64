import { useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Scale64Intro, {
  Scale64IntroBoundary,
} from './components/common/Scale64Intro';
import ProductListing from './pages/ProductListing';
import ShoppingBag from './pages/ShoppingBag';
import Coupons from './pages/Coupons';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider } from './context/ToastContext';
import { StorefrontProvider } from './context/StorefrontContext';

function getInitialIntroVisibility() {
  try {
    if (typeof window === 'undefined') return false;
    if (window.location.pathname !== '/') return false;
    return !window.sessionStorage.getItem('s64_intro_seen');
  } catch {
    return false;
  }
}

export default function App() {
  const [showIntro, setShowIntro] = useState(getInitialIntroVisibility);
  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  return (
    <BrowserRouter>
      <div
        className="flex-1 flex flex-col min-h-dvh"
        inert={showIntro || undefined}
        aria-hidden={showIntro || undefined}
      >
        <ToastProvider>
          <CartProvider>
            <WishlistProvider>
              <StorefrontProvider>
                <Routes>
                  <Route element={<Layout />}>
                    <Route path="/" element={<ProductListing />} />
                    <Route path="/bag" element={<ShoppingBag />} />
                    <Route path="/coupons" element={<Coupons />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/success" element={<OrderSuccess />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Route>
                </Routes>
              </StorefrontProvider>
            </WishlistProvider>
          </CartProvider>
        </ToastProvider>
      </div>

      {showIntro && (
        <Scale64IntroBoundary onComplete={handleIntroComplete}>
          <Scale64Intro onComplete={handleIntroComplete} />
        </Scale64IntroBoundary>
      )}
    </BrowserRouter>
  );
}
