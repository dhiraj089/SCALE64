import { useMemo, useState } from 'react';
import { ChevronDown, RotateCcw, SearchX, SlidersHorizontal, X } from 'lucide-react';
import productsData from '../data/products.json';
import HeroBanner from '../components/products/HeroBanner';
import ProductCard from '../components/products/ProductCard';
import ProductCardSkeleton from '../components/products/ProductCardSkeleton';
import FilterDrawer from '../components/products/FilterDrawer';
import ShopPairModal from '../components/products/ShopPairModal';
import { useStorefront } from '../context/StorefrontContext';
import {
  CATEGORY_TABS,
  filterProducts,
  getFilterFacets,
  PRICE_RANGES,
  SORT_OPTIONS,
  sortProducts,
} from '../utils/productFilters';
import { getPublishedProducts } from '../utils/productVariants';

const PAIR_IDS = ['mercedes-benz-300-sl-gullwing', 'ferrari-f40'];

export default function ProductListing() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isPairModalOpen, setIsPairModalOpen] = useState(false);

  const publishedProducts = useMemo(() => getPublishedProducts(productsData), []);

  const {
    searchQuery,
    setSearchQuery,
    navCollection,
    activeCategory,
    selectCategoryTab,
    sortBy,
    setSortBy,
    selectedCategories,
    setSelectedCategories,
    selectedManufacturers,
    setSelectedManufacturers,
    selectedPriceRanges,
    setSelectedPriceRanges,
    selectedColors,
    setSelectedColors,
    activeFilterCount,
    resetAllFilters,
    setVariantModalProduct,
  } = useStorefront();

  const facets = useMemo(() => getFilterFacets(publishedProducts), [publishedProducts]);

  const pairProducts = useMemo(
    () => PAIR_IDS.map((id) => publishedProducts.find((p) => p.id === id)).filter(Boolean),
    [publishedProducts]
  );

  const visibleProducts = useMemo(() => {
    const filtered = filterProducts(publishedProducts, {
      searchQuery,
      activeCategory,
      navCollection,
      selectedCategories,
      selectedManufacturers,
      selectedPriceRanges,
      selectedColors,
    });
    return sortProducts(filtered, sortBy);
  }, [
    publishedProducts,
    searchQuery,
    activeCategory,
    navCollection,
    selectedCategories,
    selectedManufacturers,
    selectedPriceRanges,
    selectedColors,
    sortBy,
  ]);

  const activeChips = useMemo(() => {
    const chips = [];
    if (navCollection === 'motorsport') {
      chips.push({
        key: 'nav-motorsport',
        label: 'Collection: Motorsport',
        onRemove: () => selectCategoryTab('All models'),
      });
    }
    selectedCategories.forEach((cat) =>
      chips.push({
        key: `cat-${cat}`,
        label: cat,
        onRemove: () => setSelectedCategories((prev) => prev.filter((item) => item !== cat)),
      })
    );
    selectedManufacturers.forEach((maker) =>
      chips.push({
        key: `maker-${maker}`,
        label: maker,
        onRemove: () =>
          setSelectedManufacturers((prev) => prev.filter((item) => item !== maker)),
      })
    );
    selectedPriceRanges.forEach((rangeId) => {
      const range = PRICE_RANGES.find((r) => r.id === rangeId);
      if (range) {
        chips.push({
          key: `price-${rangeId}`,
          label: range.label,
          onRemove: () =>
            setSelectedPriceRanges((prev) => prev.filter((item) => item !== rangeId)),
        });
      }
    });
    selectedColors.forEach((color) =>
      chips.push({
        key: `color-${color}`,
        label: `Colour: ${color}`,
        onRemove: () => setSelectedColors((prev) => prev.filter((item) => item !== color)),
      })
    );
    if (searchQuery.trim()) {
      chips.push({
        key: 'search-query',
        label: `Search: "${searchQuery.trim()}"`,
        onRemove: () => setSearchQuery(''),
      });
    }
    return chips;
  }, [
    navCollection,
    selectedCategories,
    selectedManufacturers,
    selectedPriceRanges,
    selectedColors,
    searchQuery,
    selectCategoryTab,
    setSelectedCategories,
    setSelectedManufacturers,
    setSelectedPriceRanges,
    setSelectedColors,
    setSearchQuery,
  ]);

  const handleApplyDrawerFilters = ({ categories, manufacturers, priceRanges, colors }) => {
    setSelectedCategories(categories);
    setSelectedManufacturers(manufacturers);
    setSelectedPriceRanges(priceRanges);
    setSelectedColors(colors);
  };

  return (
    <div className="w-full">
      {/* Collector Series 01 Hero Banner */}
      <HeroBanner onShopPair={() => setIsPairModalOpen(true)} />

      {/* The Collection Section */}
      <section
        id="collection-section"
        aria-labelledby="collection-heading"
        className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-9"
      >
        {/* Heading + Red Decorative Line + Desktop Controls */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-5">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <h2
              id="collection-heading"
              className="text-[1.75rem] sm:text-[2.15rem] font-extrabold tracking-tight text-[var(--color-primary-navy)] shrink-0 leading-none"
            >
              The collection
            </h2>
            <span
              className="h-[1.5px] flex-1 bg-[var(--color-racing-red)]/80"
              aria-hidden="true"
            />
          </div>

          {/* Filter Button & Sort Dropdown */}
          <div className="flex items-center justify-between md:justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsFilterOpen(true)}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-[var(--color-white)] border border-[var(--color-border)] hover:border-[var(--color-primary-navy)] rounded-[4px] text-xs sm:text-sm font-semibold text-[var(--color-primary-navy)] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--color-racing-red)] text-[var(--color-white)] text-[10px] font-bold inline-flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="relative">
              <label htmlFor="collection-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="collection-sort"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="appearance-none h-10 pl-3.5 pr-9 bg-[var(--color-white)] border border-[var(--color-border)] hover:border-[var(--color-primary-navy)] rounded-[4px] text-xs sm:text-sm font-semibold text-[var(--color-primary-navy)] transition-colors cursor-pointer"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    Sort: {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 text-[var(--color-primary-navy)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Category Tabs Navigation */}
        <div
          role="tablist"
          aria-label="Product categories"
          className="mt-4 border-b border-[var(--color-border)] flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar"
        >
          {CATEGORY_TABS.map((category) => {
            const isActive =
              activeCategory === category &&
              !(category === 'All models' && navCollection === 'motorsport');
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectCategoryTab(category)}
                className={`relative shrink-0 pb-2.5 pt-1 text-xs sm:text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'text-[var(--color-racing-red)]'
                    : 'text-[var(--color-primary-navy)] hover:text-[var(--color-racing-red)]'
                }`}
              >
                <span>{category}</span>
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--color-racing-red)]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Filter Indicators & Result Count */}
        {(activeChips.length > 0 || activeCategory !== 'All models') && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <span
                  key={chip.key}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--color-white)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-primary-navy)]"
                >
                  <span>{chip.label}</span>
                  <button
                    type="button"
                    onClick={chip.onRemove}
                    aria-label={`Remove ${chip.label} filter`}
                    className="text-[var(--color-text-secondary)] hover:text-[var(--color-racing-red)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </span>
              ))}
              {activeChips.length > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-semibold text-[var(--color-racing-red)] hover:underline px-1 cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>
            <p className="text-xs text-[var(--color-text-secondary)]" aria-live="polite">
              Showing <strong className="text-[var(--color-primary-navy)]">{visibleProducts.length}</strong> of{' '}
              {publishedProducts.length} models
            </p>
          </div>
        )}

        {/* Product Grid or Empty State */}
        {!publishedProducts.length ? (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {Array.from({ length: 8 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div
            role="status"
            className="mt-8 py-14 px-4 text-center bg-[var(--color-white)] border border-[var(--color-border)] rounded-[6px] space-y-3"
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-[var(--color-warm-bg)] border border-[var(--color-border)] flex items-center justify-center">
              <SearchX className="w-5 h-5 text-[var(--color-text-secondary)]" aria-hidden="true" />
            </div>
            <h3 className="text-2xl font-bold text-[var(--color-primary-navy)]">
              No diecast models match your selection
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)] max-w-md mx-auto">
              Try adjusting your search query, category tab, or active filter selections to view more 1:64 scale collectibles.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-2 px-5 h-10 rounded-[4px] bg-[var(--color-racing-red)] hover:bg-[#A60D12] text-[var(--color-white)] text-sm font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 sm:mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenVariant={(item) => setVariantModalProduct(item)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Filter Drawer */}
      {isFilterOpen && (
        <FilterDrawer
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          facets={facets}
          appliedFilters={{
            categories: selectedCategories,
            manufacturers: selectedManufacturers,
            priceRanges: selectedPriceRanges,
            colors: selectedColors,
          }}
          onApplyFilters={handleApplyDrawerFilters}
          onClearAll={resetAllFilters}
        />
      )}

      {/* Collector Series 01 Shop the Pair Modal */}
      <ShopPairModal
        isOpen={isPairModalOpen}
        onClose={() => setIsPairModalOpen(false)}
        pairProducts={pairProducts}
      />
    </div>
  );
}
