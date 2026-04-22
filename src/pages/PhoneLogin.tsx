import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Phone, Loader, AlertCircle } from 'lucide-react';
import { usePhoneAuth } from '../context/PhoneAuthContext';
import toast from 'react-hot-toast';

export default function PhoneLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { sendOtp, verifyOtp, phoneNumber, setPhoneNumber, isLoading, error, clearError } = usePhoneAuth();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [otp, setOtp] = useState('');

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    // Validate phone format
    if (!/^\+?[1-9]\d{1,14}$/.test(phoneNumber)) {
      toast.error('Please enter a valid phone number');
      return;
    }

    const result = await sendOtp(phoneNumber);
    if (result.success) {
      toast.success('OTP sent successfully');
      setStep('otp');
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (otp.length !== 6) {
      toast.error('Please enter a 6-digit OTP');
      return;
    }

    const result = await verifyOtp(phoneNumber, otp);

    if (result.success) {
      toast.success('Login successful!');
      if (result.isNewUser) {
        // New user - go to account creation
        navigate('/create-account', { state: { phoneNumber, otp } });
      } else {
        // Existing user - already logged in, go to return URL or products
        const returnUrl = location.state?.from || '/products';
        navigate(returnUrl);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sage-50 to-mint-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-sage-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Phone className="w-8 h-8 text-sage-600" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-forest-800 mb-2">Login</h1>
          <p className="text-gray-600">Sign in with your phone number</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-800 font-medium">Error</p>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Phone Step */}
        {step === 'phone' && (
          <form onSubmit={handlePhoneSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
              <div className="flex">
                <span className="inline-flex items-center px-4 py-3 bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg text-gray-700 font-mono">+91</span>
                <input
                  type="tel"
                  value={phoneNumber.replace(/^\+91/, '')}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setPhoneNumber('+91' + digits);
                    clearError();
                  }}
                  placeholder="9876543210"
                  maxLength={10}
                  className="w-full px-4 py-3 border border-gray-300 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-sage-500 font-mono"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Enter your 10-digit mobile number</p>
            </div>

            <button
              type="submit"
              disabled={isLoading || !phoneNumber}
              className="w-full bg-sage-600 hover:bg-sage-700 disabled:bg-gray-300 text-white font-medium py-3 rounded-lg transition flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Sending OTP...
                </>
              ) : (
                'Send OTP'
              )}
            </button>
          </form>
        )}

        {/* OTP Step */}
        {step === 'otp' && (
          <form onSubmit={handleOtpVerify} className="space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>OTP sent to:</strong> {phoneNumber}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">6-Digit OTP</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                  clearError();
                }}
                placeholder="000000"
                maxLength={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sage-500 font-mono text-3xl text-center letter-spacing-2"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || otp.length !== 6}
              className="w-full bg-sage-600 hover:bg-sage-700 disabled:bg-gray-300 text-white font-medium py-3 rounded-lg transition flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify OTP'
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('phone');
                setOtp('');
              }}
              className="w-full text-sage-600 hover:text-sage-700 font-medium py-2"
            >
              ← Change Phone Number
            </button>
          </form>
        )}

        {/* Redirect Info */}
        {location.state?.from && (
          <div className="mt-6 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              You need to log in to continue with checkout
            </p>
          </div>
        )}

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>
            Don't have an account?{' '}
            <span className="text-gray-700 font-medium">
              Create one after OTP verification
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
