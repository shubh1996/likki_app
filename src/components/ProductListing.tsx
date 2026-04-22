import { useState, useEffect } from 'react';
import { api } from '../services/api';
import ProductCard from './ProductCard';
import ProductDetail from './ProductDetail';
import type { Product } from '../types/product';
import { useCartStore } from '../store/cartStore';
import { Sparkles, Loader, Leaf, Heart, Sprout } from 'lucide-react';
import toast from 'react-hot-toast';

type Category = 'all' | 'roses' | 'peonies' | 'daisies' | 'mixed' | 'wildflowers';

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
        { id: 'roses', label: 'Roses' },
        { id: 'peonies', label: 'Peonies' },
        { id: 'daisies', label: 'Daisies' },
        { id: 'wildflowers', label: 'Wildflowers' },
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
        const smallestOption = [...product.quantityOptions].sort((a, b) => a.stems - b.stems)[0];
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
                    <span className="text-sm font-medium text-forest-500 uppercase tracking-wider">Everlasting Botanicals</span>
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-7xl font-serif font-semibold text-forest-500 mb-6 leading-tight">
                    Bring the garden <br className="hidden md:block" />
                    <span className="text-terracotta-400">indoors</span>, forever.
                </h1>
                <p className="text-lg md:text-xl text-forest-400 max-w-2xl mx-auto leading-relaxed italic">
                    "Forever, in bloom"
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

                    {/* Plantable Seeds Feature - Marketing Highlight */}
                    <div className="mt-16 relative overflow-hidden">
                        <div className="bg-gradient-to-r from-sage-50 via-cream-50 to-terracotta-50 rounded-3xl p-8 md:p-12 border border-sage-100">
                            <div className="grid md:grid-cols-2 gap-8 items-center">
                                <div>
                                    <div className="inline-flex items-center gap-2 bg-white/80 px-4 py-2 rounded-full mb-4 border border-sage-200">
                                        <Sprout className="w-4 h-4 text-sage-600" />
                                        <span className="text-xs font-semibold text-sage-700 uppercase tracking-wider">The Magic Inside</span>
                                    </div>
                                    <h2 className="text-2xl md:text-3xl font-serif font-bold text-forest-700 mb-4">
                                        Beauty That <span className="text-terracotta-500">Grows</span> With You
                                    </h2>
                                    <p className="text-gray-600 leading-relaxed mb-6">
                                        Every Likki App creation holds a secret gift. Hidden within our handcrafted petals are
                                        <strong className="text-forest-600"> real, plantable seeds</strong> waiting to bloom.
                                        When you're ready, plant them and watch your everlasting flowers give birth to living blooms.
                                    </p>
                                    <div className="flex flex-wrap gap-4">
                                        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm">
                                            <Heart className="w-4 h-4 text-terracotta-400" />
                                            <span className="text-sm text-gray-700">Sustainable Gift</span>
                                        </div>
                                        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm">
                                            <Leaf className="w-4 h-4 text-sage-500" />
                                            <span className="text-sm text-gray-700">Real Seeds Inside</span>
                                        </div>
                                        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm">
                                            <Sprout className="w-4 h-4 text-forest-500" />
                                            <span className="text-sm text-gray-700">Grows Real Flowers</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="relative">
                                    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-sage-100 shadow-lg">
                                        <div className="text-center space-y-4">
                                            <div className="inline-flex items-center justify-center w-16 h-16 bg-sage-100 rounded-full mb-2">
                                                <Sprout className="w-8 h-8 text-sage-600" />
                                            </div>
                                            <h3 className="font-serif text-xl font-bold text-forest-700">From Paper to Petal</h3>
                                            <div className="space-y-3 text-left">
                                                <div className="flex items-start gap-3">
                                                    <span className="flex-shrink-0 w-6 h-6 bg-terracotta-100 text-terracotta-600 rounded-full flex items-center justify-center text-sm font-bold">1</span>
                                                    <p className="text-sm text-gray-600">Enjoy your everlasting paper blooms for years</p>
                                                </div>
                                                <div className="flex items-start gap-3">
                                                    <span className="flex-shrink-0 w-6 h-6 bg-terracotta-100 text-terracotta-600 rounded-full flex items-center justify-center text-sm font-bold">2</span>
                                                    <p className="text-sm text-gray-600">When ready, plant the embedded seeds in soil</p>
                                                </div>
                                                <div className="flex items-start gap-3">
                                                    <span className="flex-shrink-0 w-6 h-6 bg-terracotta-100 text-terracotta-600 rounded-full flex items-center justify-center text-sm font-bold">3</span>
                                                    <p className="text-sm text-gray-600">Watch real flowers bloom from your gift!</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {/* Decorative elements */}
                                    <div className="absolute -top-4 -right-4 w-20 h-20 bg-sage-200/30 rounded-full blur-2xl"></div>
                                    <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-terracotta-200/30 rounded-full blur-2xl"></div>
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
