import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Eye, Lock, Database, Bell, Users, Mail, Phone } from 'lucide-react';

export default function PrivacyPolicy() {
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
              <Shield className="w-6 h-6 text-sage-600" />
              <h1 className="text-xl font-serif font-bold text-forest-800">Privacy Policy</h1>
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
              Likki App is committed to protecting your privacy and personal data.
              This Privacy Policy explains how we collect, use, store, and protect your information.
            </p>
            <p className="text-gray-700 leading-relaxed">
              By using our platform and services, you consent to the practices described in this Privacy Policy.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4 flex items-center gap-2">
              <Database className="w-5 h-5 text-sage-600" />
              2. Information We Collect
            </h2>
            <h3 className="font-semibold text-forest-700 mt-4 mb-2">Personal Information</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Full Name</li>
              <li>Phone Number (verified via OTP)</li>
              <li>Email Address</li>
              <li>Delivery Address</li>
              <li>Payment information (processed securely through our payment gateway)</li>
            </ul>
            <h3 className="font-semibold text-forest-700 mt-4 mb-2">Automatically Collected Information</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>IP Address</li>
              <li>Browser Type and Version</li>
              <li>Device Information</li>
              <li>Pages Visited and Time Spent</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4 flex items-center gap-2">
              <Eye className="w-5 h-5 text-sage-600" />
              3. How We Use Your Information
            </h2>
            <ul className="text-gray-700 space-y-3">
              <li><strong>Order Processing:</strong> To process and fulfill your orders, including delivery and payment.</li>
              <li><strong>Communication:</strong> To send order confirmations, shipping updates, and respond to inquiries.</li>
              <li><strong>Account Management:</strong> To manage your account and provide customer support.</li>
              <li><strong>Improvement:</strong> To analyze usage patterns and improve our platform and services.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5 text-sage-600" />
              4. Data Security
            </h2>
            <ul className="text-gray-700 space-y-3">
              <li><strong>Encryption:</strong> All data transmissions are encrypted using SSL/TLS technology.</li>
              <li><strong>Secure Payment:</strong> Payment processing is handled through a secure, compliant payment gateway.</li>
              <li><strong>OTP Verification:</strong> Phone numbers are verified via One-Time Password (OTP) for account security.</li>
              <li><strong>Access Control:</strong> Personal data access is restricted to authorized personnel only.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-sage-600" />
              5. Data Sharing
            </h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We do not sell your personal information. We may share your data with:
            </p>
            <ul className="text-gray-700 space-y-3">
              <li><strong>Delivery Partners:</strong> To fulfill and deliver your orders.</li>
              <li><strong>Payment Processors:</strong> For secure payment processing.</li>
              <li><strong>SMS Providers:</strong> For OTP verification and order updates.</li>
              <li><strong>Legal Authorities:</strong> When required by applicable law.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">6. Your Rights</h2>
            <ul className="text-gray-700 space-y-3">
              <li><strong>Access:</strong> Request a copy of your personal data we hold.</li>
              <li><strong>Correction:</strong> Request correction of inaccurate or incomplete data.</li>
              <li><strong>Deletion:</strong> Request deletion of your personal data (subject to legal requirements).</li>
              <li><strong>Withdraw Consent:</strong> Withdraw consent for marketing communications at any time.</li>
            </ul>
            <p className="text-gray-700 mt-4">
              To exercise these rights, contact us at <a href="mailto:contact@likki.app" className="text-sage-600 hover:underline">contact@likki.app</a>.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">7. Cookies</h2>
            <p className="text-gray-700 leading-relaxed">
              We use essential cookies to ensure our platform functions properly — for authentication, cart functionality, and security.
              We do not use tracking cookies for advertising purposes without your explicit consent.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">8. Data Retention</h2>
            <p className="text-gray-700 leading-relaxed">
              We retain your personal data for as long as necessary to fulfill the purposes outlined in this policy or as required by applicable law.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">9. Children's Privacy</h2>
            <p className="text-gray-700 leading-relaxed">
              Our services are not intended for individuals under 18 years of age. We do not knowingly collect
              personal information from children.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-sage-600" />
              10. Updates to This Policy
            </h2>
            <p className="text-gray-700 leading-relaxed">
              We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated date.
              Continued use of our services after changes constitutes acceptance of the updated policy.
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
          Your privacy is important to us. Thank you for trusting Likki App.
        </p>
      </main>
    </div>
  );
}
