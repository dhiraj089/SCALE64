import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import BrandWordmark from '../common/BrandWordmark';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useStorefront } from '../../context/StorefrontContext';
import { CATEGORY_TABS } from '../../utils/productFilters';

const PRIMARY_NAV = [
  { id: 'all', label: 'Shop all' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'motorsport', label: 'Motorsport' },
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { totalItemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const {
    searchQuery,
    setSearchQuery,
    navCollection,
    selectNavCollection,
    selectCategoryTab,
    setIsWishlistOpen,
    resetAllFilters,
  } = useStorefront();

  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (mode) => {
    if (mode === 'all') {
      resetAllFilters();
    } else {
      selectNavCollection(mode);
    }
    setMobileMenuOpen(false);
    if (!isHome) {
      navigate('/');
    } else {
      const collectionEl = document.getElementById('collection-section');
      if (collectionEl && mode !== 'all') {
        collectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchQuery(value);
    if (!isHome) {
      navigate('/');
    }
  };

  const handleLogoClick = () => {
    resetAllFilters();
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--color-warm-bg)] border-b border-[var(--color-border)]">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Desktop & Mobile Top Row */}
        <div className="flex items-center justify-between h-14 sm:h-16 gap-3 lg:gap-6">
          {/* Mobile: Hamburger Menu */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex items-center justify-center w-11 h-11 -ml-2 text-[var(--color-primary-navy)] hover:text-[var(--color-racing-red)] transition-colors rounded-[4px]"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Left Group (Desktop): Logo + Divider + Primary Nav */}
          <div className="flex items-center gap-5 lg:gap-6">
            <Link
              to="/"
              onClick={handleLogoClick}
              className="inline-flex items-center min-h-[44px]"
              aria-label="SCALE64 Home"
            >
              <BrandWordmark className="text-[1.75rem] sm:text-[2rem] tracking-wide" />
            </Link>

            <span
              className="hidden lg:block h-6 w-px bg-[var(--color-border)]"
              aria-hidden="true"
            />

            <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
              {PRIMARY_NAV.map((item) => {
                const isActive = isHome && navCollection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative inline-flex items-center min-h-[44px] text-[15px] font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[var(--color-racing-red)]'
                        : 'text-[var(--color-primary-navy)] hover:text-[var(--color-racing-red)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        className="absolute bottom-2 left-0 right-0 h-[2px] bg-[var(--color-racing-red)]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Group: Desktop Search + Wishlist + Bag */}
          <div className="flex items-center gap-1 sm:gap-3">
            {/* Desktop Search */}
            <div className="hidden lg:flex items-center relative w-64 xl:w-72">
              <label htmlFor="desktop-search-input" className="sr-only">
                Search diecast models
              </label>
              <Search
                className="w-4 h-4 text-[var(--color-text-secondary)] absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="desktop-search-input"
                type="search"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search diecast models..."
                className="w-full h-10 pl-9 pr-8 text-sm bg-[var(--color-white)]/80 border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)] placeholder:text-[var(--color-text-secondary)] focus:bg-[var(--color-white)] focus:border-[var(--color-primary-navy)] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 p-1 text-[var(--color-text-secondary)] hover:text-[var(--color-primary-navy)]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              aria-label={`Open wishlist (${wishlistCount} saved)`}
              className="relative inline-flex items-center justify-center w-11 h-11 text-[var(--color-primary-navy)] hover:text-[var(--color-racing-red)] transition-colors rounded-[4px] cursor-pointer"
            >
              <Heart className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[var(--color-primary-navy)] text-[var(--color-white)] text-[10px] font-bold flex items-center justify-center leading-none">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Bag Link */}
            <Link
              to="/bag"
              aria-label={`Shopping bag (${totalItemCount} items)`}
              className="relative inline-flex items-center justify-center w-11 h-11 -mr-1.5 sm:mr-0 text-[var(--color-primary-navy)] hover:text-[var(--color-racing-red)] transition-colors rounded-[4px]"
            >
              <ShoppingBag className="w-[22px] h-[22px]" strokeWidth={1.75} aria-hidden="true" />
              <span
                aria-live="polite"
                className="absolute top-1.5 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--color-racing-red)] text-[var(--color-white)] text-[10px] font-bold flex items-center justify-center leading-none"
              >
                {totalItemCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Full-Width Search Row */}
        <div className="lg:hidden pb-3 pt-0.5">
          <div className="relative w-full">
            <label htmlFor="mobile-search-input" className="sr-only">
              Search diecast models
            </label>
            <Search
              className="w-4 h-4 text-[var(--color-text-secondary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="mobile-search-input"
              type="search"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search diecast models..."
              className="w-full h-10 pl-9 pr-8 text-sm bg-[var(--color-white)]/85 border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)] placeholder:text-[var(--color-text-secondary)] focus:bg-[var(--color-white)] focus:border-[var(--color-primary-navy)] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[var(--color-text-secondary)] hover:text-[var(--color-primary-navy)]"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-[var(--color-primary-navy)]/40"
          />
          <div
            id="mobile-nav-drawer"
            className="relative z-10 w-72 max-w-[85vw] bg-[var(--color-warm-bg)] h-full border-r border-[var(--color-border)] flex flex-col shadow-xl"
          >
            <div className="flex items-center justify-between px-4 h-14 border-b border-[var(--color-border)]">
              <BrandWordmark className="text-2xl" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="inline-flex items-center justify-center w-10 h-10 text-[var(--color-primary-navy)] hover:text-[var(--color-racing-red)]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2">
                  Collections
                </p>
                <nav className="flex flex-col space-y-1" aria-label="Mobile primary navigation">
                  {PRIMARY_NAV.map((item) => {
                    const isActive = isHome && navCollection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`flex items-center justify-between min-h-[44px] px-3 rounded-[4px] text-left text-sm font-semibold transition-colors ${
                          isActive
                            ? 'bg-[var(--color-racing-red)]/10 text-[var(--color-racing-red)]'
                            : 'text-[var(--color-primary-navy)] hover:bg-black/5'
                        }`}
                      >
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="border-t border-[var(--color-border)] pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2">
                  Categories
                </p>
                <div className="flex flex-col space-y-1">
                  {CATEGORY_TABS.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        selectCategoryTab(category);
                        setMobileMenuOpen(false);
                        if (!isHome) navigate('/');
                      }}
                      className="flex items-center min-h-[40px] px-3 rounded-[4px] text-left text-sm text-[var(--color-primary-navy)] hover:bg-black/5 transition-colors"
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[var(--color-border)] space-y-2">
              <Link
                to="/bag"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full h-11 rounded-[4px] bg-[var(--color-primary-navy)] text-[var(--color-white)] text-sm font-semibold"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>View Bag ({totalItemCount})</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
