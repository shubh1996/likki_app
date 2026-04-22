import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  RefreshCw,
  ArrowLeft,
  BarChart3,
  PieChart
} from 'lucide-react';
import { api } from '../services/api';

interface DashboardAnalytics {
  totalRevenue: number;
  thisMonthRevenue: number;
  lastMonthRevenue: number;
  revenueGrowthPercent: number;
  averageOrderValue: number;
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  thisWeekOrders: number;
  totalCustomers: number;
  newCustomersThisMonth: number;
  totalProducts: number;
  inStockProducts: number;
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    customerName: string;
    totalAmount: number;
    status: string;
    itemCount: number;
    createdAt: string;
  }>;
  topProducts: Array<{
    productId: number;
    productName: string;
    orderCount: number;
    totalQuantity: number;
    totalRevenue: number;
  }>;
}

interface DailyRevenue {
  date: string;
  revenue: number;
  orderCount: number;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500',
  processing: 'bg-blue-500',
  shipped: 'bg-purple-500',
  delivered: 'bg-green-500',
  cancelled: 'bg-red-500',
};

export default function AdminAnalyticsDashboard() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [dailyRevenue, setDailyRevenue] = useState<DailyRevenue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [analyticsData, revenueData] = await Promise.all([
        api.getDashboardAnalytics(),
        api.getDailyRevenue(14),
      ]);
      setAnalytics(analyticsData);
      setDailyRevenue(revenueData);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
  };

  const maxRevenue = Math.max(...dailyRevenue.map(d => d.revenue), 1);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-sage-50 flex items-center justify-center">
        <RefreshCw className="w-10 h-10 animate-spin text-sage-500" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-sage-50 flex items-center justify-center">
        <p className="text-forest-600">Failed to load analytics</p>
      </div>
    );
  }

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
                <h1 className="text-xl md:text-2xl font-serif font-bold text-forest-800">Analytics Dashboard</h1>
                <p className="text-sm text-forest-500">Business insights and performance metrics</p>
              </div>
            </div>
            <button
              onClick={fetchData}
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
        {/* Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Total Revenue */}
          <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              {analytics.revenueGrowthPercent !== 0 && (
                <div className={`flex items-center gap-1 text-sm ${
                  analytics.revenueGrowthPercent > 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {analytics.revenueGrowthPercent > 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  {Math.abs(analytics.revenueGrowthPercent)}%
                </div>
              )}
            </div>
            <p className="text-2xl font-bold text-forest-800">{formatCurrency(analytics.totalRevenue)}</p>
            <p className="text-sm text-forest-500">Total Revenue</p>
          </div>

          {/* This Month Revenue */}
          <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-forest-800">{formatCurrency(analytics.thisMonthRevenue)}</p>
            <p className="text-sm text-forest-500">This Month</p>
          </div>

          {/* Total Orders */}
          <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-sm text-sage-500">+{analytics.thisWeekOrders} this week</span>
            </div>
            <p className="text-2xl font-bold text-forest-800">{analytics.totalOrders}</p>
            <p className="text-sm text-forest-500">Total Orders</p>
          </div>

          {/* Total Customers */}
          <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-orange-600" />
              </div>
              <span className="text-sm text-sage-500">+{analytics.newCustomersThisMonth} new</span>
            </div>
            <p className="text-2xl font-bold text-forest-800">{analytics.totalCustomers}</p>
            <p className="text-sm text-forest-500">Total Customers</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-6">
          {/* Revenue Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-sage-100 p-5">
            <h3 className="font-semibold text-forest-800 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Revenue (Last 14 Days)
            </h3>
            <div className="h-64 flex items-end gap-1">
              {dailyRevenue.map((day, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full bg-sage-500 rounded-t transition-all hover:bg-sage-600"
                    style={{ height: `${(day.revenue / maxRevenue) * 100}%`, minHeight: day.revenue > 0 ? '4px' : '0' }}
                    title={`${formatCurrency(day.revenue)} - ${day.orderCount} orders`}
                  />
                  <span className="text-[10px] text-forest-400 rotate-45 origin-left">
                    {formatDate(day.date)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Order Status Breakdown */}
          <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-5">
            <h3 className="font-semibold text-forest-800 mb-4 flex items-center gap-2">
              <PieChart className="w-5 h-5" />
              Order Status
            </h3>
            <div className="space-y-3">
              {[
                { status: 'pending', count: analytics.pendingOrders, icon: Clock, color: 'yellow' },
                { status: 'processing', count: analytics.processingOrders, icon: Package, color: 'blue' },
                { status: 'shipped', count: analytics.shippedOrders, icon: Truck, color: 'purple' },
                { status: 'delivered', count: analytics.deliveredOrders, icon: CheckCircle, color: 'green' },
                { status: 'cancelled', count: analytics.cancelledOrders, icon: XCircle, color: 'red' },
              ].map(({ status, count, icon: Icon, color }) => (
                <div key={status} className="flex items-center gap-3">
                  <div className={`w-8 h-8 bg-${color}-100 rounded-lg flex items-center justify-center`}>
                    <Icon className={`w-4 h-4 text-${color}-600`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm">
                      <span className="capitalize text-forest-700">{status}</span>
                      <span className="font-semibold text-forest-800">{count}</span>
                    </div>
                    <div className="h-1.5 bg-sage-100 rounded-full mt-1">
                      <div
                        className={`h-full ${statusColors[status]} rounded-full`}
                        style={{ width: `${(count / analytics.totalOrders) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-forest-800 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Recent Orders
              </h3>
              <button
                onClick={() => navigate('/admin/orders')}
                className="text-sm text-sage-600 hover:text-sage-700"
              >
                View all
              </button>
            </div>
            <div className="space-y-3">
              {analytics.recentOrders.length === 0 ? (
                <p className="text-center text-forest-500 py-4">No recent orders</p>
              ) : (
                analytics.recentOrders.map(order => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 bg-sage-50 rounded-xl"
                  >
                    <div>
                      <p className="font-medium text-forest-800">{order.orderNumber}</p>
                      <p className="text-sm text-forest-500">{order.customerName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-forest-800">{formatCurrency(order.totalAmount)}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-5">
            <h3 className="font-semibold text-forest-800 mb-4 flex items-center gap-2">
              <Package className="w-5 h-5" />
              Top Products
            </h3>
            <div className="space-y-3">
              {analytics.topProducts.length === 0 ? (
                <p className="text-center text-forest-500 py-4">No product data yet</p>
              ) : (
                analytics.topProducts.map((product, index) => (
                  <div
                    key={product.productId}
                    className="flex items-center gap-4 p-3 bg-sage-50 rounded-xl"
                  >
                    <div className="w-8 h-8 bg-sage-200 rounded-lg flex items-center justify-center font-bold text-sage-700">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-forest-800">{product.productName}</p>
                      <p className="text-sm text-forest-500">{product.orderCount} orders · {product.totalQuantity} sold</p>
                    </div>
                    <p className="font-semibold text-forest-800">{formatCurrency(product.totalRevenue)}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-sage-100 p-4 text-center">
            <p className="text-2xl font-bold text-forest-800">{formatCurrency(analytics.averageOrderValue)}</p>
            <p className="text-sm text-forest-500">Avg Order Value</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-sage-100 p-4 text-center">
            <p className="text-2xl font-bold text-forest-800">{analytics.totalProducts}</p>
            <p className="text-sm text-forest-500">Total Products</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-sage-100 p-4 text-center">
            <p className="text-2xl font-bold text-forest-800">{analytics.inStockProducts}</p>
            <p className="text-sm text-forest-500">In Stock</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-sage-100 p-4 text-center">
            <p className="text-2xl font-bold text-forest-800">{formatCurrency(analytics.lastMonthRevenue)}</p>
            <p className="text-sm text-forest-500">Last Month</p>
          </div>
        </div>
      </main>
    </div>
  );
}
