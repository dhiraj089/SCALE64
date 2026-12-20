import {
  Banknote,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Landmark,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  formatCardNumber,
  formatExpiryInput,
  OTHER_BANKS,
  QUICK_BANKS,
} from '../../utils/paymentValidation';

const UPI_APPS = [
  { id: 'gpay', label: 'Google Pay', badge: 'G', badgeBg: 'bg-[#E8F0FE] text-[#1A73E8]' },
  { id: 'phonepe', label: 'PhonePe', badge: 'पे', badgeBg: 'bg-[#F3E8FF] text-[#5F259F]' },
  { id: 'paytm', label: 'Paytm', badge: 'P', badgeBg: 'bg-[#E0F2FE] text-[#00BAF2]' },
];

export default function PaymentMethodsSection({
  paymentMethod,
  onSelectMethod,
  upiOption,
  onSelectUpiOption,
  upiId,
  onUpiIdChange,
  upiError,
  card,
  onCardChange,
  cardErrors,
  cardNetwork,
  onFillDemoCard,
  selectedBank,
  onSelectBank,
  isCodAvailable,
  disabled,
}) {
  return (
    <section
      aria-labelledby="payment-methods-heading"
      className="bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <CreditCard
            className="w-5 h-5 text-[var(--color-primary-navy)] shrink-0"
            aria-hidden="true"
          />
          <h2
            id="payment-methods-heading"
            className="font-[var(--font-sans)] text-lg sm:text-xl font-bold text-[var(--color-primary-navy)]"
          >
            Payment
          </h2>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--color-warm-bg)] border border-[var(--color-border)] text-[11px] font-semibold text-[var(--color-text-secondary)]">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-success-green)]" aria-hidden="true" />
          <span>Simulated Checkout (Demo Only)</span>
        </span>
      </div>

      <div className="space-y-3">
        {/* 1. UPI */}
        <div
          className={`rounded-md border overflow-hidden transition-colors ${
            paymentMethod === 'upi'
              ? 'border-[var(--color-racing-red)]/60'
              : 'border-[var(--color-border)]'
          }`}
        >
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSelectMethod('upi')}
            aria-expanded={paymentMethod === 'upi'}
            className={`w-full flex items-center justify-between px-4 py-3.5 text-left transition-colors cursor-pointer ${
              paymentMethod === 'upi'
                ? 'bg-[#FDF1F0]'
                : 'bg-[var(--color-white)] hover:bg-[var(--color-warm-bg)]/60'
            }`}
          >
            <span className="flex items-center gap-2.5 font-bold text-[15px] text-[var(--color-primary-navy)]">
              <Smartphone className="w-4 h-4 text-[var(--color-racing-red)]" aria-hidden="true" />
              <span>UPI</span>
            </span>
            {paymentMethod === 'upi' ? (
              <ChevronUp className="w-4 h-4 text-[var(--color-primary-navy)]" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[var(--color-text-secondary)]" aria-hidden="true" />
            )}
          </button>

          {paymentMethod === 'upi' && (
            <div className="p-3 sm:p-4 bg-[var(--color-white)] space-y-2 border-t border-[var(--color-border)]/70">
              {UPI_APPS.map((app) => {
                const isSelected = upiOption === app.id;
                return (
                  <label
                    key={app.id}
                    className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-md border cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#FFF5F5] border-[var(--color-racing-red)]/60'
                        : 'bg-[var(--color-white)] border-[var(--color-border)]/80 hover:border-[var(--color-primary-navy)]/40'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="upi-option"
                        checked={isSelected}
                        disabled={disabled}
                        onChange={() => onSelectUpiOption(app.id)}
                        className="accent-[var(--color-racing-red)] w-4 h-4"
                      />
                      <span
                        className={`w-7 h-7 rounded-full inline-flex items-center justify-center text-xs font-extrabold ${app.badgeBg}`}
                        aria-hidden="true"
                      >
                        {app.badge}
                      </span>
                      <span className="text-sm font-semibold text-[var(--color-primary-navy)]">
                        {app.label}
                      </span>
                    </span>
                    {isSelected && (
                      <span className="px-2 py-0.5 rounded-[4px] bg-[#FCE8E9] text-[var(--color-racing-red)] text-[11px] font-bold">
                        Selected
                      </span>
                    )}
                  </label>
                );
              })}

              {/* Manual UPI ID */}
              <div
                className={`px-3.5 py-3 rounded-md border transition-colors ${
                  upiOption === 'manual'
                    ? 'bg-[#FFF5F5] border-[var(--color-racing-red)]/60'
                    : 'bg-[var(--color-white)] border-[var(--color-border)]/80'
                }`}
              >
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="upi-option"
                    checked={upiOption === 'manual'}
                    disabled={disabled}
                    onChange={() => onSelectUpiOption('manual')}
                    className="accent-[var(--color-racing-red)] w-4 h-4"
                  />
                  <span className="text-xs font-extrabold tracking-tight px-1.5 py-0.5 rounded bg-[var(--color-warm-bg)] border border-[var(--color-border)] text-[var(--color-primary-navy)]">
                    UPI
                  </span>
                  <span className="text-sm font-semibold text-[var(--color-primary-navy)]">
                    UPI ID
                  </span>
                </label>

                <div className="mt-2.5 pl-7">
                  <label htmlFor="manual-upi-input" className="sr-only">
                    Enter UPI ID
                  </label>
                  <input
                    id="manual-upi-input"
                    type="text"
                    value={upiId}
                    disabled={disabled}
                    onFocus={() => onSelectUpiOption('manual')}
                    onChange={(e) => {
                      if (upiOption !== 'manual') onSelectUpiOption('manual');
                      onUpiIdChange(e.target.value);
                    }}
                    placeholder="Enter UPI ID (e.g. demo@upi)"
                    aria-invalid={upiOption === 'manual' && Boolean(upiError)}
                    className="w-full h-10 px-3 text-sm bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
                  />
                  {upiOption === 'manual' && upiError && (
                    <p className="text-xs text-[var(--color-racing-red)] mt-1">{upiError}</p>
                  )}
                  <p className="text-[11px] text-[var(--color-text-secondary)] mt-1.5">
                    Test IDs: <code className="font-semibold">demo@upi</code> (success) or{' '}
                    <code className="font-semibold">fail@upi</code> (simulated failure &amp; retry).
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. Credit / Debit Card */}
        <div
          className={`rounded-md border overflow-hidden transition-colors ${
            paymentMethod === 'card'
              ? 'border-[var(--color-racing-red)]/60'
              : 'border-[var(--color-border)]'
          }`}
        >
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSelectMethod('card')}
            aria-expanded={paymentMethod === 'card'}
            className={`w-full flex items-center justify-between px-4 py-3.5 text-left transition-colors cursor-pointer ${
              paymentMethod === 'card'
                ? 'bg-[#FDF1F0]'
                : 'bg-[var(--color-white)] hover:bg-[var(--color-warm-bg)]/60'
            }`}
          >
            <span className="flex items-center gap-2.5 font-bold text-[15px] text-[var(--color-primary-navy)]">
              <CreditCard className="w-4 h-4 text-[var(--color-primary-navy)]" aria-hidden="true" />
              <span>Credit / Debit Card</span>
            </span>
            {paymentMethod === 'card' ? (
              <ChevronUp className="w-4 h-4 text-[var(--color-primary-navy)]" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[var(--color-text-secondary)]" aria-hidden="true" />
            )}
          </button>

          {paymentMethod === 'card' && (
            <div className="p-4 bg-[var(--color-white)] border-t border-[var(--color-border)]/70 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded bg-[var(--color-warm-bg)] border border-[var(--color-border)] text-xs text-[var(--color-text-secondary)]">
                <span>
                  Simulated card form — do not enter real card details. Nothing is stored or sent.
                </span>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={onFillDemoCard}
                  className="font-bold text-[var(--color-racing-red)] hover:underline shrink-0 cursor-pointer"
                >
                  Fill test Visa
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="card-number-input"
                    className="text-xs font-semibold text-[var(--color-primary-navy)]"
                  >
                    Card number
                  </label>
                  {cardNetwork && (
                    <span className="px-2 py-0.5 rounded bg-[var(--color-primary-navy)] text-white text-[10px] font-bold uppercase tracking-wider">
                      {cardNetwork}
                    </span>
                  )}
                </div>
                <input
                  id="card-number-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  disabled={disabled}
                  value={card.number}
                  onChange={(e) => onCardChange('number', formatCardNumber(e.target.value))}
                  placeholder="4111 1111 1111 1111"
                  aria-invalid={Boolean(cardErrors.number)}
                  className="w-full h-10 px-3 text-sm font-mono tracking-wider bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
                />
                {cardErrors.number && (
                  <p className="text-xs text-[var(--color-racing-red)] mt-1">{cardErrors.number}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="card-holder-input"
                  className="block text-xs font-semibold text-[var(--color-primary-navy)] mb-1"
                >
                  Cardholder name
                </label>
                <input
                  id="card-holder-input"
                  type="text"
                  autoComplete="off"
                  disabled={disabled}
                  value={card.holder}
                  onChange={(e) => onCardChange('holder', e.target.value)}
                  placeholder="e.g. Dhiraj Jadhav"
                  aria-invalid={Boolean(cardErrors.holder)}
                  className="w-full h-10 px-3 text-sm bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
                />
                {cardErrors.holder && (
                  <p className="text-xs text-[var(--color-racing-red)] mt-1">{cardErrors.holder}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="card-expiry-input"
                    className="block text-xs font-semibold text-[var(--color-primary-navy)] mb-1"
                  >
                    Expiry (MM/YY)
                  </label>
                  <input
                    id="card-expiry-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    disabled={disabled}
                    value={card.expiry}
                    onChange={(e) => onCardChange('expiry', formatExpiryInput(e.target.value))}
                    placeholder="08/29"
                    aria-invalid={Boolean(cardErrors.expiry)}
                    className="w-full h-10 px-3 text-sm bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
                  />
                  {cardErrors.expiry && (
                    <p className="text-xs text-[var(--color-racing-red)] mt-1">
                      {cardErrors.expiry}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="card-cvv-input"
                    className="block text-xs font-semibold text-[var(--color-primary-navy)] mb-1"
                  >
                    CVV
                  </label>
                  <input
                    id="card-cvv-input"
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={3}
                    disabled={disabled}
                    value={card.cvv}
                    onChange={(e) =>
                      onCardChange('cvv', e.target.value.replace(/\D/g, '').slice(0, 3))
                    }
                    placeholder="123"
                    aria-invalid={Boolean(cardErrors.cvv)}
                    className="w-full h-10 px-3 text-sm bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
                  />
                  {cardErrors.cvv && (
                    <p className="text-xs text-[var(--color-racing-red)] mt-1">{cardErrors.cvv}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Net Banking */}
        <div
          className={`rounded-md border overflow-hidden transition-colors ${
            paymentMethod === 'netbanking'
              ? 'border-[var(--color-racing-red)]/60'
              : 'border-[var(--color-border)]'
          }`}
        >
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSelectMethod('netbanking')}
            aria-expanded={paymentMethod === 'netbanking'}
            className={`w-full flex items-center justify-between px-4 py-3.5 text-left transition-colors cursor-pointer ${
              paymentMethod === 'netbanking'
                ? 'bg-[#FDF1F0]'
                : 'bg-[var(--color-white)] hover:bg-[var(--color-warm-bg)]/60'
            }`}
          >
            <span className="flex items-center gap-2.5 font-bold text-[15px] text-[var(--color-primary-navy)]">
              <Landmark className="w-4 h-4 text-[var(--color-primary-navy)]" aria-hidden="true" />
              <span>Net banking</span>
            </span>
            {paymentMethod === 'netbanking' ? (
              <ChevronUp className="w-4 h-4 text-[var(--color-primary-navy)]" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[var(--color-text-secondary)]" aria-hidden="true" />
            )}
          </button>

          {paymentMethod === 'netbanking' && (
            <div className="p-4 bg-[var(--color-white)] border-t border-[var(--color-border)]/70 space-y-3.5">
              <p className="text-xs font-semibold text-[var(--color-text-secondary)]">
                Popular banks
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {QUICK_BANKS.map((bank) => {
                  const active = selectedBank === bank.name;
                  return (
                    <button
                      key={bank.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => onSelectBank(bank.name)}
                      className={`h-10 px-3 rounded-[4px] border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FFF5F5] border-[var(--color-racing-red)] text-[var(--color-racing-red)]'
                          : 'bg-[var(--color-white)] border-[var(--color-border)] text-[var(--color-primary-navy)] hover:border-[var(--color-primary-navy)]'
                      }`}
                    >
                      {bank.name}
                    </button>
                  );
                })}
              </div>

              <div>
                <label
                  htmlFor="other-bank-select"
                  className="block text-xs font-semibold text-[var(--color-primary-navy)] mb-1"
                >
                  Or choose another bank
                </label>
                <select
                  id="other-bank-select"
                  disabled={disabled}
                  value={OTHER_BANKS.includes(selectedBank) ? selectedBank : ''}
                  onChange={(e) => {
                    if (e.target.value) onSelectBank(e.target.value);
                  }}
                  className="w-full h-10 px-3 text-sm bg-[var(--color-white)] border border-[var(--color-border)] rounded-[4px] text-[var(--color-primary-navy)]"
                >
                  <option value="">Select a bank...</option>
                  {OTHER_BANKS.map((bankName) => (
                    <option key={bankName} value={bankName}>
                      {bankName}
                    </option>
                  ))}
                </select>
              </div>

              {!selectedBank && (
                <p className="text-xs text-[var(--color-racing-red)]">
                  Please select a bank to continue.
                </p>
              )}
            </div>
          )}
        </div>

        {/* 4. Cash on Delivery */}
        <div
          className={`rounded-md border overflow-hidden transition-colors ${
            !isCodAvailable
              ? 'border-[var(--color-border)] bg-[#F7F5F2] opacity-75'
              : paymentMethod === 'cod'
              ? 'border-[var(--color-racing-red)]/60'
              : 'border-[var(--color-border)]'
          }`}
        >
          <button
            type="button"
            disabled={disabled || !isCodAvailable}
            onClick={() => {
              if (isCodAvailable) onSelectMethod('cod');
            }}
            aria-expanded={isCodAvailable && paymentMethod === 'cod'}
            className={`w-full flex items-center justify-between px-4 py-3.5 text-left transition-colors ${
              !isCodAvailable
                ? 'cursor-not-allowed'
                : paymentMethod === 'cod'
                ? 'bg-[#FDF1F0] cursor-pointer'
                : 'bg-[var(--color-white)] hover:bg-[var(--color-warm-bg)]/60 cursor-pointer'
            }`}
          >
            <span className="flex items-center gap-2.5 font-bold text-[15px] text-[var(--color-primary-navy)]">
              <Banknote className="w-4 h-4 text-[var(--color-primary-navy)]" aria-hidden="true" />
              <span>Cash on delivery</span>
            </span>
            {!isCodAvailable ? (
              <span className="text-[11px] font-semibold text-[var(--color-racing-red)]">
                Unavailable
              </span>
            ) : paymentMethod === 'cod' ? (
              <ChevronUp className="w-4 h-4 text-[var(--color-primary-navy)]" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[var(--color-text-secondary)]" aria-hidden="true" />
            )}
          </button>

          {!isCodAvailable && (
            <div className="px-4 pb-3.5 text-xs text-[var(--color-text-secondary)]">
              Cash on Delivery is available only for orders below ₹5,000. Please use UPI, Card, or Net Banking.
            </div>
          )}

          {isCodAvailable && paymentMethod === 'cod' && (
            <div className="p-4 bg-[var(--color-white)] border-t border-[var(--color-border)]/70 text-xs sm:text-sm text-[var(--color-text-secondary)]">
              Pay in cash or via UPI scanner at your doorstep upon delivery. No extra COD handling fee.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
