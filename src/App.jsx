import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProductListing from './pages/ProductListing';
import ShoppingBag from './pages/ShoppingBag';
import Coupons from './pages/Coupons';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider } from './context/ToastContext';
import { StorefrontProvider } from './context/StorefrontContext';

export default function App() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  );
}
