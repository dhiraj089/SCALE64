import { useState } from 'react';
import { Check, MapPin, Pencil, Plus, X } from 'lucide-react';
import { validateAddress } from '../../utils/paymentValidation';

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  addressLine: '',
  city: '',
  state: '',
  pincode: '',
};

export default function AddressSection({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onSaveAddress,
}) {
  const [mode, setMode] = useState('view'); // 'view' | 'list' | 'add' | 'edit'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const selectedAddress =
    addresses.find((addr) => addr.id === selectedAddressId) || addresses[0] || null;

  const openAddForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setErrors({});
    setMode('add');
  };

  const openEditForm = (addr) => {
    setForm({
      fullName: addr.fullName,
      phone: addr.phone,
      addressLine: addr.addressLine,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
    });
    setEditingId(addr.id);
    setErrors({});
    setMode('edit');
  };

  const handleFieldChange = (field, value) => {
    const cleanValue =
      field === 'phone'
        ? value.replace(/\D/g, '').slice(0, 10)
        : field === 'pincode'
        ? value.replace(/\D/g, '').slice(0, 6)
        : value;

    setForm((prev) => ({ ...prev, [field]: cleanValue }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validation = validateAddress(form);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const saved = {
      id: editingId || `addr-${Date.now()}`,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      addressLine: form.addressLine.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
    };

    onSaveAddress(saved, Boolean(editingId));
    setMode('view');
    setEditingId(null);
    setErrors({});
  };

  return (
    <section
      aria-labelledby="delivery-address-heading"
      className="bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg p-4 sm:p-5"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <MapPin
            className="w-5 h-5 text-[var(--color-primary-navy)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h2
              id="delivery-address-heading"
              className="font-[var(--font-sans)] text-base sm:text-lg font-bold text-[var(--color-primary-navy)] leading-snug"
            >
              Saved address
            </h2>

            {selectedAddress && mode === 'view' && (
              <div className="mt-1.5 space-y-0.5">
                <p className="text-sm sm:text-[15px] font-bold text-[var(--color-primary-navy)]">
                  {selectedAddress.fullName}
                  {selectedAddress.isDemo && (
                    <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide bg-[var(--color-warm-bg)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                      Demo
                    </span>
                  )}
                </p>
                <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  {selectedAddress.addressLine}
                </p>
                <p className="text-xs sm:text-sm text-[var(--color-text-secondary)]">
                  {selectedAddress.city}, {selectedAddress.state} {selectedAddress.pincode} • +91{' '}
                  {selectedAddress.phone}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {mode === 'view' && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMode('list')}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[4px] border border-[var(--color-border)] hover:border-[var(--color-primary-navy)] bg-[var(--color-white)] text-xs sm:text-sm font-semibold text-[var(--color-primary-navy)] transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Change</span>
            </button>
            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex items-center gap-1 h-9 px-3 rounded-[4px] border border-[var(--color-border)] hover:border-[var(--color-primary-navy)] bg-[var(--color-white)] text-xs sm:text-sm font-semibold text-[var(--color-primary-navy)] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
        )}

        {mode !== 'view' && (
          <button
            type="button"
            onClick={() => setMode('view')}
            aria-label="Close address editor"
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-[4px] text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary-navy)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Close</span>
          </button>
        )}
      </div>

      {/* Saved Addresses List (Change mode) */}
      {mode === 'list' && (
        <div className="mt-4 pt-4 border-t border-[var(--color-border)] space-y-2.5">
          {addresses.map((addr) => {
            const isSelected = addr.id === selectedAddress?.id;
            return (
              <div
                key={addr.id}
                className={`flex flex-wrap items-start justify-between gap-3 p-3.5 rounded-md border transition-colors ${
                  isSelected
                    ? 'bg-[#FFF5F5] border-[var(--color-racing-red)]/60'
                    : 'bg-[var(--color-warm-bg)]/50 border-[var(--color-border)]'
                }`}
              >
                <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                  <input
                    type="radio"
                    name="delivery-address"
                    checked={isSelected}
                    onChange={() => {
                      onSelectAddress(addr.id);
                      setMode('view');
                    }}
                    className="mt-1 accent-[var(--color-racing-red)]"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--color-primary-navy)]">
                      {addr.fullName}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                      {addr.addressLine}, {addr.city}, {addr.state} {addr.pincode}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      +91 {addr.phone}
                    </p>
                  </div>
                </label>

                <button
                  type="button"
                  onClick={() => openEditForm(addr)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-racing-red)] hover:underline cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
              </div>
            );
          })}

          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--color-racing-red)] hover:underline pt-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add a new delivery address</span>
          </button>
        </div>
      )}

      {/* Add / Edit Address Form */}
      {(mode === 'add' || mode === 'edit') && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-4 pt-4 border-t border-[var(--color-border)] space-y-3.5"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-racing-red)]">
            {mode === 'edit' ? 'Edit delivery address' : 'Add new delivery address'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="addr-fullname"
                className="block text-xs font-semibold text-[var(--color-primary-navy)] mb-1"
              >
                Full name *
              </label>
              <input
                id="addr-fullname"
                type="text"
                value={form.fullName}
                onChange={(e) => handleFieldChange('fullName', e.target.value)}
                placeholder="e.g. Dhiraj Jadhav"
                aria-invalid={Boolean(errors.fullName)}
                className="w-full h-10 px-3 text-sm bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
              />
              {errors.fullName && (
                <p className="text-xs text-[var(--color-racing-red)] mt-1">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="addr-phone"
                className="block text-xs font-semibold text-[var(--color-primary-navy)] mb-1"
              >
                Phone number *
              </label>
              <input
                id="addr-phone"
                type="tel"
                inputMode="numeric"
                value={form.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                placeholder="10-digit mobile number"
                aria-invalid={Boolean(errors.phone)}
                className="w-full h-10 px-3 text-sm bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
              />
              {errors.phone && (
                <p className="text-xs text-[var(--color-racing-red)] mt-1">{errors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="addr-line"
              className="block text-xs font-semibold text-[var(--color-primary-navy)] mb-1"
            >
              Address (Flat, Building, Street) *
            </label>
            <input
              id="addr-line"
              type="text"
              value={form.addressLine}
              onChange={(e) => handleFieldChange('addressLine', e.target.value)}
              placeholder="House / Flat no., Society, Area"
              aria-invalid={Boolean(errors.addressLine)}
              className="w-full h-10 px-3 text-sm bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
            />
            {errors.addressLine && (
              <p className="text-xs text-[var(--color-racing-red)] mt-1">{errors.addressLine}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="addr-city"
                className="block text-xs font-semibold text-[var(--color-primary-navy)] mb-1"
              >
                City *
              </label>
              <input
                id="addr-city"
                type="text"
                value={form.city}
                onChange={(e) => handleFieldChange('city', e.target.value)}
                placeholder="Thane"
                aria-invalid={Boolean(errors.city)}
                className="w-full h-10 px-3 text-sm bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
              />
              {errors.city && (
                <p className="text-xs text-[var(--color-racing-red)] mt-1">{errors.city}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="addr-state"
                className="block text-xs font-semibold text-[var(--color-primary-navy)] mb-1"
              >
                State *
              </label>
              <input
                id="addr-state"
                type="text"
                value={form.state}
                onChange={(e) => handleFieldChange('state', e.target.value)}
                placeholder="Maharashtra"
                aria-invalid={Boolean(errors.state)}
                className="w-full h-10 px-3 text-sm bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
              />
              {errors.state && (
                <p className="text-xs text-[var(--color-racing-red)] mt-1">{errors.state}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="addr-pincode"
                className="block text-xs font-semibold text-[var(--color-primary-navy)] mb-1"
              >
                PIN code *
              </label>
              <input
                id="addr-pincode"
                type="text"
                inputMode="numeric"
                value={form.pincode}
                onChange={(e) => handleFieldChange('pincode', e.target.value)}
                placeholder="400601"
                aria-invalid={Boolean(errors.pincode)}
                className="w-full h-10 px-3 text-sm bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
              />
              {errors.pincode && (
                <p className="text-xs text-[var(--color-racing-red)] mt-1">{errors.pincode}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setMode('view')}
              className="h-9 px-4 rounded-[4px] border border-[var(--color-border)] text-xs sm:text-sm font-semibold text-[var(--color-primary-navy)] hover:bg-[var(--color-warm-bg)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[4px] bg-[var(--color-racing-red)] hover:bg-[#AA0D12] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Save address</span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
