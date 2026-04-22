import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  MapPin,
  Calendar,
  RefreshCw,
  Filter,
  Search,
  ArrowLeft,
  User,
  Phone,
  Mail,
  Gift
} from 'lucide-react';
import { api } from '../services/api';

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

interface Payment {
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
  notes?: string;
  deliveryAddress?: string;
  trackingNumber?: string;
  createdAt: string;
  shippedAt?: string;
  deliveredAt?: string;
  items: OrderItem[];
  payment?: Payment;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
}

const statusConfig: Record<string, { color: string; bgColor: string; icon: typeof Package }> = {
  pending: { color: 'text-yellow-700', bgColor: 'bg-yellow-50 border-yellow-200', icon: Clock },
  processing: { color: 'text-blue-700', bgColor: 'bg-blue-50 border-blue-200', icon: Package },
  packed: { color: 'text-indigo-700', bgColor: 'bg-indigo-50 border-indigo-200', icon: Package },
  shipped: { color: 'text-purple-700', bgColor: 'bg-purple-50 border-purple-200', icon: Truck },
  delivered: { color: 'text-green-700', bgColor: 'bg-green-50 border-green-200', icon: CheckCircle },
  cancelled: { color: 'text-red-700', bgColor: 'bg-red-50 border-red-200', icon: XCircle },
};

export default function AdminOrdersDashboard() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pageSize: 20, totalCount: 0, totalPages: 0 });
  const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, pagination.page]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.getAdminOrders({
        status: statusFilter || undefined,
        page: pagination.page,
        pageSize: pagination.pageSize,
      });
      setOrders(response.data || []);
      setPagination(prev => ({ ...prev, ...response.pagination }));
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      setUpdatingStatus(orderId);
      await api.updateOrderStatus(orderId, { status: newStatus });
      setOrders(orders.map(o =>
        o.id === orderId ? { ...o, status: newStatus } : o
      ));
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const filteredOrders = orders.filter(order => {
    const q = searchQuery.toLowerCase();
    return (
      order.orderNumber.toLowerCase().includes(q) ||
      order.deliveryAddress?.toLowerCase().includes(q) ||
      order.customerName?.toLowerCase().includes(q) ||
      order.customerPhone?.toLowerCase().includes(q) ||
      order.customerEmail?.toLowerCase().includes(q)
    );
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const StatusIcon = ({ status }: { status: string }) => {
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    return <Icon className={`w-5 h-5 ${config.color}`} />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-sage-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-sage-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/admin/dashboard')}
                className="p-2 hover:bg-sage-50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-forest-600" />
              </button>
              <div>
                <h1 className="text-xl md:text-2xl font-serif font-bold text-forest-800">Order Management</h1>
                <p className="text-sm text-forest-500">{pagination.totalCount} total orders</p>
              </div>
            </div>
            <button
              onClick={fetchOrders}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-sage-50 text-sage-700 rounded-xl hover:bg-sage-100 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-sage-400" />
              <input
                type="text"
                placeholder="Search by order number, customer, or address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-sage-50 border-none rounded-xl focus:ring-2 focus:ring-sage-200 outline-none"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-sage-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2.5 bg-sage-50 border-none rounded-xl focus:ring-2 focus:ring-sage-200 outline-none min-w-[150px]"
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="packed">Packed</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 animate-spin text-sage-500" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-12 text-center">
            <Package className="w-16 h-16 text-sage-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-forest-700 mb-2">No Orders Found</h3>
            <p className="text-forest-500">No orders match your current filters.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map(order => {
              const isExpanded = expandedOrder === order.id;
              const config = statusConfig[order.status] || statusConfig.pending;

              return (
                <div
                  key={order.id}
                  className={`bg-white rounded-2xl shadow-sm border-2 overflow-hidden transition-all ${config.bgColor}`}
                >
                  {/* Order Header */}
                  <div
                    className="p-4 sm:p-5 cursor-pointer"
                    onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      {/* Order Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <StatusIcon status={order.status} />
                          <span className="font-bold text-forest-800">{order.orderNumber}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${config.color} bg-white/50`}>
                            {order.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-forest-600">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(order.createdAt)}
                          </span>
                          <span>
                            {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                            {order.items.some(i => i.selectedQuantityStems) && (
                              <> · {order.items.map(i => i.selectedQuantityStems).filter(Boolean).join(', ')} stems</>
                            )}
                          </span>
                          {order.customerName && (
                            <span className="flex items-center gap-1">
                              <User className="w-4 h-4" />
                              {order.customerName}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Amount & Expand */}
                      <div className="flex items-center gap-4">
                        <span className="text-xl font-bold text-forest-800">
                          ₹{order.totalAmount.toFixed(2)}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-forest-500" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-forest-500" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="border-t border-sage-200 p-4 sm:p-5 bg-white/80">
                      {/* Customer Info */}
                      {(order.customerName || order.customerPhone || order.customerEmail) && (
                        <div className="mb-6">
                          <h4 className="font-semibold text-forest-800 mb-3 flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Customer Details
                          </h4>
                          <div className="bg-sage-50 rounded-xl p-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                            {order.customerName && (
                              <span className="flex items-center gap-2 text-forest-700">
                                <User className="w-4 h-4 text-sage-500" />
                                {order.customerName}
                              </span>
                            )}
                            {order.customerPhone && (
                              <span className="flex items-center gap-2 text-forest-700">
                                <Phone className="w-4 h-4 text-sage-500" />
                                {order.customerPhone}
                              </span>
                            )}
                            {order.customerEmail && (
                              <span className="flex items-center gap-2 text-forest-700">
                                <Mail className="w-4 h-4 text-sage-500" />
                                {order.customerEmail}
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Delivery Info */}
                        <div>
                          <h4 className="font-semibold text-forest-800 mb-3 flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            Delivery Details
                          </h4>
                          <div className="bg-sage-50 rounded-xl p-4 text-sm">
                            <p className="text-forest-700 whitespace-pre-line">
                              {order.deliveryAddress || 'No address provided'}
                            </p>
                            {order.trackingNumber && (
                              <p className="mt-2 text-sage-600">
                                <span className="font-medium">Tracking:</span> {order.trackingNumber}
                              </p>
                            )}
                            {order.shippedAt && (
                              <p className="text-sage-600">
                                <span className="font-medium">Shipped:</span> {formatDate(order.shippedAt)}
                              </p>
                            )}
                            {order.deliveredAt && (
                              <p className="text-sage-600">
                                <span className="font-medium">Delivered:</span> {formatDate(order.deliveredAt)}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Order Items */}
                        <div>
                          <h4 className="font-semibold text-forest-800 mb-3 flex items-center gap-2">
                            <Package className="w-4 h-4" />
                            Order Items
                          </h4>
                          <div className="bg-sage-50 rounded-xl p-4 space-y-2">
                            {order.items.map(item => (
                              <div key={item.id} className="flex justify-between text-sm">
                                <div>
                                  <span className="text-forest-700">{item.productName}</span>
                                  <span className="text-sage-500 ml-2">×{item.quantity}</span>
                                  {item.selectedQuantityStems && (
                                    <span className="text-xs text-forest-600 font-medium ml-1">({item.selectedQuantityStems} stems)</span>
                                  )}
                                  {item.selectedCombo && (
                                    <span className="text-xs text-sage-500 block">+ {item.selectedCombo}</span>
                                  )}
                                </div>
                                <span className="text-forest-800 font-medium">₹{item.subtotal}</span>
                              </div>
                            ))}
                            <div className="border-t border-sage-200 pt-2 flex justify-between font-bold text-forest-800">
                              <span>Total</span>
                              <span>₹{order.totalAmount}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Gift Note / Order Notes */}
                      {order.notes && (
                        <div className="mt-6">
                          <h4 className="font-semibold text-forest-800 mb-3 flex items-center gap-2">
                            <Gift className="w-4 h-4 text-rose-500" />
                            Order Notes
                          </h4>
                          <div className="bg-rose-50 rounded-xl p-4 border border-rose-200">
                            <p className="text-forest-700 text-sm whitespace-pre-line">{order.notes}</p>
                          </div>
                        </div>
                      )}

                      {/* Status Actions */}
                      <div className="mt-6 pt-4 border-t border-sage-200">
                        <h4 className="font-semibold text-forest-800 mb-3">Update Status</h4>
                        <div className="flex flex-wrap gap-2">
                          {['pending', 'processing', 'packed', 'shipped', 'delivered', 'cancelled'].map(status => (
                            <button
                              key={status}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusUpdate(order.id, status);
                              }}
                              disabled={order.status === status || updatingStatus === order.id}
                              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50 ${
                                order.status === status
                                  ? 'bg-forest-600 text-white'
                                  : 'bg-white border border-sage-200 text-forest-600 hover:bg-sage-50'
                              }`}
                            >
                              {updatingStatus === order.id ? (
                                <RefreshCw className="w-4 h-4 animate-spin" />
                              ) : (
                                status.charAt(0).toUpperCase() + status.slice(1)
                              )}
                            </button>
                          ))}
                        </div>

                        {/* ShipRocket Placeholder */}
                        <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-200">
                          <div className="flex items-center gap-3">
                            <Truck className="w-5 h-5 text-blue-600" />
                            <div>
                              <p className="font-medium text-blue-800">ShipRocket Integration</p>
                              <p className="text-sm text-blue-600">Coming in Phase 6 - Assign to ShipRocket for shipping</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-6 flex justify-center gap-2">
            <button
              onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
              disabled={pagination.page === 1}
              className="px-4 py-2 bg-white border border-sage-200 rounded-lg disabled:opacity-50"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-forest-600">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
              disabled={pagination.page === pagination.totalPages}
              className="px-4 py-2 bg-white border border-sage-200 rounded-lg disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
