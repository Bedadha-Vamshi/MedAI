import React, { useEffect, useState } from 'react';
import { Package, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getUserOrders } from '../services/orderService';
import EmptyCartState from '../components/EmptyCartState';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserOrders()
      .then(res => setOrders(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-20"><LoadingSpinner text="Loading orders..." /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-600">
          <Package className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Order History</h1>
          <p className="text-slate-500">Track and manage your recent purchases.</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <EmptyCartState 
          title="No orders yet" 
          description="You haven't placed any orders. Start browsing our catalog!"
        />
      ) : (
        <div className="space-y-6">
          {orders.map(order => (
            <div key={order.id} className="premium-card rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 hover:shadow-xl transition-all duration-300">
              <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-6 w-full items-center">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Order #</p>
                  <p className="font-extrabold text-slate-900 text-lg">{order.orderNumber}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Date</p>
                  <p className="font-semibold text-slate-700">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total</p>
                  <p className="font-extrabold text-brand-600 text-xl">₹{(parseFloat(order.finalAmount) * 83).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Status</p>
                  <StatusBadge status={order.orderStatus} />
                </div>
              </div>
              
              <Link 
                to={`/orders/${order.id}`}
                className="w-full md:w-auto px-6 py-3 bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold rounded-xl flex items-center justify-center gap-2 transition-all border border-brand-200"
              >
                View Details <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
