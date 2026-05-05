import React, { useState, useEffect } from 'react';
import { farmerAPI } from '../services/api';
import { ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data } = await farmerAPI.getOrders();
      setOrders(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter(o => filter === 'All' || o.status.toLowerCase() === filter.toLowerCase());

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 font-poppins flex items-center gap-3">
          My Orders <ShoppingCart className="text-green-600" />
        </h1>
        
        <select 
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-gray-50 border border-gray-200 text-gray-700 rounded-lg focus:ring-green-500 focus:border-green-500 block p-2.5 outline-none font-inter"
        >
          <option value="All">All Orders</option>
          <option value="Pending">Pending</option>
          <option value="Delivered">Delivered</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <EmptyState 
           icon={ShoppingCart} 
           message="No orders found" 
           description={filter !== 'All' ? `No orders match the filter '${filter}'.` : "You haven't received any orders yet."}
        />
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-inter">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Order ID</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Crop</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Quantity</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Total (₹)</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Date</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">#{order.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{order.crop_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{order.quantity} kg</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">₹{order.total_price}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{order.date}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        order.status.toLowerCase() === 'delivered' 
                          ? 'bg-green-100 text-green-700' 
                          : order.status.toLowerCase() === 'pending'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
