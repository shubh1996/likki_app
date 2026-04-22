import type { Product } from '../types/product';

export const products: Product[] = [
    {
        id: '1',
        name: 'Product A - Standard',
        description: 'A quality product from our standard collection. Carefully crafted for everyday use.',
        basePrice: 999,
        images: [],
        category: 'category-a',
        ecoFriendly: true,
        sustainabilityInfo: 'Sustainably sourced materials',
        comboOptions: [
            { id: 'acc-1', name: 'Gift Wrap', price: 99, category: 'accessory' },
            { id: 'acc-2', name: 'Premium Box', price: 199, category: 'accessory' },
        ],
        quantityOptions: [
            { stems: 1, priceModifier: 0 },
            { stems: 3, priceModifier: 200 },
            { stems: 6, priceModifier: 450 },
        ],
        inStock: true,
    },
    {
        id: '2',
        name: 'Product B - Deluxe',
        description: 'Our premium deluxe option, perfect for gifting or special occasions.',
        basePrice: 1499,
        images: [],
        category: 'category-b',
        ecoFriendly: true,
        sustainabilityInfo: 'Eco-friendly packaging',
        comboOptions: [
            { id: 'acc-3', name: 'Gift Wrap', price: 99, category: 'accessory' },
            { id: 'acc-4', name: 'Greeting Card', price: 49, category: 'accessory' },
        ],
        quantityOptions: [
            { stems: 1, priceModifier: 0 },
            { stems: 2, priceModifier: 300 },
            { stems: 5, priceModifier: 750 },
        ],
        inStock: true,
    },
    {
        id: '3',
        name: 'Product C - Mini',
        description: 'Compact and affordable. Great for everyday gifting.',
        basePrice: 599,
        images: [],
        category: 'category-a',
        ecoFriendly: false,
        comboOptions: [
            { id: 'acc-5', name: 'Gift Wrap', price: 99, category: 'accessory' },
        ],
        quantityOptions: [
            { stems: 1, priceModifier: 0 },
            { stems: 3, priceModifier: 150 },
        ],
        inStock: true,
    },
    {
        id: '4',
        name: 'Product D - Mixed Set',
        description: 'A curated mixed set featuring our best items in one package.',
        basePrice: 1999,
        images: [],
        category: 'mixed',
        ecoFriendly: true,
        sustainabilityInfo: 'Recyclable packaging',
        comboOptions: [
            { id: 'acc-6', name: 'Gift Wrap', price: 99, category: 'accessory' },
            { id: 'acc-7', name: 'Premium Box', price: 199, category: 'accessory' },
        ],
        quantityOptions: [
            { stems: 1, priceModifier: 0 },
            { stems: 2, priceModifier: 500 },
        ],
        inStock: true,
    },
];
