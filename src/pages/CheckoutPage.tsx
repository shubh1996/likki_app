import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CreditCard, Loader, AlertCircle, Sparkles, X, Check, Truck, MapPin, Gift, Tag } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { usePhoneAuth } from '../context/PhoneAuthContext';
import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5230/api';

const INDIAN_STATES = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

const FREE_SHIPPING_COUPON = 'FLOWHERSHIP';
const FREE_SHIPPING_COUPON_LABEL = 'Grand Launch Offer';
const COUPON_CODE = 'BLOOMFAM10';
const COUPON_DISCOUNT_PERCENT = 10;

export default function CheckoutPage() {
    const navigate = useNavigate();
    const { isAuthenticated, user, token } = usePhoneAuth();
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { items, getTotal, clearCart } = useCartStore();
    const [couponApplied, setCouponApplied] = useState(false);
    const freeShippingCoupon = true;
    const [pinChecked, setPinChecked] = useState(false);
    const [checkedPin, setCheckedPin] = useState('');
    const [formData, setFormData] = useState({
        email: '',
        firstName: '',
        lastName: '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
    });
    const [giftNote, setGiftNote] = useState('');

    const isKarnataka = formData.state.toLowerCase() === 'karnataka';
    const subtotal = getTotal();

    const shippingCost = useMemo(() => {
        if (!pinChecked || !formData.state) return 0;
        if (freeShippingCoupon) return 0;
        if (isKarnataka) {
            return subtotal >= 499 ? 0 : 49;
        }
        return subtotal >= 999 ? 0 : 99;
    }, [pinChecked, formData.state, isKarnataka, subtotal, freeShippingCoupon]);

    const couponDiscount = couponApplied ? Math.round(subtotal * COUPON_DISCOUNT_PERCENT / 100) : 0;
    const totalAmount = subtotal + shippingCost - couponDiscount;

    const freeShippingThreshold = isKarnataka ? 499 : 999;
    const amountToFreeShipping = pinChecked && formData.state
        ? Math.max(0, freeShippingThreshold - subtotal)
        : 0;

    const checkPin = useCallback(() => {
        if (formData.zipCode.length !== 6 || !/^\d{6}$/.test(formData.zipCode)) {
            toast.error('Please enter a valid 6-digit PIN code');
            return;
        }
        if (!formData.state) {
            toast.error('Please select a state first');
            return;
        }
        setCheckedPin(formData.zipCode);
        setPinChecked(true);
        toast.success('Delivery available for this PIN code!');
    }, [formData.zipCode, formData.state]);

    // Redirect to home if cart is empty
    useEffect(() => {
        if (items.length === 0) {
            navigate('/', { replace: true });
        }
    }, [items.length, navigate]);

    // Redirect to login if not authenticated
    useEffect(() => {
        if (!isAuthenticated || !user) {
            navigate('/login', { state: { from: '/checkout' }, replace: true });
        }
    }, [isAuthenticated, user, navigate]);


    // Pre-fill form with user profile data when authenticated
    useEffect(() => {
        if (isAuthenticated && user) {
            setFormData((prev) => ({
                ...prev,
                email: user.email || '',
                firstName: user.fullName?.split(' ')[0] || '',
                lastName: user.fullName?.split(' ')[1] || '',
                address: user.address || '',
                city: user.city || '',
                state: user.state || '',
                zipCode: user.zipCode || '',
            }));
        }
    }, [isAuthenticated, user]);

    if (!isAuthenticated || !user || items.length === 0) {
        return null;
    }

    const applyBloomFam = () => {
        setCouponApplied(true);
        toast.success(`${COUPON_CODE} applied! ${COUPON_DISCOUNT_PERCENT}% off`);
    };

    const removeBloomFam = () => {
        setCouponApplied(false);
        toast('Discount removed');
    };

    const handlePayment = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsProcessing(true);

        try {
            if (!formData.email || !formData.firstName || !formData.address || !formData.city || !formData.state || !formData.zipCode) {
                throw new Error('Please fill in all required fields');
            }

            if (!pinChecked) {
                throw new Error('Please check your PIN code for delivery availability');
            }

            const notes = [
                couponApplied ? `Coupon: ${COUPON_CODE} (-₹${couponDiscount})` : '',
                freeShippingCoupon ? `Coupon: ${FREE_SHIPPING_COUPON} (Free Shipping)` : '',
                giftNote.trim() ? `Gift Note: ${giftNote.trim()}` : '',
            ].filter(Boolean).join(' | ');

            const response = await fetch(`${API_BASE_URL}/payment/verify`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    orderRef: `LOCAL-${Date.now()}`,
                    amount: totalAmount,
                    deliveryAddress: `${formData.address}, ${formData.city}, ${formData.state} - ${formData.zipCode}`,
                    notes,
                    items: items.map(item => ({
                        productId: item.product.id,
                        quantity: item.quantity,
                        selectedCombo: item.selectedCombos.length > 0 ? item.selectedCombos.map(c => c.name).join(', ') : null,
                        selectedQuantityStems: item.selectedQuantity?.stems || null,
                        unitPrice: item.totalPrice / item.quantity,
                    })),
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to place order');
            }

            const data = await response.json();

            if (data.success) {
                toast.success('Order placed successfully!');
                clearCart();
                navigate('/order-confirmed', { replace: true, state: { orderId: data.orderNumber } });
            } else {
                throw new Error(data.message || 'Failed to place order');
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Order failed';
            toast.error(errorMessage);
            setError(errorMessage);
            setIsProcessing(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (name === 'zipCode' || name === 'state') {
            if (name === 'zipCode' && value !== checkedPin) {
                setPinChecked(false);
            }
            if (name === 'state') {
                setPinChecked(false);
            }
        }
    };

    return (
        <div className="min-h-screen bg-cream-100">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center h-16">
                        <Link
                            to="/"
                            className="flex items-center gap-2 text-forest-700 hover:text-sage-500 transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span className="font-medium">Back to Shop</span>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Checkout Content */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-3xl md:text-4xl font-serif font-bold text-forest-800 mb-8">Checkout</h1>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Form Section */}
                    <form onSubmit={handlePayment} className="space-y-6">
                        {error && (
                            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-red-800 font-medium">Payment Error</p>
                                    <p className="text-red-700 text-sm">{error}</p>
                                </div>
                            </div>
                        )}

                        <div>
                            <h3 className="text-xl font-serif font-semibold text-forest-800 mb-4">
                                Contact Information
                            </h3>
                            <input
                                type="email"
                                name="email"
                                placeholder="Email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="input-field"
                            />
                        </div>

                        <div>
                            <h3 className="text-xl font-serif font-semibold text-forest-800 mb-4">
                                Shipping Address
                            </h3>
                            <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <input
                                        type="text"
                                        name="firstName"
                                        placeholder="First Name"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        required
                                        className="input-field"
                                    />
                                    <input
                                        type="text"
                                        name="lastName"
                                        placeholder="Last Name"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        required
                                        className="input-field"
                                    />
                                </div>
                                <input
                                    type="text"
                                    name="address"
                                    placeholder="Address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    required
                                    className="input-field"
                                />
                                <input
                                    type="text"
                                    name="city"
                                    placeholder="City"
                                    value={formData.city}
                                    onChange={handleChange}
                                    required
                                    className="input-field"
                                />
                                <select
                                    name="state"
                                    value={formData.state}
                                    onChange={handleChange}
                                    required
                                    className="input-field"
                                >
                                    <option value="">Select State</option>
                                    {INDIAN_STATES.map((s) => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="text"
                                            name="zipCode"
                                            placeholder="PIN Code"
                                            value={formData.zipCode}
                                            onChange={handleChange}
                                            required
                                            maxLength={6}
                                            inputMode="numeric"
                                            pattern="\d{6}"
                                            className="input-field pl-9"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={checkPin}
                                        disabled={formData.zipCode.length !== 6 || !formData.state}
                                        className={`px-5 rounded-lg font-medium text-sm transition-all flex-shrink-0 ${
                                            pinChecked
                                                ? 'bg-green-100 text-green-700 border border-green-200'
                                                : 'bg-sage-600 hover:bg-sage-700 text-white disabled:opacity-40 disabled:cursor-not-allowed'
                                        }`}
                                    >
                                        {pinChecked ? (
                                            <span className="flex items-center gap-1.5">
                                                <Check className="w-4 h-4" />
                                                Checked
                                            </span>
                                        ) : (
                                            'Check'
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Shipping info badge */}
                        {pinChecked && formData.state && (
                            <div className="rounded-xl border border-sage-200 bg-sage-50/60 p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Truck className="w-4 h-4 text-sage-600" />
                                    <span className="text-sm font-semibold text-forest-800">Delivery to {formData.state} — {formData.zipCode}</span>
                                </div>
                                {shippingCost === 0 ? (
                                    <p className="text-sm text-sage-700 flex items-center gap-1.5">
                                        <Check className="w-3.5 h-3.5 text-green-600" />
                                        Free shipping on your order!
                                    </p>
                                ) : (
                                    <p className="text-sm text-forest-600">
                                        Shipping: <span className="font-semibold">₹{shippingCost}</span>
                                        {amountToFreeShipping > 0 && (
                                            <span className="text-sage-600 ml-1">
                                                &middot; Add ₹{amountToFreeShipping.toFixed(0)} more for free shipping
                                            </span>
                                        )}
                                    </p>
                                )}
                            </div>
                        )}
                        {!pinChecked && formData.zipCode.length > 0 && (
                            <p className="text-xs text-amber-600 flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" />
                                Click "Check" to verify delivery for this PIN code
                            </p>
                        )}

                        {/* Gift Note Section */}
                        <div>
                            <h3 className="text-xl font-serif font-semibold text-forest-800 mb-4 flex items-center gap-2">
                                <Gift className="w-5 h-5" />
                                Add a Gift Note <span className="text-sm font-normal text-sage-500">(Optional)</span>
                            </h3>
                            <div className="bg-rose-50/50 rounded-xl p-4 border border-rose-100">
                                <textarea
                                    value={giftNote}
                                    onChange={(e) => setGiftNote(e.target.value)}
                                    placeholder="Write a personal message to include with your flowers..."
                                    maxLength={200}
                                    rows={3}
                                    className="w-full bg-white border border-rose-200 rounded-lg px-4 py-3 text-forest-800 placeholder-sage-400 focus:ring-2 focus:ring-rose-200 focus:border-rose-300 outline-none resize-none text-sm"
                                />
                                <p className="text-xs text-sage-500 mt-2 text-right">{giftNote.length}/200 characters</p>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-xl font-serif font-semibold text-forest-800 mb-4 flex items-center gap-2">
                                <CreditCard className="w-5 h-5" />
                                Payment
                            </h3>
                            <div className="bg-sage-50 rounded-xl p-4 border border-sage-200">
                                <p className="text-forest-700 text-sm">
                                    Your order will be placed on submission. We accept UPI, Credit/Debit Cards, Net Banking, and Wallets.
                                </p>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isProcessing || items.length === 0}
                            className="btn-secondary w-full text-lg py-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isProcessing ? (
                                <>
                                    <Loader className="w-5 h-5 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>Pay ₹{totalAmount.toFixed(2)}</>
                            )}
                        </button>

                        <p className="text-xs text-center text-gray-500">
                            Your information is encrypted and secure.
                        </p>
                    </form>

                    {/* Order Summary */}
                    <div>
                        <h3 className="text-xl font-serif font-semibold text-forest-800 mb-4">
                            Order Summary
                        </h3>
                        <div className="space-y-4 mb-6">
                            {items.map((item) => (
                                <div key={item.product.id} className="flex gap-4 pb-4 border-b border-sage-100">
                                    <img
                                        src={item.product.images[0]}
                                        alt={item.product.name}
                                        className="w-20 h-20 object-cover rounded-lg"
                                    />
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-forest-800">{item.product.name}</h4>
                                        <p className="text-sm text-forest-600">
                                            {item.selectedQuantity?.stems || 0} stems × {item.quantity}
                                        </p>
                                        {item.selectedCombos.length > 0 && (
                                            <p className="text-xs text-sage-600 mt-1">
                                                + {item.selectedCombos.map(c => c.name).join(', ')}
                                            </p>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-forest-800">₹{item.totalPrice}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Coupon Badges — always show both, stackable */}
                        <div className="space-y-3 mb-4">
                            {/* Grand Launch Offer — always applied, no X */}
                            <div className="w-full rounded-xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 p-4 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="flex-shrink-0 rounded-lg bg-amber-100 p-2">
                                        <Sparkles className="w-5 h-5 text-amber-600" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="text-sm font-bold text-amber-800">{FREE_SHIPPING_COUPON_LABEL}</span>
                                            <span className="inline-flex items-center rounded-full bg-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-700 tracking-wide uppercase">
                                                Free Shipping
                                            </span>
                                            <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-bold text-green-700">
                                                Applied
                                            </span>
                                        </div>
                                        <p className="text-xs text-amber-700 mt-0.5">
                                            Shipping is on us — enjoy free delivery!
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* BLOOMFAM10 — tap to apply or applied */}
                            {couponApplied ? (
                                <div className="w-full rounded-xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 p-4 shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="flex-shrink-0 rounded-lg bg-amber-100 p-2">
                                            <Tag className="w-5 h-5 text-amber-600" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-sm font-bold text-amber-800">BloomFam Exclusive</span>
                                                <span className="inline-flex items-center rounded-full bg-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-700 tracking-wide uppercase">
                                                    {COUPON_DISCOUNT_PERCENT}% OFF
                                                </span>
                                                <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-bold text-green-700">
                                                    Applied
                                                </span>
                                            </div>
                                            <p className="text-xs text-amber-700 mt-0.5">
                                                You're saving ₹{couponDiscount} on this order!
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={removeBloomFam}
                                            className="p-1 rounded-full hover:bg-amber-200 transition-colors flex-shrink-0"
                                        >
                                            <X className="w-4 h-4 text-amber-600" />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={applyBloomFam}
                                    className="w-full group rounded-xl border-2 border-dashed border-forest-400 bg-gradient-to-r from-sage-50 to-forest-50 p-4 text-left transition-all hover:border-forest-500 hover:shadow-md"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex-shrink-0 rounded-lg bg-forest-100 p-2 group-hover:bg-forest-200 transition-colors">
                                            <Tag className="w-5 h-5 text-forest-600" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-sm font-bold text-forest-700">BloomFam Exclusive</span>
                                                <span className="inline-flex items-center rounded-full bg-forest-100 px-2 py-0.5 text-[11px] font-bold text-forest-600 tracking-wide">
                                                    {COUPON_DISCOUNT_PERCENT}% OFF
                                                </span>
                                            </div>
                                            <p className="text-xs text-forest-500 mt-0.5">
                                                Tap to apply <span className="font-mono font-bold tracking-wider text-forest-700">{COUPON_CODE}</span>
                                            </p>
                                        </div>
                                        <span className="text-xs font-bold text-forest-500 group-hover:text-forest-700 transition-colors uppercase tracking-wide flex-shrink-0">
                                            Apply →
                                        </span>
                                    </div>
                                </button>
                            )}
                        </div>

                        <div className="space-y-3 text-lg">
                            <div className="flex justify-between">
                                <span className="text-forest-700">Subtotal</span>
                                <span className="font-semibold text-forest-800">₹{subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-forest-700">Shipping</span>
                                {!pinChecked ? (
                                    <span className="text-sm text-amber-600 font-medium">Enter PIN to check</span>
                                ) : shippingCost === 0 ? (
                                    <span className="font-semibold text-sage-600">Free</span>
                                ) : (
                                    <span className="font-semibold text-forest-800">₹{shippingCost}</span>
                                )}
                            </div>
                            {couponApplied && (
                                <div className="flex justify-between text-amber-700">
                                    <span>Discount ({COUPON_DISCOUNT_PERCENT}%)</span>
                                    <span className="font-semibold">-₹{couponDiscount}</span>
                                </div>
                            )}
                            <div className="flex justify-between pt-3 border-t-2 border-sage-200">
                                <span className="font-bold text-forest-800">Total</span>
                                <span className="text-2xl font-bold text-forest-800">
                                    ₹{totalAmount.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
