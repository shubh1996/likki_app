import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Trash2, Plus, ArrowLeft } from 'lucide-react';
import { api } from '../services/api';

interface Product {
  id: number;
  name: string;
  description: string;
  basePrice: number;
  category: string;
  ecoFriendly: boolean;
  images: string[];
  inStock: boolean;
}

export default function AdminProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    basePrice: '',
    category: 'flowers',
    ecoFriendly: true,
    inStock: true
  });
  const [showNewProductForm, setShowNewProductForm] = useState(false);

  // Fetch products
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.getProducts();
      setProducts(response);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to fetch products' });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, productId: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const imageResponse = await api.uploadProductImage(productId, file);

      setMessage({ type: 'success', text: 'Image uploaded successfully!' });
      
      // Update the product in the list
      setProducts(products.map(p => 
        p.id === productId 
          ? { ...p, images: [...p.images, imageResponse.imageUrl] }
          : p
      ));

      if (selectedProduct?.id === productId) {
        setSelectedProduct({
          ...selectedProduct,
          images: [...selectedProduct.images, imageResponse.imageUrl]
        });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to upload image' });
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (productId: number, imageIndex: number) => {
    try {
      await api.deleteProductImage(productId, imageIndex);
      setMessage({ type: 'success', text: 'Image deleted successfully!' });

      setProducts(products.map(p =>
        p.id === productId
          ? { ...p, images: p.images.filter((_, i) => i !== imageIndex) }
          : p
      ));

      if (selectedProduct?.id === productId) {
        setSelectedProduct({
          ...selectedProduct,
          images: selectedProduct.images.filter((_, i) => i !== imageIndex)
        });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to delete image' });
      console.error(err);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createProduct({
        ...newProduct,
        basePrice: parseFloat(newProduct.basePrice),
        comboOptions: [],
        quantityOptions: []
      });

      setMessage({ type: 'success', text: 'Product created successfully!' });
      setNewProduct({
        name: '',
        description: '',
        basePrice: '',
        category: 'flowers',
        ecoFriendly: true,
        inStock: true
      });
      setShowNewProductForm(false);
      fetchProducts();
    } catch (err: any) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to create product' });
      console.error(err);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading products...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-sage-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 md:mb-8">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="p-2 hover:bg-sage-50 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-forest-600" />
            </button>
            <h1 className="text-2xl md:text-4xl font-serif font-bold text-forest-800">Product Management</h1>
          </div>
          <button
            onClick={() => setShowNewProductForm(!showNewProductForm)}
            className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            <Plus className="w-5 h-5" />
            New Product
          </button>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-100 text-green-800 border border-green-300'
              : 'bg-red-100 text-red-800 border border-red-300'
          }`}>
            {message.text}
            <button
              onClick={() => setMessage(null)}
              className="ml-2 text-sm underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* New Product Form */}
        {showNewProductForm && (
          <div className="bg-white rounded-lg shadow-lg p-4 md:p-6 mb-6 md:mb-8 border border-sage-200 overflow-x-hidden">
            <h2 className="text-xl md:text-2xl font-serif font-bold text-forest-800 mb-4 md:mb-6">Create New Product</h2>
            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Product Name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="input w-full"
                  required
                />
                <input
                  type="number"
                  placeholder="Base Price"
                  value={newProduct.basePrice}
                  onChange={(e) => setNewProduct({ ...newProduct, basePrice: e.target.value })}
                  className="input w-full"
                  required
                  step="0.01"
                />
              </div>
              <textarea
                placeholder="Description"
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                className="input w-full"
                required
                rows={3}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <select
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="input w-full"
                >
                  <option value="flowers">Flowers</option>
                  <option value="roses">Roses</option>
                  <option value="peonies">Peonies</option>
                  <option value="daisies">Daisies</option>
                  <option value="wildflowers">Wildflowers</option>
                </select>
                <label className="flex items-center gap-2 py-2">
                  <input
                    type="checkbox"
                    checked={newProduct.ecoFriendly}
                    onChange={(e) => setNewProduct({ ...newProduct, ecoFriendly: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Eco-Friendly</span>
                </label>
                <label className="flex items-center gap-2 py-2">
                  <input
                    type="checkbox"
                    checked={newProduct.inStock}
                    onChange={(e) => setNewProduct({ ...newProduct, inStock: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">In Stock</span>
                </label>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button type="submit" className="btn-primary flex-1 py-3">
                  Create Product
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewProductForm(false)}
                  className="btn-secondary flex-1 py-3"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Product List */}
          <div className="lg:col-span-1 space-y-3">
            <h2 className="text-xl font-serif font-bold text-forest-800 mb-4">Products ({products.length})</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {products.map(product => (
                <button
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                    selectedProduct?.id === product.id
                      ? 'border-sage-600 bg-sage-50'
                      : 'border-sage-200 hover:border-sage-400 bg-white'
                  }`}
                >
                  <div className="font-semibold text-forest-800">{product.name}</div>
                  <div className="text-sm text-forest-600">₹{product.basePrice}</div>
                  <div className="text-xs text-sage-600">
                    {product.images.length} image{product.images.length !== 1 ? 's' : ''}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Product Details */}
          {selectedProduct && (
            <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-4 md:p-6 border border-sage-200 overflow-x-hidden">
              <h2 className="text-xl md:text-2xl font-serif font-bold text-forest-800 mb-4">{selectedProduct.name}</h2>

              {/* Product Info */}
              <div className="space-y-3 mb-6 pb-6 border-b border-sage-200">
                <div>
                  <label className="text-sm font-semibold text-forest-600">Description</label>
                  <p className="text-forest-700">{selectedProduct.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-forest-600">Price</label>
                    <p className="text-forest-700">₹{selectedProduct.basePrice}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-forest-600">Category</label>
                    <p className="text-forest-700 capitalize">{selectedProduct.category}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-forest-600">Eco-Friendly</label>
                    <p className="text-forest-700">{selectedProduct.ecoFriendly ? 'Yes' : 'No'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-forest-600">In Stock</label>
                    <p className="text-forest-700">{selectedProduct.inStock ? 'Yes' : 'No'}</p>
                  </div>
                </div>
              </div>

              {/* Images Section */}
              <div>
                <h3 className="text-lg font-semibold text-forest-800 mb-4 flex items-center gap-2">
                  <img src="https://img.icons8.com/color/24/000000/image.png" alt="images" className="w-6 h-6" />
                  Product Images ({selectedProduct.images.length})
                </h3>

                {/* Upload Area */}
                <label className="block mb-6 p-6 border-2 border-dashed border-sage-300 rounded-lg hover:border-sage-500 hover:bg-sage-50 transition-all cursor-pointer">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Upload className="w-8 h-8 text-sage-600" />
                    <span className="font-semibold text-forest-700">
                      {uploading ? 'Uploading...' : 'Click to upload image'}
                    </span>
                    <span className="text-sm text-sage-600">JPG, PNG, GIF, WebP (Max 5MB)</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, selectedProduct.id)}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>

                {/* Images List */}
                {selectedProduct.images.length > 0 ? (
                  <div className="space-y-3">
                    {selectedProduct.images.map((image, index) => (
                      <div key={index} className="flex items-center gap-4 p-3 bg-sage-50 rounded-lg border border-sage-200">
                        <img
                          src={image?.startsWith('http') ? image : `${import.meta.env.VITE_API_URL?.replace('/api', '')}${image}`}
                          alt={`${selectedProduct.name} ${index + 1}`}
                          className="w-16 h-16 object-cover rounded-lg border border-sage-300 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-forest-800">Image #{index + 1}</p>
                          <p className="text-xs text-sage-600 truncate">{image}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteImage(selectedProduct.id, index)}
                          className="flex-shrink-0 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg flex items-center gap-1.5 text-sm transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center p-8 bg-sage-50 rounded-lg border border-sage-200">
                    <p className="text-sage-600">No images uploaded yet</p>
                    <p className="text-sm text-sage-500 mt-1">Upload images using the button above</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* No Product Selected */}
        {!selectedProduct && products.length > 0 && (
          <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-12 text-center border border-sage-200">
            <p className="text-sage-600 text-lg">Select a product to manage images</p>
          </div>
        )}
      </div>
    </div>
  );
}
