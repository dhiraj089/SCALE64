import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, Loader2, RefreshCw, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage';
import { formatINR } from '../utils/currency';
import {
  DEMO_ADDRESSES,
  detectCardNetwork,
  formatIndianDateTime,
  generateOrderId,
  getEstimatedDeliveryDate,
  validateAddress,
  validateCardDetails,
  validateUpiId,
} from '../utils/paymentValidation';
import AddressSection from '../components/checkout/AddressSection';
import PaymentMethodsSection from '../components/checkout/PaymentMethodsSection';
import OrderSummaryCard from '../components/checkout/OrderSummaryCard';

export default function Checkout() {
  const { items, pricing, completeOrder } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.ADDRESSES, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return DEMO_ADDRESSES;
  });

  const [selectedAddressId, setSelectedAddressId] = useState(() => addresses[0]?.id || 'addr-demo-thane');

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ADDRESSES, addresses);
  }, [addresses]);

  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking' | 'cod'
  const [upiOption, setUpiOption] = useState('gpay'); // 'gpay' | 'phonepe' | 'paytm' | 'manual'
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Card state stays strictly in memory — never persisted or logged
  const [card, setCard] = useState({
    number: '',
    holder: '',
    expiry: '',
    cvv: '',
  });
  const [cardTouched, setCardTouched] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentFailure, setPaymentFailure] = useState(null);
  const processingRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const effectivePaymentMethod =
    paymentMethod === 'cod' && !pricing.isCodAvailable ? 'upi' : paymentMethod;

  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null,
    [addresses, selectedAddressId]
  );

  const isAddressValid = useMemo(
    () => (selectedAddress ? validateAddress(selectedAddress).isValid : false),
    [selectedAddress]
  );

  const upiValidation = useMemo(() => {
    if (effectivePaymentMethod !== 'upi' || upiOption !== 'manual') {
      return { valid: true, message: '' };
    }
    return validateUpiId(upiId);
  }, [effectivePaymentMethod, upiOption, upiId]);

  const cardValidation = useMemo(() => validateCardDetails(card), [card]);
  const cardNetwork = useMemo(() => detectCardNetwork(card.number), [card.number]);

  const isPaymentValid = useMemo(() => {
    if (effectivePaymentMethod === 'upi') {
      return upiOption !== 'manual' || upiValidation.valid;
    }
    if (effectivePaymentMethod === 'card') {
      return cardValidation.isValid;
    }
    if (effectivePaymentMethod === 'netbanking') {
      return Boolean(selectedBank);
    }
    if (effectivePaymentMethod === 'cod') {
      return pricing.isCodAvailable;
    }
    return false;
  }, [
    effectivePaymentMethod,
    upiOption,
    upiValidation.valid,
    cardValidation.isValid,
    selectedBank,
    pricing.isCodAvailable,
  ]);

  const canSubmit = items.length > 0 && isAddressValid && isPaymentValid && !isProcessing;

  const handleSaveAddress = (savedAddr, isEdit) => {
    setAddresses((prev) => {
      if (isEdit) {
        return prev.map((a) => (a.id === savedAddr.id ? savedAddr : a));
      }
      return [...prev, savedAddr];
    });
    setSelectedAddressId(savedAddr.id);
    showToast(isEdit ? 'Delivery address updated.' : 'New delivery address saved.', 'success');
  };

  const handleCardChange = (field, value) => {
    setCardTouched(true);
    setCard((prev) => ({ ...prev, [field]: value }));
  };

  const handleFillDemoCard = () => {
    setCardTouched(true);
    setCard({
      number: '4111 1111 1111 1111',
      holder: selectedAddress?.fullName || 'Dhiraj Jadhav',
      expiry: '08/29',
      cvv: '123',
    });
  };

  const resolvePaymentSummary = (forceDemo = false) => {
    if (forceDemo) {
      return {
        methodKey: 'upi',
        methodLabel: 'UPI',
        detailLabel: 'Google Pay (Demo)',
        isCod: false,
      };
    }

    if (effectivePaymentMethod === 'upi') {
      const appNames = {
        gpay: 'Google Pay',
        phonepe: 'PhonePe',
        paytm: 'Paytm',
        manual: upiId.trim(),
      };
      return {
        methodKey: 'upi',
        methodLabel: 'UPI',
        detailLabel: appNames[upiOption] || 'UPI',
        isCod: false,
      };
    }

    if (effectivePaymentMethod === 'card') {
      const network = cardNetwork || 'Card';
      return {
        methodKey: 'card',
        methodLabel: 'Card',
        detailLabel: `${network} (Simulated)`,
        isCod: false,
      };
    }

    if (effectivePaymentMethod === 'netbanking') {
      return {
        methodKey: 'netbanking',
        methodLabel: 'Net Banking',
        detailLabel: selectedBank,
        isCod: false,
      };
    }

    return {
      methodKey: 'cod',
      methodLabel: 'Cash on Delivery',
      detailLabel: 'Payable on delivery',
      isCod: true,
    };
  };

  const triggerSimulatedPayment = ({ forceDemo = false } = {}) => {
    if (processingRef.current || items.length === 0 || !isAddressValid) return;

    if (!forceDemo && effectivePaymentMethod === 'card') {
      setCardTouched(true);
    }

    if (!forceDemo && !isPaymentValid) {
      showToast('Please complete valid payment details before proceeding.', 'info');
      return;
    }

    const shouldSimulateFailure =
      !forceDemo &&
      effectivePaymentMethod === 'upi' &&
      upiOption === 'manual' &&
      upiId.trim().toLowerCase() === 'fail@upi';

    processingRef.current = true;
    setIsProcessing(true);
    setPaymentFailure(null);

    timerRef.current = setTimeout(() => {
      processingRef.current = false;
      setIsProcessing(false);

      if (shouldSimulateFailure) {
        setPaymentFailure({
          title: 'Simulated UPI payment failed',
          message:
            'The test handle fail@upi declined the request. Your shopping bag is preserved — switch to demo@upi or another method and retry.',
        });
        return;
      }

      const now = new Date();
      const paymentInfo = resolvePaymentSummary(forceDemo);

      const snapshot = {
        orderId: generateOrderId(),
        orderedAtIso: now.toISOString(),
        orderedAtLabel: formatIndianDateTime(now),
        estimatedDeliveryLabel: getEstimatedDeliveryDate(now, 4),
        payment: paymentInfo,
        address: selectedAddress,
        items: items.map((item) => ({
          cartKey: item.cartKey,
          productId: item.productId,
          variantId: item.variantId,
          name: item.name,
          diecastManufacturer: item.diecastManufacturer,
          scale: item.scale,
          image: item.image,
          variantName: item.variantName,
          variantHex: item.variantHex,
          price: item.price,
          mrp: item.mrp,
          quantity: item.quantity,
        })),
        pricing: {
          itemCount: pricing.itemCount,
          totalMrp: pricing.totalMrp,
          sellingSubtotal: pricing.sellingSubtotal,
          productDiscount: pricing.productDiscount,
          couponCode: pricing.appliedCoupon?.code || null,
          couponDiscount: pricing.couponDiscount,
          deliveryFee: pricing.deliveryFee,
          isFreeDelivery: pricing.isFreeDelivery,
          finalPayable: pricing.finalPayable,
          totalSavings: pricing.totalSavings,
        },
      };

      // Clear card state in memory immediately
      setCard({ number: '', holder: '', expiry: '', cvv: '' });

      completeOrder(snapshot);
      navigate('/success', { replace: true });
    }, 1900);
  };

  if (items.length === 0) {
    return (
      <section aria-labelledby="checkout-empty-heading" className="max-w-lg mx-auto my-10 sm:my-16">
        <div className="bg-[var(--color-white)] border border-[var(--color-border)] rounded-lg px-6 py-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#FCE8E9] flex items-center justify-center mb-4">
            <ShoppingBag className="w-8 h-8 text-[var(--color-racing-red)]" aria-hidden="true" />
          </div>
          <h1
            id="checkout-empty-heading"
            className="text-2xl sm:text-3xl font-bold text-[var(--color-primary-navy)]"
          >
            Your bag is empty
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-text-secondary)] mt-2">
            Add at least one 1:64 diecast model to your shopping bag before proceeding to checkout.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md bg-[var(--color-racing-red)] hover:bg-[#AA0D12] text-white text-sm font-semibold transition-colors"
            >
              <span>Explore collection</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/bag"
              className="inline-flex items-center justify-center h-11 px-5 rounded-md border border-[var(--color-border)] text-[var(--color-primary-navy)] text-sm font-semibold hover:border-[var(--color-primary-navy)] transition-colors"
            >
              View bag
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const isCod = effectivePaymentMethod === 'cod';
  const mobileCtaLabel = isCod
    ? `Place order • ${formatINR(pricing.finalPayable)}`
    : `Pay ${formatINR(pricing.finalPayable)}`;

  return (
    <section aria-labelledby="checkout-heading" className="w-full pb-20 lg:pb-0">
      {/* Header */}
      <div className="mb-5 sm:mb-7">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--color-racing-red)]">
            Checkout
          </p>
          <Link
            to="/bag"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[var(--color-primary-navy)] hover:text-[var(--color-racing-red)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to bag</span>
          </Link>
        </div>
        <h1
          id="checkout-heading"
          className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--color-primary-navy)] mt-0.5"
        >
          Checkout
        </h1>
      </div>

      {/* Simulated Payment Failure Banner */}
      {paymentFailure && (
        <div
          role="alert"
          className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-[#FFF5F5] border border-[var(--color-racing-red)] text-sm"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="w-5 h-5 text-[var(--color-racing-red)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="font-bold text-[var(--color-racing-red)]">{paymentFailure.title}</p>
              <p className="text-xs sm:text-sm text-[var(--color-primary-navy)] mt-0.5">
                {paymentFailure.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setPaymentFailure(null);
              if (upiId.trim().toLowerCase() === 'fail@upi') {
                setUpiId('demo@upi');
              }
            }}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-[4px] bg-[var(--color-racing-red)] hover:bg-[#AA0D12] text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Retry with demo@upi</span>
          </button>
        </div>
      )}

      {/* 2-Column Desktop / Stacked Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <AddressSection
            addresses={addresses}
            selectedAddressId={selectedAddress?.id}
            onSelectAddress={setSelectedAddressId}
            onSaveAddress={handleSaveAddress}
          />

          <PaymentMethodsSection
            paymentMethod={effectivePaymentMethod}
            onSelectMethod={(next) => {
              setPaymentFailure(null);
              setPaymentMethod(next);
            }}
            upiOption={upiOption}
            onSelectUpiOption={(next) => {
              setPaymentFailure(null);
              setUpiOption(next);
            }}
            upiId={upiId}
            onUpiIdChange={(val) => {
              setPaymentFailure(null);
              setUpiId(val);
            }}
            upiError={upiId.length > 0 && !upiValidation.valid ? upiValidation.message : ''}
            card={card}
            onCardChange={handleCardChange}
            cardErrors={cardTouched ? cardValidation.errors : {}}
            cardNetwork={cardNetwork}
            onFillDemoCard={handleFillDemoCard}
            selectedBank={selectedBank}
            onSelectBank={setSelectedBank}
            isCodAvailable={pricing.isCodAvailable}
            disabled={isProcessing}
          />
        </div>

        <div className="lg:col-span-5">
          <OrderSummaryCard
            items={items}
            pricing={pricing}
            paymentMethod={effectivePaymentMethod}
            canSubmit={canSubmit}
            isProcessing={isProcessing}
            onPay={() => triggerSimulatedPayment({ forceDemo: false })}
            onDemoPay={() => triggerSimulatedPayment({ forceDemo: true })}
          />
        </div>
      </div>

      {/* Mobile Sticky Bottom Pay Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--color-white)]/95 backdrop-blur-sm border-t border-[var(--color-border)] px-4 py-3 shadow-[0_-4px_12px_rgba(8,23,45,0.08)]">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-[var(--color-text-secondary)] leading-none">
              Total payable
            </p>
            <p className="text-lg font-extrabold text-[var(--color-racing-red)] leading-tight mt-0.5">
              {formatINR(pricing.finalPayable)}
            </p>
          </div>
          <button
            type="button"
            disabled={!canSubmit || isProcessing}
            onClick={() => triggerSimulatedPayment({ forceDemo: false })}
            className="flex-1 max-w-[230px] h-11 px-4 rounded-md bg-[var(--color-racing-red)] hover:bg-[#AA0D12] disabled:bg-[#D5D1CC] disabled:text-[#6B7280] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <span className="truncate">{mobileCtaLabel}</span>
                {!isCod && <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />}
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
