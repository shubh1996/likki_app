import { ShoppingCart, Menu, User, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { usePhoneAuth } from '../context/PhoneAuthContext';
import { useState } from 'react';

interface HeaderProps {
    onCartClick: () => void;
}

export default function Header({ onCartClick }: HeaderProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const itemCount = useCartStore((state) => state.getItemCount());
    const { isAuthenticated } = usePhoneAuth();

    return (
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <img
                            src="/vite.svg"
                            alt="Likki App"
                            className="h-8 w-auto object-contain transition-transform duration-500 group-hover:scale-110"
                        />
                        <span className="text-xl font-bold text-forest-800 tracking-tight">Likki App</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-8">
                        <a href="#" className="text-forest-700 hover:text-sage-500 transition-colors font-medium">
                            Shop
                        </a>
                        <Link
                            to="/faq"
                            className="text-forest-700 hover:text-sage-500 transition-colors font-medium flex items-center gap-1"
                        >
                            <HelpCircle className="w-4 h-4" />
                            FAQ
                        </Link>
                    </nav>

                    {/* Cart & User Icons */}
                    <div className="flex items-center gap-2">
                        {/* User Profile/Login */}
                        <Link
                            to={isAuthenticated ? "/profile" : "/login"}
                            className="relative p-2 hover:bg-sage-50 rounded-full transition-colors"
                            aria-label={isAuthenticated ? "Profile" : "Login"}
                        >
                            <User className="w-6 h-6 text-forest-800" />
                            {isAuthenticated && (
                                <span className="absolute -top-1 -right-1 bg-green-500 rounded-full w-2.5 h-2.5" />
                            )}
                        </Link>

                        {/* Cart */}
                        <button
                            onClick={onCartClick}
                            className="relative p-2 hover:bg-sage-50 rounded-full transition-colors"
                            aria-label="Shopping cart"
                        >
                            <ShoppingCart className="w-6 h-6 text-forest-800" />
                            {itemCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-terracotta-400 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-scale-in">
                                    {itemCount}
                                </span>
                            )}
                        </button>

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setMenuOpen(!menuOpen)}
                            className="md:hidden p-2 hover:bg-sage-50 rounded-full transition-colors"
                            aria-label="Menu"
                        >
                            <Menu className="w-6 h-6 text-forest-800" />
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {menuOpen && (
                    <nav className="md:hidden py-4 border-t border-sage-100 animate-slide-up">
                        <a href="#" className="block py-2 text-forest-700 hover:text-sage-500 transition-colors">
                            Shop
                        </a>
                        <Link to="/faq" className="flex items-center gap-2 py-2 text-forest-700 hover:text-sage-500 transition-colors">
                            <HelpCircle className="w-4 h-4" />
                            FAQ
                        </Link>
                        <div className="border-t border-sage-100 mt-2 pt-2">
                            {isAuthenticated ? (
                                <>
                                    <Link to="/profile" className="block py-2 text-forest-700 hover:text-sage-500 transition-colors">
                                        My Profile
                                    </Link>
                                    <Link to="/orders" className="block py-2 text-forest-700 hover:text-sage-500 transition-colors">
                                        My Orders
                                    </Link>
                                </>
                            ) : (
                                <Link to="/login" className="block py-2 text-sage-600 font-medium hover:text-sage-700 transition-colors">
                                    Login / Sign Up
                                </Link>
                            )}
                        </div>
                    </nav>
                )}
            </div>
        </header>
    );
}
