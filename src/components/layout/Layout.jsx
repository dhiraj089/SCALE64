import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import WishlistDrawer from '../products/WishlistDrawer';
import VariantModal from '../products/VariantModal';
import { useStorefront } from '../../context/StorefrontContext';

export default function Layout() {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const {
    isWishlistOpen,
    setIsWishlistOpen,
    variantModalProduct,
    setVariantModalProduct,
  } = useStorefront();

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--color-warm-bg)] text-[var(--color-text-main)]">
      <Header />
      <main
        className={
          isHome
            ? 'flex-1 w-full pb-12'
            : 'flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16'
        }
      >
        <Outlet />
      </main>
      <Footer />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        onSelectProductForBag={(product) => setVariantModalProduct(product)}
      />

      {variantModalProduct && (
        <VariantModal
          key={variantModalProduct.id}
          product={variantModalProduct}
          onClose={() => setVariantModalProduct(null)}
        />
      )}
    </div>
  );
}
