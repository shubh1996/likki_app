import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Loader, AlertCircle, User, Check, ArrowLeft } from 'lucide-react';
import { usePhoneAuth } from '../context/PhoneAuthContext';

interface LocationState {
  phoneNumber: string;
  otp: string;
}

export default function AccountCreation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { createAccount, isLoading, error, clearError } = usePhoneAuth();

  const state = location.state as LocationState | undefined;
  const [phoneNumber] = useState(state?.phoneNumber || '');
  const [otp] = useState(state?.otp || '');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
  });

  // Redirect to login if no phone/otp in state (user navigated directly)
  useEffect(() => {
    if (!phoneNumber || !otp) {
      navigate('/login');
    }
  }, [phoneNumber, otp, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setTermsError(false);

    // Validate form
    if (
      !formData.fullName ||
      !formData.email ||
      !formData.address ||
      !formData.city ||
      !formData.state ||
      !formData.zipCode
    ) {
      alert('Please fill in all fields');
      return;
    }

    // Check terms acceptance
    if (!acceptedTerms) {
      setTermsError(true);
      return;
    }

    const result = await createAccount({
      phoneNumber,
      otp,
      ...formData,
    });

    if (result.success) {
      navigate('/products');
    }
  };

  // Redirect if no valid state
  if (!phoneNumber || !otp) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sage-50 to-mint-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-sage-50 rounded-lg transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5 text-forest-600" />
        </button>
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-sage-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-sage-600" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-forest-800 mb-2">Create Your Profile</h1>
          <p className="text-gray-600">Complete your profile to start ordering</p>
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

        {/* Phone Display */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Phone Number:</strong> {phoneNumber}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Full Name */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Priya Sharma"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sage-500"
              required
            />
          </div>

          {/* Email */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="john@example.com"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sage-500"
              required
            />
          </div>

          {/* Address */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Street Address *</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="123, MG Road, Koramangala"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sage-500"
              required
            />
          </div>

          {/* City */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Mumbai"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sage-500"
              required
            />
          </div>

          {/* State */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleChange}
              placeholder="Maharashtra"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sage-500"
              required
            />
          </div>

          {/* Zip Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">PIN Code *</label>
            <input
              type="text"
              name="zipCode"
              value={formData.zipCode}
              onChange={handleChange}
              placeholder="560001"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sage-500"
              required
            />
          </div>

          {/* Terms and Conditions */}
          <div className="md:col-span-2">
            <div
              className={`p-4 rounded-lg border-2 transition-colors cursor-pointer ${
                termsError
                  ? 'border-red-300 bg-red-50'
                  : acceptedTerms
                    ? 'border-sage-300 bg-sage-50'
                    : 'border-gray-200 bg-gray-50 hover:border-gray-300'
              }`}
              onClick={() => {
                setAcceptedTerms(!acceptedTerms);
                setTermsError(false);
              }}
            >
              <div className="flex items-start gap-3">
                <div className={`w-6 h-6 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                  acceptedTerms
                    ? 'bg-sage-600 border-sage-600'
                    : termsError
                      ? 'border-red-400'
                      : 'border-gray-300'
                }`}>
                  {acceptedTerms && <Check className="w-4 h-4 text-white" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-700">
                    I agree to the{' '}
                    <Link
                      to="/terms"
                      className="text-sage-600 hover:text-sage-700 underline font-medium"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Terms and Conditions
                    </Link>
                    {' '}and{' '}
                    <Link
                      to="/privacy"
                      className="text-sage-600 hover:text-sage-700 underline font-medium"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Privacy Policy
                    </Link>
                    {' '}of Likki App. I understand that my personal information will be processed in accordance with Indian data protection laws.
                  </p>
                  {termsError && (
                    <p className="text-red-600 text-xs mt-2 font-medium">
                      Please accept the Terms and Conditions to continue
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-sage-600 hover:bg-sage-700 disabled:bg-gray-300 text-white font-medium py-3 rounded-lg transition flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Create Account & Continue'
              )}
            </button>
          </div>
        </form>

        {/* Note */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Your information is securely stored and protected under Indian data protection regulations.
        </p>
      </div>
    </div>
  );
}
