import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ProductData } from '../services/api';
import { Plus, Edit, Trash2, LogOut, Upload, X, RefreshCw, CheckCircle2, AlertCircle, Package, BarChart3 } from 'lucide-react';

export default function AdminDashboard() {
  const { username, logout } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [hasCustomizations, setHasCustomizations] = useState(true);
  const [productToDelete, setProductToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState<ProductData>({
    name: '',
    description: '',
    basePrice: 0,
    category: 'roses',
    ecoFriendly: true,
    sustainabilityInfo: '',
    inStock: true,
    comboOptions: [],
    quantityOptions: [{ stems: 12, priceModifier: 0 }],
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setError('Could not connect to the server. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      basePrice: product.basePrice,
      category: product.category,
      ecoFriendly: product.ecoFriendly,
      sustainabilityInfo: product.sustainabilityInfo || '',
      inStock: product.inStock,
      comboOptions: product.comboOptions || [],
      quantityOptions: product.quantityOptions || [{ stems: 12, priceModifier: 0 }],
    });
    setHasCustomizations(
      (product.comboOptions && product.comboOptions.length > 0) ||
      (product.quantityOptions && product.quantityOptions.length > 0)
    );
    setSelectedFiles([]);
    setShowForm(true);
    setError(null);
  };

  const handleDeleteClick = (product: any) => {
    setProductToDelete(product);
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;

    setIsDeleting(true);
    try {
      await api.deleteProduct(productToDelete.id);
      setSuccess('Product deleted successfully');
      setProductToDelete(null);
      fetchProducts();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to delete product');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const productData = {
        ...formData,
        comboOptions: hasCustomizations ? formData.comboOptions : [],
        quantityOptions: hasCustomizations ? formData.quantityOptions : [],
      };

      let productId = editingProduct?.id;

      if (editingProduct) {
        await api.updateProduct(editingProduct.id, productData);
      } else {
        const newProduct = await api.createProduct(productData);
        productId = newProduct.id;
      }

      // Fast image upload without fake delays
      if (selectedFiles.length > 0 && productId) {
        const uploadPromises = selectedFiles.map(file => api.uploadProductImage(productId, file));
        await Promise.all(uploadPromises);
      }

      setSuccess(`Product ${editingProduct ? 'updated' : 'created'} successfully!`);
      setShowForm(false);
      setEditingProduct(null);
      resetForm();
      fetchProducts();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error(err);
      setError('Failed to save product. Check console for details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      basePrice: 0,
      category: 'roses',
      ecoFriendly: true,
      sustainabilityInfo: '',
      inStock: true,
      comboOptions: [],
      quantityOptions: [{ stems: 12, priceModifier: 0 }],
    });
    setHasCustomizations(true);
    setSelectedFiles([]);
    setError(null);
  };

  const addComboOption = () => {
    setFormData({
      ...formData,
      comboOptions: [...formData.comboOptions, { name: '', price: 0, category: 'accessory' }],
    });
  };

  const removeComboOption = (index: number) => {
    setFormData({
      ...formData,
      comboOptions: formData.comboOptions.filter((_, i) => i !== index),
    });
  };

  const addQuantityOption = () => {
    setFormData({
      ...formData,
      quantityOptions: [...formData.quantityOptions, { stems: 0, priceModifier: 0 }],
    });
  };

  const removeQuantityOption = (index: number) => {
    setFormData({
      ...formData,
      quantityOptions: formData.quantityOptions.filter((_, i) => i !== index),
    });
  };

  const getImageUrl = (path: string) => {
    if (!path) return '/placeholder-flower.jpg';
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5230/api').replace('/api', '');
    return `${baseUrl}${path}`;
  };

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-sage-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-sage-600 rounded-xl flex items-center justify-center text-white font-serif text-lg md:text-xl font-bold flex-shrink-0">
                f
              </div>
              <div className="min-w-0">
                <h1 className="text-lg md:text-xl font-serif font-bold text-forest-800 truncate">Likki App Admin</h1>
                <p className="text-xs text-forest-500 truncate">Managing for: <span className="font-medium text-forest-700">{username}</span></p>
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-3 flex-wrap">
              <button
                onClick={() => navigate('/admin/orders')}
                className="flex items-center gap-2 px-3 md:px-4 py-2 bg-sage-50 text-sage-700 rounded-xl hover:bg-sage-100 transition-colors font-medium text-xs md:text-sm"
              >
                <Package className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Orders</span>
              </button>
              <button
                onClick={() => navigate('/admin/analytics')}
                className="flex items-center gap-2 px-3 md:px-4 py-2 bg-sage-50 text-sage-700 rounded-xl hover:bg-sage-100 transition-colors font-medium text-xs md:text-sm"
              >
                <BarChart3 className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Analytics</span>
              </button>
              <button
                onClick={() => navigate('/admin/products')}
                className="flex items-center gap-2 px-3 md:px-4 py-2 bg-sage-50 text-sage-700 rounded-xl hover:bg-sage-100 transition-colors font-medium text-xs md:text-sm"
              >
                <Upload className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Images</span>
              </button>
              <button
                onClick={fetchProducts}
                className="p-2 text-forest-600 hover:bg-sage-50 rounded-lg transition-colors flex-shrink-0"
                title="Refresh products"
              >
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 md:px-4 py-2 bg-terracotta-50 text-terracotta-700 rounded-xl hover:bg-terracotta-100 transition-colors font-medium text-xs md:text-sm flex-shrink-0"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden xs:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Alerts */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-2xl flex items-center gap-3 animate-slide-up">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-100 text-green-700 rounded-2xl flex items-center gap-3 animate-slide-up">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{success}</p>
          </div>
        )}

        {/* Dashboard Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-serif font-bold text-forest-800">Product Inventory</h2>
            <p className="text-forest-600 mt-1">Manage your catalog items and customizations.</p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-forest-800 text-white rounded-2xl hover:bg-forest-900 transition-all hover:scale-[1.02] shadow-lg shadow-forest-900/10 font-semibold"
          >
            <Plus className="w-5 h-5" />
            Add New Product
          </button>
        </div>

        {/* Products Grid */}
        {loading && products.length === 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-3xl p-4 shadow-sm border border-sage-100 animate-pulse">
                <div className="w-full h-48 bg-sage-50 rounded-2xl mb-4"></div>
                <div className="h-6 bg-sage-50 rounded w-2/3 mb-2"></div>
                <div className="h-4 bg-sage-50 rounded w-full mb-4"></div>
                <div className="h-10 bg-sage-50 rounded-xl w-full"></div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[3rem] border border-dashed border-sage-200 shadow-inner">
            <div className="w-20 h-20 bg-sage-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-sage-300" />
            </div>
            <h3 className="text-xl font-serif font-bold text-forest-800">No products found</h3>
            <p className="text-forest-600 max-w-sm mx-auto mt-2 mb-6">Your inventory is currently empty. Start by adding your first sustainable paper masterpiece!</p>
            <button
              onClick={() => setShowForm(true)}
              className="text-sage-600 font-semibold hover:text-sage-700 underline underline-offset-4"
            >
              Add a product now
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div key={product.id} className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-sage-100 flex flex-col">
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={getImageUrl(product.images[0])}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur-md text-[10px] font-bold uppercase tracking-widest text-forest-800 rounded-full shadow-sm">
                      {product.category}
                    </span>
                  </div>
                  {!product.inStock && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
                      <span className="px-4 py-2 bg-white text-forest-800 font-bold rounded-full text-sm">OUT OF STOCK</span>
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-serif font-bold text-forest-800 leading-tight">
                      {product.name}
                    </h3>
                    <p className="text-lg font-bold text-sage-600">₹{product.basePrice}</p>
                  </div>

                  <p className="text-sm text-forest-500 mb-6 line-clamp-2">
                    {product.description}
                  </p>

                  <div className="mt-auto flex gap-3">
                    <button
                      onClick={() => handleEdit(product)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-sage-50 text-sage-800 rounded-2xl hover:bg-sage-100 transition-colors font-semibold text-sm"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(product)}
                      className="p-3 bg-terracotta-50 text-terracotta-600 rounded-2xl hover:bg-terracotta-100 transition-colors"
                      title="Delete Product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="absolute inset-0 bg-forest-900/60 backdrop-blur-sm" onClick={() => !isSubmitting && setShowForm(false)} />

          <div className="relative w-full max-w-4xl bg-white rounded-2xl sm:rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[95vh] sm:max-h-[90vh] animate-scale-in">
            {/* Modal Header */}
            <div className="px-4 sm:px-8 py-4 sm:py-6 border-b border-sage-50 flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-forest-800 truncate">
                  {editingProduct ? 'Edit Product' : 'Create New Product'}
                </h2>
                <p className="text-xs sm:text-sm text-forest-500 hidden sm:block">Fill in the details below to update your inventory.</p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                disabled={isSubmitting}
                className="p-2 sm:p-3 hover:bg-sage-50 rounded-xl sm:rounded-2xl transition-colors disabled:opacity-50 flex-shrink-0"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6 text-forest-400" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-8">
              <div className="grid md:grid-cols-2 gap-6 md:gap-8">
                {/* Left Column: Basic Info */}
                <div className="space-y-4 sm:space-y-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-forest-400 mb-2">Product Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 sm:px-5 py-3 bg-sage-50 border-none rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-sage-200 outline-none transition-all placeholder:text-sage-300 text-sm sm:text-base"
                      placeholder="e.g. Midnight Crimson Roses"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-forest-400 mb-2">Category</label>
                    <select
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 sm:px-5 py-3 bg-sage-50 border-none rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-sage-200 outline-none transition-all appearance-none text-sm sm:text-base"
                    >
                      <option value="roses">Roses</option>
                      <option value="peonies">Peonies</option>
                      <option value="daisies">Daisies</option>
                      <option value="wildflowers">Wildflowers</option>
                      <option value="mixed">Mixed</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-forest-400 mb-2">Price (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.basePrice}
                        onChange={e => setFormData({ ...formData, basePrice: parseFloat(e.target.value) })}
                        className="w-full px-4 sm:px-5 py-3 bg-sage-50 border-none rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-sage-200 outline-none text-sm sm:text-base"
                        required
                      />
                    </div>
                    <div className="flex items-end pb-3">
                      <label className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={formData.inStock}
                          onChange={e => setFormData({ ...formData, inStock: e.target.checked })}
                          className="w-5 h-5 rounded-lg border-sage-200 text-forest-600 focus:ring-sage-100"
                        />
                        <span className="text-xs sm:text-sm font-medium text-forest-700 group-hover:text-forest-900 transition-colors">In Stock</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-forest-400 mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 sm:px-5 py-3 bg-sage-50 border-none rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-sage-200 outline-none transition-all h-24 sm:h-32 resize-none text-sm sm:text-base"
                      placeholder="Describe your flower bouquet..."
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-forest-400 mb-2">Sustainability Story</label>
                    <textarea
                      value={formData.sustainabilityInfo}
                      onChange={e => setFormData({ ...formData, sustainabilityInfo: e.target.value })}
                      className="w-full px-4 sm:px-5 py-3 bg-sage-50 border-none rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-sage-200 outline-none transition-all h-20 sm:h-24 resize-none text-sm sm:text-base"
                      placeholder="Eco-friendly details..."
                    />
                    <label className="flex items-center gap-2 mt-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.ecoFriendly}
                        onChange={e => setFormData({ ...formData, ecoFriendly: e.target.checked })}
                        className="w-5 h-5 rounded-lg border-sage-200 text-sage-600 focus:ring-sage-100"
                      />
                      <span className="text-xs sm:text-sm font-medium text-forest-700">Official Eco-Label</span>
                    </label>
                  </div>
                </div>

                {/* Right Column: Media and Options */}
                <div className="space-y-4 sm:space-y-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-forest-400 mb-2">Product Images</label>
                    <div className="border-2 border-dashed border-sage-200 rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-center hover:border-sage-400 transition-colors group cursor-pointer relative">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={e => e.target.files && setSelectedFiles(Array.from(e.target.files))}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <Upload className="w-6 h-6 sm:w-8 sm:h-8 text-sage-300 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                      <p className="text-xs sm:text-sm text-forest-600 font-medium">Click to upload or drag & drop</p>
                      <p className="text-[10px] text-forest-400 mt-1 uppercase tracking-widest">PNG, JPG, WEBP • Max 5MB</p>
                    </div>

                    {selectedFiles.length > 0 && (
                      <div className="mt-3 sm:mt-4 flex flex-wrap gap-2">
                        {selectedFiles.map((file, i) => (
                          <div key={i} className="px-2 sm:px-3 py-1 bg-sage-50 text-sage-700 rounded-full text-xs flex items-center gap-1 sm:gap-2 border border-sage-100">
                            <span className="truncate max-w-[80px] sm:max-w-[100px]">{file.name}</span>
                            <button type="button" onClick={() => setSelectedFiles(prev => prev.filter((_, idx) => idx !== i))}>
                              <X className="w-3 h-3 hover:text-terracotta-500" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-sage-50/50 rounded-2xl sm:rounded-[2rem] p-4 sm:p-6 space-y-4 sm:space-y-6">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasCustomizations}
                        onChange={e => setHasCustomizations(e.target.checked)}
                        className="w-6 h-6 rounded-lg border-sage-200 text-forest-600 focus:ring-sage-100"
                      />
                      <span className="font-serif font-bold text-forest-800">Advanced Customizations</span>
                    </label>

                    {hasCustomizations && (
                      <div className="space-y-6 animate-fade-in">
                        {/* Quantity */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-forest-500">Stem Variants</h4>
                            <button type="button" onClick={addQuantityOption} className="text-xs text-sage-600 font-bold hover:text-sage-700">+ Add</button>
                          </div>
                          {formData.quantityOptions.map((opt, i) => (
                            <div key={i} className="flex gap-2">
                              <input
                                type="number"
                                placeholder="Stems"
                                value={opt.stems}
                                onChange={e => {
                                  const newOpts = [...formData.quantityOptions];
                                  newOpts[i].stems = parseInt(e.target.value) || 0;
                                  setFormData({ ...formData, quantityOptions: newOpts });
                                }}
                                className="flex-1 px-4 py-2 bg-white rounded-xl text-sm border border-sage-100 focus:border-sage-300 outline-none"
                              />
                              <input
                                type="number"
                                placeholder="Add Price (₹)"
                                value={opt.priceModifier}
                                onChange={e => {
                                  const newOpts = [...formData.quantityOptions];
                                  newOpts[i].priceModifier = parseFloat(e.target.value) || 0;
                                  setFormData({ ...formData, quantityOptions: newOpts });
                                }}
                                className="flex-1 px-4 py-2 bg-white rounded-xl text-sm border border-sage-100 focus:border-sage-300 outline-none"
                              />
                              <button type="button" onClick={() => removeQuantityOption(i)} className="p-2 text-terracotta-300 hover:text-terracotta-500">
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Combos */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-forest-500">Gift Add-ons</h4>
                            <button type="button" onClick={addComboOption} className="text-xs text-sage-600 font-bold hover:text-sage-700">+ Add</button>
                          </div>
                          {formData.comboOptions.map((opt, i) => (
                            <div key={i} className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Add-on Name"
                                value={opt.name}
                                onChange={e => {
                                  const newOpts = [...formData.comboOptions];
                                  newOpts[i].name = e.target.value;
                                  setFormData({ ...formData, comboOptions: newOpts });
                                }}
                                className="flex-[2] px-4 py-2 bg-white rounded-xl text-sm border border-sage-100 focus:border-sage-300 outline-none"
                              />
                              <input
                                type="number"
                                placeholder="Price"
                                value={opt.price}
                                onChange={e => {
                                  const newOpts = [...formData.comboOptions];
                                  newOpts[i].price = parseFloat(e.target.value) || 0;
                                  setFormData({ ...formData, comboOptions: newOpts });
                                }}
                                className="flex-1 px-4 py-2 bg-white rounded-xl text-sm border border-sage-100 focus:border-sage-300 outline-none"
                              />
                              <button type="button" onClick={() => removeComboOption(i)} className="p-2 text-terracotta-300 hover:text-terracotta-500">
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Form Footer */}
              <div className="mt-8 sm:mt-12 flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 sm:py-4 bg-sage-600 text-white rounded-xl sm:rounded-[1.5rem] font-bold text-base sm:text-lg hover:bg-sage-700 transition-all shadow-lg shadow-sage-900/10 flex items-center justify-center gap-2 sm:gap-3 disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                      <span className="text-sm sm:text-base">Saving...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span className="text-sm sm:text-base">{editingProduct ? 'Save Changes' : 'Publish Product'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={isSubmitting}
                  className="px-6 sm:px-8 py-3 sm:py-4 bg-white border-2 border-sage-100 text-forest-600 rounded-xl sm:rounded-[1.5rem] font-bold text-base sm:text-lg hover:bg-sage-50 transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-forest-900/60 backdrop-blur-sm" onClick={() => !isDeleting && setProductToDelete(null)} />
          <div className="relative w-full max-w-md bg-white rounded-[2rem] shadow-2xl p-8 animate-scale-in text-center">
            <div className="w-16 h-16 bg-terracotta-50 rounded-full flex items-center justify-center mx-auto mb-4 text-terracotta-600">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-serif font-bold text-forest-800 mb-2">Delete Product?</h3>
            <p className="text-forest-500 mb-8">
              Are you sure you want to delete <span className="font-bold text-forest-700">"{productToDelete.name}"</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="flex-1 py-3 bg-terracotta-600 text-white rounded-xl font-bold hover:bg-terracotta-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  'Yes, Delete'
                )}
              </button>
              <button
                onClick={() => setProductToDelete(null)}
                disabled={isDeleting}
                className="flex-1 py-3 bg-sage-50 text-forest-700 rounded-xl font-bold hover:bg-sage-100 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
