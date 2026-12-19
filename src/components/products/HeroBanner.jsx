import { ArrowUpRight } from 'lucide-react';

export default function HeroBanner({ onShopPair }) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative w-full overflow-hidden border-b border-[var(--color-border)] bg-[#EAE2D6]"
    >
      {/* Desktop Hero Layout */}
      <div className="hidden md:block relative w-full h-[360px] lg:h-[420px] xl:h-[450px]">
        <img
          src="/images/banners/hero-desktop.jpg"
          alt="1:64 scale silver Mercedes-Benz 300 SL Gullwing with open doors beside a red Ferrari F40 in a sunlit ivory studio"
          className="absolute inset-0 w-full h-full object-cover object-right lg:object-center select-none"
          fetchPriority="high"
        />
        {/* Subtle left readability veil preserving warm ivory studio tone */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#EDE6DA]/92 via-[#EDE6DA]/45 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 h-full w-full max-w-[1440px] mx-auto px-6 lg:px-10 flex items-center">
          <div className="max-w-md space-y-3">
            <p className="text-xs lg:text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--color-racing-red)]">
              COLLECTOR SERIES 01
            </p>
            <h1
              id="hero-heading"
              className="text-5xl lg:text-[4.25rem] font-extrabold leading-[0.95] tracking-tight text-[var(--color-primary-navy)]"
            >
              Then &amp; Now
            </h1>
            <div className="pt-2">
              <button
                type="button"
                onClick={onShopPair}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-racing-red)] hover:bg-[#A60D12] text-[var(--color-white)] text-sm font-semibold rounded-[4px] transition-colors shadow-xs cursor-pointer"
              >
                <span>Shop the pair</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Hero Layout */}
      <div className="md:hidden relative w-full bg-[#EFE9DF]">
        <div className="relative w-full aspect-[4/3.1] sm:aspect-[4/2.8]">
          <img
            src="/images/banners/hero-mobile.jpg"
            alt="1:64 scale silver Mercedes-Benz 300 SL Gullwing with open doors beside a red Ferrari F40"
            className="w-full h-full object-cover object-bottom select-none"
            fetchPriority="high"
          />
          {/* Top readability scrim */}
          <div
            className="absolute inset-x-0 top-0 h-3/5 bg-gradient-to-b from-[#F2ECE3]/92 via-[#F2ECE3]/55 to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div className="absolute inset-x-0 top-0 z-10 px-4 pt-5 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-racing-red)]">
              COLLECTOR SERIES 01
            </p>
            <h1 className="text-[2.5rem] font-extrabold leading-[0.95] tracking-tight text-[var(--color-primary-navy)]">
              Then &amp; Now
            </h1>
            <div className="pt-1">
              <button
                type="button"
                onClick={onShopPair}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--color-racing-red)] active:bg-[#A60D12] text-[var(--color-white)] text-xs font-semibold rounded-[4px] transition-colors cursor-pointer"
              >
                <span>Shop the pair</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
