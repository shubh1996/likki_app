import { useState, useEffect } from 'react';
import { api } from '../services/api';
import ProductCard from './ProductCard';
import ProductDetail from './ProductDetail';
import type { Product } from '../types/product';
import { useCartStore } from '../store/cartStore';
import { Sparkles, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

type Category = 'all' | 'category-a' | 'category-b' | 'category-c' | 'mixed';

export default function ProductListing() {
    const [selectedCategory, setSelectedCategory] = useState<Category>('all');
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const addItem = useCartStore((state) => state.addItem);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await api.getProducts();
                setProducts(data);
            } catch (error) {
                console.error('Failed to fetch products:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const allCategories: { id: Category; label: string }[] = [
        { id: 'all', label: 'All' },
        { id: 'category-a', label: 'Category A' },
        { id: 'category-b', label: 'Category B' },
        { id: 'category-c', label: 'Category C' },
        { id: 'mixed', label: 'Mixed' },
    ];

    const existingCategories = new Set(products.map((p) => p.category));
    const categories = allCategories.filter(
        (c) => c.id === 'all' || existingCategories.has(c.id)
    );

    const filteredProducts =
        selectedCategory === 'all'
            ? products
            : products.filter((p) => p.category === selectedCategory);

    const handleQuickAdd = (product: Product) => {
        const smallestOption = [...product.quantityOptions].sort((a, b) => a.priceModifier - b.priceModifier)[0];
        addItem({
            product,
            quantity: 1,
            selectedCombos: [],
            selectedQuantity: smallestOption,
        });
        toast.success(`${product.name} added to tote`);
    };

    const handleProductClick = (product: Product) => {
        setSelectedProduct(product);
        setIsDetailOpen(true);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Hero Section */}
            <div className="text-center mb-16 animate-fade-in">
                <div className="inline-flex items-center gap-2 bg-cream-200 px-4 py-2 rounded-full mb-6 border border-cream-300">
                    <Sparkles className="w-4 h-4 text-terracotta-400" />
                    <span className="text-sm font-medium text-forest-500 uppercase tracking-wider">Our Collection</span>
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-7xl font-serif font-semibold text-forest-500 mb-6 leading-tight">
                    Discover our <br className="hidden md:block" />
                    <span className="text-terracotta-400">curated</span> selection.
                </h1>
                <p className="text-lg md:text-xl text-forest-400 max-w-2xl mx-auto leading-relaxed italic">
                    "Quality you can trust"
                </p>
                <div className="mt-8 flex justify-center">
                    <div className="h-1 w-24 bg-sage-300 rounded-full opacity-50"></div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader className="w-8 h-8 text-sage-600 animate-spin" />
                </div>
            ) : (
                <>
                    {/* Category Filters */}
                    <div className="flex flex-wrap justify-center gap-3 mb-12">
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                onClick={() => setSelectedCategory(category.id)}
                                className={`px-6 py-3 rounded-full font-medium transition-all ${selectedCategory === category.id
                                    ? 'bg-sage-400 text-white shadow-lg scale-105'
                                    : 'bg-white text-forest-700 hover:bg-sage-50 border border-sage-200'
                                    }`}
                            >
                                {category.label}
                            </button>
                        ))}
                    </div>

                    {/* Product Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                        {filteredProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                onQuickAdd={handleQuickAdd}
                                onClick={handleProductClick}
                            />
                        ))}
                    </div>

                    {/* Value Proposition */}
                    <div className="mt-16">
                        <div className="bg-gradient-to-r from-sage-50 via-cream-50 to-terracotta-50 rounded-3xl p-8 md:p-12 border border-sage-100 text-center">
                            <h2 className="text-2xl md:text-3xl font-serif font-bold text-forest-700 mb-4">
                                Why Shop With <span className="text-terracotta-500">Likki</span>?
                            </h2>
                            <p className="text-gray-600 leading-relaxed max-w-xl mx-auto mb-8">
                                We offer a curated selection of quality products with secure checkout, fast delivery, and a hassle-free 3-day return policy.
                            </p>
                            <div className="flex flex-wrap gap-4 justify-center">
                                <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm">
                                    <Sparkles className="w-4 h-4 text-terracotta-400" />
                                    <span className="text-sm text-gray-700">Curated Quality</span>
                                </div>
                                <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm">
                                    <Sparkles className="w-4 h-4 text-sage-500" />
                                    <span className="text-sm text-gray-700">Secure Checkout</span>
                                </div>
                                <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm">
                                    <Sparkles className="w-4 h-4 text-forest-500" />
                                    <span className="text-sm text-gray-700">Easy Returns</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <ProductDetail
                        product={selectedProduct}
                        isOpen={isDetailOpen}
                        onClose={() => {
                            setIsDetailOpen(false);
                            setSelectedProduct(null);
                        }}
                    />
                </>
            )}
        </div>
    );
}
