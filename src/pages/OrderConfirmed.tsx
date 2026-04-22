import { useLocation, useNavigate, Navigate, Link } from 'react-router-dom';
import { CheckCircle, Package, ShoppingBag, ArrowLeft } from 'lucide-react';

export default function OrderConfirmed() {
    const navigate = useNavigate();
    const location = useLocation();
    const orderId = location.state?.orderId;

    if (!orderId) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="min-h-screen bg-cream-100 flex items-center justify-center px-4">
            <div className="max-w-md w-full">
                <button
                    onClick={() => navigate('/')}
                    className="p-2 hover:bg-sage-50 rounded-lg transition-colors mb-4"
                >
                    <ArrowLeft className="w-5 h-5 text-forest-600" />
                </button>
                <div className="text-center">
                    <div className="w-20 h-20 bg-sage-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-12 h-12 text-sage-600" />
                    </div>
                    <h1 className="text-3xl font-serif font-bold text-forest-800 mb-3">
                        Payment Successful!
                    </h1>
                    <p className="text-forest-600 mb-8">
                        Thank you for your purchase. Your eco-friendly flowers are on their way!
                    </p>

                    <div className="bg-white rounded-2xl p-6 mb-8 border border-sage-100">
                        <p className="text-sm text-forest-600 mb-1">Order ID</p>
                        <p className="font-mono text-forest-800 font-medium text-sm break-all">{orderId}</p>
                    </div>

                    <div className="space-y-3">
                        <Link
                            to="/orders"
                            className="btn-secondary w-full text-lg py-3 flex items-center justify-center gap-2"
                        >
                            <Package className="w-5 h-5" />
                            View My Orders
                        </Link>
                        <Link
                            to="/"
                            className="block w-full bg-white hover:bg-sage-50 text-forest-800 font-medium py-3 px-6 rounded-lg border border-sage-200 transition-colors text-lg flex items-center justify-center gap-2"
                        >
                            <ShoppingBag className="w-5 h-5" />
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
