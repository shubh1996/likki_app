import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader, ShoppingBag, ArrowLeft, Star, ExternalLink } from 'lucide-react';
import { usePhoneAuth } from '../context/PhoneAuthContext';

const GOOGLE_REVIEW_URL = 'https://g.page/r/CUwMtFVpQTwfEAI/review';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5230/api';

interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  selectedCombo?: string;
  selectedQuantityStems?: number;
  unitPrice: number;
  subtotal: number;
}

interface PaymentInfo {
  id: number;
  amount: number;
  currency: string;
  status: string;
  method?: string;
  transactionId?: string;
  createdAt: string;
}

interface Order {
  id: number;
  orderNumber: string;
  totalAmount: number;
  status: string;
  deliveryAddress?: string;
  trackingNumber?: string;
  createdAt: string;
  shippedAt?: string;
  deliveredAt?: string;
  items: OrderItem[];
  payment?: PaymentInfo;
}

export default function OrderHistory() {
  const navigate = useNavigate();
  const { isAuthenticated, user, token } = usePhoneAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [isAuthenticated, user, navigate]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/orders`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setOrders(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'shipped':
        return 'bg-blue-100 text-blue-800';
      case 'packed':
        return 'bg-indigo-100 text-indigo-800';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return '✓';
      case 'shipped':
        return '→';
      case 'packed':
        return '📦';
      case 'processing':
        return '⟳';
      case 'pending':
        return '○';
      case 'cancelled':
        return '✕';
      default:
        return '';
    }
  };

  const filteredOrders =
    selectedStatus === 'all'
      ? orders
      : orders.filter((order) => order.status === selectedStatus);

  if (!isAuthenticated || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sage-50 to-mint-50 flex items-center justify-center px-4">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-sage-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sage-50 to-mint-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sage-600 hover:text-sage-700 mb-6 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 bg-mint-100 rounded-full flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-mint-600" />
            </div>
            <h1 className="text-3xl font-serif font-bold text-forest-800">Order History</h1>
          </div>
          <p className="text-gray-600">Track and manage your orders</p>
        </div>

        {/* Status Filter */}
        <div className="mb-6 flex gap-2 flex-wrap">
          <button
            onClick={() => setSelectedStatus('all')}
            className={`px-4 py-2 rounded-full font-medium transition ${
              selectedStatus === 'all'
                ? 'bg-sage-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            All Orders ({orders.length})
          </button>
          {['pending', 'processing', 'packed', 'shipped', 'delivered', 'cancelled'].map(
            (status) => {
              const count = orders.filter((o) => o.status === status).length;
              return count > 0 ? (
                <button
                  key={status}
                  onClick={() => setSelectedStatus(status)}
                  className={`px-4 py-2 rounded-full font-medium transition capitalize ${
                    selectedStatus === status
                      ? 'bg-sage-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {status} ({count})
                </button>
              ) : null;
            }
          )}
        </div>

        {/* Orders List */}
        {filteredOrders.length > 0 ? (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-forest-800">
                      {order.orderNumber}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div
                    className={`px-4 py-2 rounded-full font-semibold flex items-center gap-2 ${getStatusColor(
                      order.status
                    )}`}
                  >
                    <span>{getStatusIcon(order.status)}</span>
                    <span className="capitalize">{order.status}</span>
                  </div>
                </div>

                {/* Order Items */}
                <div className="border-t border-gray-200 pt-4 mb-4">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center py-2"
                    >
                      <div>
                        <p className="font-medium text-gray-800">
                          {item.productName}
                        </p>
                        <p className="text-sm text-gray-600">
                          Qty: {item.quantity}
                          {item.selectedQuantityStems && ` · ${item.selectedQuantityStems} units`}
                          {item.selectedCombo && ` · ${item.selectedCombo}`}
                        </p>
                      </div>
                      <p className="font-semibold text-forest-800">
                        ₹{item.subtotal.toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Delivery Info */}
                {order.deliveryAddress && (
                  <div className="text-sm text-gray-600 mb-3">
                    <span className="font-medium">Delivery:</span> {order.deliveryAddress}
                  </div>
                )}

                {order.trackingNumber && (
                  <div className="text-sm text-blue-600 mb-3">
                    <span className="font-medium">Tracking:</span> {order.trackingNumber}
                  </div>
                )}

                {/* Payment Info */}
                {order.payment && (
                  <div className="text-sm text-gray-500 mb-3">
                    Payment: {order.payment.status === 'success' ? '✓ Paid' : order.payment.status}
                    {order.payment.method && ` via ${order.payment.method}`}
                  </div>
                )}

                {/* Total */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                  <p className="font-semibold text-gray-800">Total</p>
                  <p className="text-xl font-bold text-forest-800">
                    ₹{order.totalAmount.toFixed(2)}
                  </p>
                </div>

                {/* Review Prompt for Delivered Orders */}
                {order.status === 'delivered' && (
                  <div className="mt-4 pt-4 border-t border-gray-200 bg-gradient-to-r from-yellow-50 to-orange-50 -mx-6 -mb-6 px-6 py-5 rounded-b-lg">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-forest-800 mb-1">Loved your flowers?</p>
                        <p className="text-sm text-forest-600 mb-3">
                          Your review helps other flower lovers discover Likki App and helps us bloom better!
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={GOOGLE_REVIEW_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-sage-200 rounded-lg text-sm font-medium text-forest-700 hover:bg-sage-50 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Review on Google
                          </a>
                          <a
                            href="/feedback"
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-sage-600 rounded-lg text-sm font-medium text-white hover:bg-sage-700 transition-colors"
                          >
                            <Star className="w-3.5 h-3.5" />
                            Share Feedback
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 font-medium mb-2">No orders yet</p>
            <p className="text-gray-500 mb-6">
              {selectedStatus === 'all'
                ? 'Start shopping to create your first order!'
                : `No ${selectedStatus} orders found.`}
            </p>
            <button
              onClick={() => navigate('/')}
              className="bg-sage-600 hover:bg-sage-700 text-white font-medium py-3 px-6 rounded-lg transition inline-block"
            >
              Continue Shopping
            </button>
          </div>
        )}

        {/* User Info */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Account Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Phone</p>
              <p className="font-mono font-semibold text-gray-800">{user?.phone}</p>
            </div>
            <div>
              <p className="text-gray-600">Name</p>
              <p className="font-semibold text-gray-800">{user?.fullName}</p>
            </div>
            <div>
              <p className="text-gray-600">Email</p>
              <p className="font-semibold text-gray-800">{user?.email}</p>
            </div>
            <div>
              <p className="text-gray-600">City</p>
              <p className="font-semibold text-gray-800">{user?.city}</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/profile')}
            className="mt-4 text-sage-600 hover:text-sage-700 font-medium transition"
          >
            Edit Profile →
          </button>
        </div>
      </div>
    </div>
  );
}
