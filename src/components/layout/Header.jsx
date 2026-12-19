import { Link, NavLink } from 'react-router-dom';
import BrandWordmark from '../common/BrandWordmark';

const NAV_LINKS = [
  { to: '/', label: 'Catalogue', end: true },
  { to: '/bag', label: 'Bag' },
  { to: '/coupons', label: 'Coupons' },
  { to: '/checkout', label: 'Checkout' },
  { to: '/success', label: 'Success' },
];

export default function Header() {
  return (
    <header className="w-full bg-[var(--color-white)] border-b border-[var(--color-border)]">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center min-h-[44px] pr-2"
          aria-label="SCALE64 Home"
        >
          <BrandWordmark />
        </Link>

        <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-1 sm:gap-2">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `inline-flex items-center justify-center min-h-[44px] px-3 text-sm font-medium transition-colors border-b-2 ${
                  isActive
                    ? 'border-[var(--color-racing-red)] text-[var(--color-primary-navy)]'
                    : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-primary-navy)]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
