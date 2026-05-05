import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { farmerAPI } from '../services/api';
import { Thermometer, Droplets, Sprout, DollarSign, Sparkles, ArrowRight, Truck, ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import CropCard from '../components/CropCard';
import { LineChart } from '../components/Charts';

const FarmerDashboard = () => {
  const { user } = useAuth();
  const [crops, setCrops] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchData();
    fetchNotifications();
  }, []);

  const fetchData = async () => {
    try {
      const [cropsRes, analyticsRes] = await Promise.all([
        farmerAPI.getCrops(),
        farmerAPI.getAnalytics(),
      ]);
      setCrops(cropsRes.data);
      setAnalytics(analyticsRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard data');
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await farmerAPI.getNotifications();
      setNotifications(res.data);
    } catch (err) { console.error(err); }
  };

  const handleDeliveryDecision = async (orderId, decision) => {
    try {
      await farmerAPI.confirmDelivery({ order_id: orderId, decision });
      toast.success(`Decision '${decision}' sent!`);
      fetchNotifications();
      fetchData();
    } catch (err) {
      toast.error('Failed to send decision');
    }
  };

  const lineChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Earnings (₹)',
        data: [12000, 19000, 15000, 25000, 22000, 30000, 45000],
        borderColor: 'rgb(147, 51, 234)',
        backgroundColor: 'rgba(147, 51, 234, 0.5)',
        tension: 0.4,
      },
    ],
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-7xl mx-auto space-y-6 md:space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-800 font-poppins tracking-tight">
          Namaste, {user?.username} <span className="inline-block animate-bounce ml-1">👋</span>
        </h1>
        <p className="text-gray-500 font-inter text-sm md:text-base">Here's a quick brief on your farm's performance today.</p>
      </div>

      {/* Delivery Requests */}
      <AnimatePresence>
        {notifications.filter(n => n.type === 'delivery_request').map(note => (
          <motion.div
            key={note.id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-purple-600 rounded-3xl p-6 text-white shadow-xl shadow-purple-200 overflow-hidden relative"
          >
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex gap-4">
                <div className="bg-white/20 p-3 rounded-2xl h-fit"><Truck size={24} /></div>
                <div>
                  <h3 className="text-xl font-bold font-poppins">Nearby Order! 🚚</h3>
                  <p className="text-purple-100 font-medium mt-1">{note.text}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => handleDeliveryDecision(note.order_id, 'yes')}
                  className="flex-1 md:flex-none py-3 px-8 bg-white text-purple-600 font-bold rounded-2xl hover:bg-purple-50 transition-colors shadow-lg"
                >
                  Yes, I'll Deliver
                </button>
                <button
                  onClick={() => handleDeliveryDecision(note.order_id, 'no')}
                  className="flex-1 md:flex-none py-3 px-8 bg-purple-700 text-white font-bold rounded-2xl hover:bg-purple-800 transition-colors"
                >
                  No, Use Agent
                </button>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* AI Insight */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3 shadow-sm"
      >
        <div className="bg-green-100 p-2 rounded-full text-green-600 shrink-0">
          <Sparkles size={20} />
        </div>
        <p className="font-medium text-green-800 font-inter text-sm sm:text-base">
          <span className="font-bold font-poppins">AI Insight:</span> Tomato demand is rising by 15% in your region. Consider harvesting early! 📈
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Temperature" value="32°C" icon={Thermometer} colorClass="bg-orange-100 text-orange-500" />
        <StatCard title="Humidity" value="65%" icon={Droplets} colorClass="bg-blue-100 text-blue-500" />
        <StatCard title="Active Crops" value={crops.length} icon={Sprout} colorClass="bg-green-100 text-green-600" />
        <StatCard title="Total Earnings" value={`₹${(analytics?.total_earnings || 0).toLocaleString()}`} icon={DollarSign} colorClass="bg-purple-100 text-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Earnings Chart */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <h3 className="text-xl font-bold text-gray-800 font-poppins mb-6">Earnings Over Time</h3>
            <div className="h-72">
              <LineChart data={lineChartData} />
            </div>
          </div>
        </div>

        {/* Recent Crops */}
        <div className="bg-white rounded-2xl shadow-md p-6 h-fit border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800 font-poppins flex items-center gap-2">
              <Sprout className="text-green-600" /> Recent Crops
            </h3>
            <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{crops.length} Total</span>
          </div>

          {crops.length === 0 ? (
            <div className="text-center py-10">
              <Sprout size={48} className="mx-auto text-gray-200 mb-3" />
              <p className="text-gray-500 font-inter">No crops listed yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {crops.slice(0, 3).map((crop) => (
                <CropCard key={crop.id} crop={crop} />
              ))}
              <Link to="/farmer/crops" className="flex items-center justify-center gap-2 w-full py-3 text-sm font-semibold text-green-600 hover:text-green-700 bg-green-50 hover:bg-green-100 rounded-xl transition-colors">
                Manage Inventory <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default FarmerDashboard;
