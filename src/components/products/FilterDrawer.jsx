import { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { PRICE_RANGES } from '../../utils/productFilters';

export default function FilterDrawer({
  isOpen,
  onClose,
  facets,
  appliedFilters,
  onApplyFilters,
  onClearAll,
}) {
  const closeBtnRef = useRef(null);
  const [draftCategories, setDraftCategories] = useState(appliedFilters.categories);
  const [draftManufacturers, setDraftManufacturers] = useState(appliedFilters.manufacturers);
  const [draftPriceRanges, setDraftPriceRanges] = useState(appliedFilters.priceRanges);
  const [draftColors, setDraftColors] = useState(appliedFilters.colors);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleItem = (list, setter, value) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const handleApply = () => {
    onApplyFilters({
      categories: draftCategories,
      manufacturers: draftManufacturers,
      priceRanges: draftPriceRanges,
      colors: draftColors,
    });
    onClose();
  };

  const handleClear = () => {
    setDraftCategories([]);
    setDraftManufacturers([]);
    setDraftPriceRanges([]);
    setDraftColors([]);
    onClearAll();
    onClose();
  };

  const draftCount =
    draftCategories.length +
    draftManufacturers.length +
    draftPriceRanges.length +
    draftColors.length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-drawer-title"
    >
      <button
        type="button"
        aria-label="Close filters"
        onClick={onClose}
        className="fixed inset-0 bg-[var(--color-primary-navy)]/45"
      />

      <div className="relative z-10 w-full max-w-sm h-full bg-[var(--color-white)] border-l border-[var(--color-border)] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-15 bg-[var(--color-warm-bg)] border-b border-[var(--color-border)]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[var(--color-racing-red)]" aria-hidden="true" />
            <h2
              id="filter-drawer-title"
              className="text-xl font-extrabold uppercase tracking-tight text-[var(--color-primary-navy)]"
            >
              Filters
            </h2>
            {draftCount > 0 && (
              <span className="text-xs font-bold px-1.5 py-0.5 rounded-full bg-[var(--color-racing-red)] text-[var(--color-white)]">
                {draftCount}
              </span>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close filter drawer"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[4px] text-[var(--color-text-secondary)] hover:text-[var(--color-primary-navy)] hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Filter Sections */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {/* Category */}
          <fieldset>
            <legend className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2.5">
              Category
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {facets.categories.map((category) => {
                const checked = draftCategories.includes(category);
                return (
                  <label
                    key={category}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-[4px] border text-xs font-medium cursor-pointer transition-colors ${
                      checked
                        ? 'border-[var(--color-racing-red)] bg-[#FCE8E8]/40 text-[var(--color-primary-navy)] font-semibold'
                        : 'border-[var(--color-border)] hover:border-[var(--color-primary-navy)]/50 text-[var(--color-primary-navy)]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(draftCategories, setDraftCategories, category)}
                      className="accent-[var(--color-racing-red)] w-3.5 h-3.5"
                    />
                    <span className="truncate">{category}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Price Range */}
          <fieldset className="border-t border-[var(--color-border)] pt-5">
            <legend className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2.5">
              Price Range
            </legend>
            <div className="space-y-2">
              {PRICE_RANGES.map((range) => {
                const checked = draftPriceRanges.includes(range.id);
                return (
                  <label
                    key={range.id}
                    className="flex items-center gap-2.5 text-sm text-[var(--color-primary-navy)] cursor-pointer py-0.5"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        toggleItem(draftPriceRanges, setDraftPriceRanges, range.id)
                      }
                      className="accent-[var(--color-racing-red)] w-4 h-4"
                    />
                    <span>{range.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Diecast Manufacturer */}
          <fieldset className="border-t border-[var(--color-border)] pt-5">
            <legend className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2.5">
              Diecast Manufacturer
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {facets.manufacturers.map((maker) => {
                const checked = draftManufacturers.includes(maker);
                return (
                  <label
                    key={maker}
                    className="flex items-center gap-2 text-xs text-[var(--color-primary-navy)] cursor-pointer py-1"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        toggleItem(draftManufacturers, setDraftManufacturers, maker)
                      }
                      className="accent-[var(--color-racing-red)] w-3.5 h-3.5 shrink-0"
                    />
                    <span className="truncate">{maker}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Available Colours */}
          <fieldset className="border-t border-[var(--color-border)] pt-5">
            <legend className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2.5">
              Available Colours
            </legend>
            <div className="flex flex-wrap gap-2">
              {facets.colors.map((color) => {
                const checked = draftColors.includes(color);
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => toggleItem(draftColors, setDraftColors, color)}
                    aria-pressed={checked}
                    className={`px-3 py-1.5 rounded-[4px] border text-xs font-medium transition-colors cursor-pointer ${
                      checked
                        ? 'border-[var(--color-racing-red)] bg-[var(--color-racing-red)] text-[var(--color-white)]'
                        : 'border-[var(--color-border)] text-[var(--color-primary-navy)] hover:border-[var(--color-primary-navy)]'
                    }`}
                  >
                    {color}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[var(--color-warm-bg)] border-t border-[var(--color-border)] grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleClear}
            className="h-11 rounded-[4px] border border-[var(--color-border)] bg-[var(--color-white)] hover:border-[var(--color-primary-navy)] text-sm font-semibold text-[var(--color-primary-navy)] transition-colors cursor-pointer"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="h-11 rounded-[4px] bg-[var(--color-racing-red)] hover:bg-[#A60D12] text-sm font-semibold text-[var(--color-white)] transition-colors cursor-pointer"
          >
            Apply filters
          </button>
        </div>
      </div>
    </div>
  );
}
