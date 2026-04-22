import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Shield, Truck, CreditCard, Phone, Mail } from 'lucide-react';

export default function TermsAndConditions() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-sage-50">
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-sage-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-sage-50 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-forest-600" />
            </button>
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6 text-sage-600" />
              <h1 className="text-xl font-serif font-bold text-forest-800">Terms and Conditions</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-6 md:p-10">
          <p className="text-sm text-gray-500 mb-8">Last Updated: [Date]</p>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">1. Introduction</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Welcome to Likki App. These Terms and Conditions govern your use of our platform and the purchase of our products.
            </p>
            <p className="text-gray-700 leading-relaxed">
              By accessing our platform or placing an order, you agree to be bound by these Terms and Conditions.
              Please read them carefully before making any purchase.
            </p>
          </section>

          <section className="mb-8 p-4 bg-sage-50 rounded-xl">
            <h3 className="font-semibold text-forest-800 mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-sage-600" />
              Contact Information
            </h3>
            <div className="text-gray-700 text-sm space-y-1">
              <p><strong>Brand:</strong> Likki App</p>
              <p><strong>Email:</strong> contact@likki.app</p>
              <p><strong>Support Hours:</strong> Monday - Saturday, 10:00 AM - 6:00 PM</p>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">2. Products and Services</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Likki App offers a curated selection of products. All listings are:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Subject to availability</li>
              <li>Photographed to accurately represent items, though colors may vary slightly due to screen settings</li>
              <li>Described as accurately as possible; slight variations may occur</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-sage-600" />
              3. Pricing and Payment
            </h2>
            <ul className="text-gray-700 space-y-3">
              <li><strong>Currency:</strong> All prices are listed in Indian Rupees (INR) inclusive of applicable taxes.</li>
              <li><strong>Payment Methods:</strong> We accept UPI, Credit/Debit Cards, Net Banking, and digital wallets.</li>
              <li><strong>Payment Security:</strong> All transactions are processed through a secure payment gateway.</li>
              <li><strong>Price Changes:</strong> We reserve the right to modify prices. The price at the time of order placement will be honored.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-sage-600" />
              4. Shipping and Delivery
            </h2>
            <ul className="text-gray-700 space-y-3">
              <li><strong>Processing Time:</strong> Orders are typically processed within 2-3 business days.</li>
              <li><strong>Delivery Time:</strong> Standard delivery takes 5-7 business days depending on your location.</li>
              <li><strong>Shipping Charges:</strong> Calculated at checkout based on delivery location and order value.</li>
              <li><strong>Tracking:</strong> You will receive tracking information once your order is shipped.</li>
              <li><strong>Delivery Issues:</strong> Please inspect your package upon delivery and report any damage within 24 hours.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">5. Returns and Refunds</h2>
            <div className="bg-terracotta-50 border border-terracotta-200 rounded-xl p-4 mb-6">
              <h3 className="font-bold text-terracotta-700 mb-2">3-Day Return Policy</h3>
              <p className="text-gray-700 text-sm leading-relaxed">
                We offer a <strong>3-day return window</strong> from the date of delivery. Returns are subject to quality inspection.
              </p>
            </div>
            <ul className="text-gray-700 space-y-3">
              <li><strong>Return Window:</strong> Returns must be initiated within 3 days of delivery.</li>
              <li><strong>Return Eligibility:</strong> Products must be unused, in original packaging, and in the same condition as received.</li>
              <li><strong>Damaged Products:</strong> Contact us within 24 hours with photos. We will arrange for a replacement or refund after verification.</li>
              <li><strong>Refund Process:</strong> Refunds are processed within 7-10 business days to the original payment method after inspection.</li>
              <li><strong>Non-Returnable Items:</strong> Customized or personalized orders cannot be returned unless defective.</li>
            </ul>
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                <strong>To initiate a return:</strong> Email contact@likki.app with your order number, reason, and photos of the product.
              </p>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">6. User Accounts</h2>
            <ul className="text-gray-700 space-y-3">
              <li>You must provide accurate information when creating an account.</li>
              <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
              <li>Phone number verification via OTP is required for account security.</li>
              <li>We reserve the right to suspend or terminate accounts that violate these terms.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">7. Intellectual Property</h2>
            <p className="text-gray-700 leading-relaxed">
              All content on our platform, including text, images, logos, and designs, is the property of Likki App.
              Unauthorized use, reproduction, or distribution is strictly prohibited.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">8. Limitation of Liability</h2>
            <p className="text-gray-700 leading-relaxed">
              Likki App shall not be liable for any indirect, incidental, or consequential damages arising from your use of our products or services.
              Our total liability shall not exceed the amount paid for the specific product in question.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">9. Governing Law</h2>
            <p className="text-gray-700 leading-relaxed">
              These Terms and Conditions are governed by applicable laws. Any disputes shall be resolved through mutual agreement or applicable legal channels.
            </p>
          </section>

          <section className="p-6 bg-forest-50 rounded-xl">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">Contact Us</h2>
            <div className="space-y-2">
              <p className="flex items-center gap-2 text-gray-700">
                <Mail className="w-4 h-4 text-sage-600" />
                <a href="mailto:contact@likki.app" className="text-sage-600 hover:underline">contact@likki.app</a>
              </p>
              <p className="flex items-center gap-2 text-gray-700">
                <Phone className="w-4 h-4 text-sage-600" />
                Support: Mon–Sat, 10:00 AM – 6:00 PM
              </p>
            </div>
          </section>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          By using Likki App, you agree to these Terms and Conditions.
        </p>
      </main>
    </div>
  );
}
