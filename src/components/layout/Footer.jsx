import { useLocation } from 'react-router-dom';

export default function Footer() {
  const location = useLocation();
  const hasMobileStickyBar = location.pathname === '/checkout';

  return (
    <footer
      className={`w-full bg-[var(--color-warm-bg)] border-t border-[var(--color-border)] mt-auto ${
        hasMobileStickyBar ? 'pb-[76px] lg:pb-0' : ''
      }`}
    >
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 text-center">
        <p className="text-sm font-medium text-[var(--color-primary-navy)]">
          Made with ❤️ by Dhiraj Jadhav
        </p>
      </div>
    </footer>
  );
}
