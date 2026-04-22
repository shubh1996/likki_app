export type ComboOption = {
    id: string;
    name: string;
    price: number;
    image?: string;
    category: 'accessory' | 'quantity';
}

export type QuantityOption = {
    stems: number;
    priceModifier: number;
}

export type Product = {
    id: string | number;
    name: string;
    description: string;
    basePrice: number;
    images: string[];
    category: 'category-a' | 'category-b' | 'category-c' | 'mixed';
    ecoFriendly: boolean;
    sustainabilityInfo?: string;
    comboOptions: ComboOption[];
    quantityOptions: QuantityOption[];
    inStock: boolean;
}

export type CartItem = {
    product: Product;
    quantity: number;
    selectedCombos: ComboOption[];
    selectedQuantity: QuantityOption | null;
    totalPrice: number;
}

export type CartState = {
    items: CartItem[];
    addItem: (item: Omit<CartItem, 'totalPrice'>) => void;
    removeItem: (productId: string | number) => void;
    updateQuantity: (productId: string | number, quantity: number) => void;
    clearCart: () => void;
    getTotal: () => number;
    getItemCount: () => number;
}
