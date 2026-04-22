import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import ProductListing from '../components/ProductListing';
import Cart from '../components/Cart';

export default function Home() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const navigate = useNavigate();

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-cream-100">
      <Header onCartClick={() => setIsCartOpen(true)} />
      <main>
        <ProductListing />
      </main>
      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={handleCheckout}
      />

      {/* Footer */}
      <footer className="bg-forest-900 text-cream-100 py-16 mt-20 relative overflow-hidden">
        {/* Subtle texture or decorative element could go here */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-sage-400 via-terracotta-400 to-sage-400 opacity-20"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid md:grid-cols-4 gap-12 text-center md:text-left">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-6 justify-center md:justify-start">
                <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/5 hover:bg-white/15 transition-colors duration-300">
                  <img src="/vite.svg" alt="Likki App logo" className="h-20 w-auto mix-blend-lighten" />
                </div>
              </div>
              <p className="text-cream-300 text-base max-w-sm mb-6 leading-relaxed">
                Handcrafted everlasting botanicals that honor nature. Sustainable beauty, forever in bloom.
              </p>
              <div className="flex gap-4 justify-center md:justify-start">
                <a
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cream-300 hover:text-cream-100 transition-colors"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                </a>
              </div>
            </div>
            <div>
              <h4 className="font-serif text-lg font-semibold mb-6 text-cream-50">Our Promise</h4>
              <ul className="space-y-3 text-sm text-cream-300">
                <li className="flex items-center gap-2 justify-center md:justify-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage-400"></span>
                  100% Recycled Materials
                </li>
                <li className="flex items-center gap-2 justify-center md:justify-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage-400"></span>
                  Plantable Seeds Inside
                </li>
                <li className="flex items-center gap-2 justify-center md:justify-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage-400"></span>
                  Handcrafted With Love
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-serif text-lg font-semibold mb-6 text-cream-50">Connect</h4>
              <p className="text-sm text-cream-300 leading-relaxed mb-4">
                Email: contact@likki.app<br />
                Mon-Sat: 10am-6pm IST
              </p>
              <a
                href="/feedback"
                className="inline-flex items-center gap-2 text-sm text-cream-200 hover:text-white transition-colors mt-2"
              >
                Share your feedback →
              </a>
            </div>
          </div>
          <div className="mt-16 pt-8 border-t border-forest-800 text-center">
            <p className="text-xs text-cream-400 tracking-widest uppercase mb-2">&copy; 2025 Likki App. All rights reserved.</p>
            <div className="flex justify-center gap-4 mt-3 mb-2">
              <a href="/terms" className="text-xs text-cream-400 hover:text-cream-200 transition-colors">Terms & Conditions</a>
              <span className="text-cream-600">|</span>
              <a href="/privacy" className="text-xs text-cream-400 hover:text-cream-200 transition-colors">Privacy Policy</a>
              <span className="text-cream-600">|</span>
              <a href="/feedback" className="text-xs text-cream-400 hover:text-cream-200 transition-colors">Feedback</a>
            </div>
            <p className="text-[10px] text-forest-300">Made with love for the planet.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
