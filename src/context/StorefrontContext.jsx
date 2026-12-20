import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const StorefrontContext = createContext(null);

export function StorefrontProvider({ children }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [navCollection, setNavCollection] = useState('all'); // 'all' | 'vintage' | 'motorsport'
  const [activeCategory, setActiveCategory] = useState('All models');
  const [sortBy, setSortBy] = useState('popularity');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedManufacturers, setSelectedManufacturers] = useState([]);
  const [selectedPriceRanges, setSelectedPriceRanges] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [variantModalProduct, setVariantModalProduct] = useState(null);
  const [selectedVariantsByProduct, setSelectedVariantsByProduct] = useState({});

  const setSelectedVariantForProduct = useCallback((productId, variantId) => {
    if (!productId || !variantId) return;
    setSelectedVariantsByProduct((prev) => {
      if (prev[productId] === variantId) return prev;
      return { ...prev, [productId]: variantId };
    });
  }, []);

  const selectNavCollection = useCallback((mode) => {
    setNavCollection(mode);
    setSelectedCategories([]);
    if (mode === 'vintage') {
      setActiveCategory('Vintage');
    } else {
      setActiveCategory('All models');
    }
  }, []);

  const selectCategoryTab = useCallback((category) => {
    setActiveCategory(category);
    if (category === 'Vintage') {
      setNavCollection('vintage');
    } else if (category === 'All models') {
      setNavCollection('all');
    } else {
      setNavCollection('all');
    }
  }, []);

  const resetAllFilters = useCallback(() => {
    setSearchQuery('');
    setNavCollection('all');
    setActiveCategory('All models');
    setSelectedCategories([]);
    setSelectedManufacturers([]);
    setSelectedPriceRanges([]);
    setSelectedColors([]);
  }, []);

  const activeFilterCount =
    selectedCategories.length +
    selectedManufacturers.length +
    selectedPriceRanges.length +
    selectedColors.length;

  const value = useMemo(
    () => ({
      searchQuery,
      setSearchQuery,
      navCollection,
      setNavCollection,
      selectNavCollection,
      activeCategory,
      setActiveCategory,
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
      isWishlistOpen,
      setIsWishlistOpen,
      variantModalProduct,
      setVariantModalProduct,
      selectedVariantsByProduct,
      setSelectedVariantForProduct,
    }),
    [
      searchQuery,
      navCollection,
      selectNavCollection,
      activeCategory,
      selectCategoryTab,
      sortBy,
      selectedCategories,
      selectedManufacturers,
      selectedPriceRanges,
      selectedColors,
      activeFilterCount,
      resetAllFilters,
      isWishlistOpen,
      variantModalProduct,
      selectedVariantsByProduct,
      setSelectedVariantForProduct,
    ]
  );

  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error('useStorefront must be used within a StorefrontProvider');
  }
  return ctx;
}
