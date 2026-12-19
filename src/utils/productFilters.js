import { getDiscountPercentage } from './currency';

export const CATEGORY_TABS = [
  'All models',
  'Vintage',
  'JDM',
  'Supercars',
  'Formula 1',
  'Hypercars',
  'Muscle Cars',
];

export const SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount-desc', label: 'Discount: High to Low' },
];

export const PRICE_RANGES = [
  { id: 'under-1000', label: 'Under ₹1,000', min: 0, max: 999 },
  { id: '1000-1999', label: '₹1,000 – ₹1,999', min: 1000, max: 1999 },
  { id: '2000-3499', label: '₹2,000 – ₹3,499', min: 2000, max: 3499 },
  { id: '3500-plus', label: '₹3,500 & above', min: 3500, max: Infinity },
];

export function matchesSearch(product, rawQuery) {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return true;

  const searchable = [
    product.name,
    product.vehicleManufacturer,
    product.diecastManufacturer,
    product.category,
    product.description,
    ...(product.variants || []).map((v) => v.name),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return searchable.includes(query);
}

export function filterProducts(products, filters) {
  const {
    searchQuery = '',
    activeCategory = 'All models',
    navCollection = 'all',
    selectedCategories = [],
    selectedManufacturers = [],
    selectedPriceRanges = [],
    selectedColors = [],
  } = filters;

  return products.filter((product) => {
    if (!matchesSearch(product, searchQuery)) return false;

    if (navCollection === 'vintage' && product.category !== 'Vintage') {
      return false;
    }

    if (navCollection === 'motorsport' && !product.isMotorsport) {
      return false;
    }

    if (activeCategory !== 'All models' && product.category !== activeCategory) {
      return false;
    }

    if (selectedCategories.length > 0 && !selectedCategories.includes(product.category)) {
      return false;
    }

    if (
      selectedManufacturers.length > 0 &&
      !selectedManufacturers.includes(product.diecastManufacturer)
    ) {
      return false;
    }

    if (selectedPriceRanges.length > 0) {
      const matchesAnyRange = selectedPriceRanges.some((rangeId) => {
        const range = PRICE_RANGES.find((r) => r.id === rangeId);
        if (!range) return false;
        return product.price >= range.min && product.price <= range.max;
      });
      if (!matchesAnyRange) return false;
    }

    if (selectedColors.length > 0) {
      const productColorFamilies = new Set(
        (product.variants || []).map((v) => v.colorFamily).filter(Boolean)
      );
      const matchesAnyColor = selectedColors.some((color) => productColorFamilies.has(color));
      if (!matchesAnyColor) return false;
    }

    return true;
  });
}

export function sortProducts(products, sortBy) {
  const sorted = [...products];

  switch (sortBy) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price || a.popularityRank - b.popularityRank);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price || a.popularityRank - b.popularityRank);
    case 'discount-desc':
      return sorted.sort((a, b) => {
        const discA = getDiscountPercentage(a.mrp, a.price);
        const discB = getDiscountPercentage(b.mrp, b.price);
        return discB - discA || a.popularityRank - b.popularityRank;
      });
    case 'popularity':
    default:
      return sorted.sort((a, b) => a.popularityRank - b.popularityRank);
  }
}

export function getFilterFacets(products) {
  const manufacturers = Array.from(new Set(products.map((p) => p.diecastManufacturer))).sort();
  const colors = Array.from(
    new Set(
      products.flatMap((p) => (p.variants || []).map((v) => v.colorFamily)).filter(Boolean)
    )
  ).sort();

  return {
    categories: CATEGORY_TABS.filter((c) => c !== 'All models'),
    manufacturers,
    colors,
  };
}
