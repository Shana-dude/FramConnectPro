import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { agentAPI } from '../services/api';
import {
  Truck, Package, CheckCircle, Clock,
  MapPin, Navigation, DollarSign, LogOut,
  TrendingUp, Menu, ChevronRight, LayoutDashboard,
  History, Wallet
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const Badge = ({ status }) => {
  const map = {
    assigned: 'bg-blue-100 text-blue-700',
    picked_up: 'bg-orange-100 text-orange-700',
    delivered: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
  };
  return <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${map[status] || 'bg-gray-100 text-gray-600'}`}>{status?.replace('_', ' ')}</span>;
};

const StatCard = ({ label, value, icon: Icon, color }) => (
  <motion.div whileHover={{ y: -3 }} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm text-gray-500 font-medium font-inter">{label}</p>
        <p className="text-3xl font-extrabold text-gray-800 font-poppins mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-xl ${color}`}><Icon size={22} /></div>
    </div>
  </motion.div>
);

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'deliveries', label: 'Active Deliveries', icon: Truck },
  { id: 'history', label: 'History', icon: History },
  { id: 'earnings', label: 'Earnings', icon: Wallet },
];

const AgentDashboard = () => {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [deliveries, setDeliveries] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [delRes, statsRes] = await Promise.all([
        agentAPI.getDeliveries(),
        agentAPI.getStats(),
      ]);
      setDeliveries(delRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load agent data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, status) => {
    try {
      await agentAPI.updateStatus({ order_id: orderId, status });
      toast.success(`Order set to ${status}`);
      fetchData();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const active = deliveries.filter(d => d.status !== 'delivered');
  const history = deliveries.filter(d => d.status === 'delivered');
  const earnings = stats?.total_earnings || 0;

  const Sidebar = () => (
    <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0`}>
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <Truck size={20} className="text-white" />
          </div>
          <div>
            <p className="font-extrabold text-white font-poppins">AgriChain</p>
            <p className="text-xs text-gray-400">Logistics Portal</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => (
          <button key={item.id} onClick={() => { setTab(item.id); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all font-inter ${tab === item.id ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
            <item.icon size={18} />{item.label}
            {item.id === 'deliveries' && active.length > 0 && (
              <span className="ml-auto bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center">{active.length}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">{user?.username?.[0]?.toUpperCase() || 'A'}</div>
          <div>
            <p className="text-sm font-bold text-white">{user?.username}</p>
            <p className="text-xs text-gray-400">{user?.location || 'Field Agent'}</p>
          </div>
        </div>
        <button onClick={logout} className="w-full flex items-center gap-2 text-gray-400 hover:text-red-400 px-4 py-2 rounded-xl hover:bg-red-400/10 transition-all text-sm font-semibold">
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </aside>
  );

  const DeliveryCard = ({ d }) => (
    <motion.div whileHover={{ y: -3 }} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wider">Order #{d.id}</p>
          <h3 className="text-lg font-bold text-gray-800 font-poppins mt-0.5">{d.crop_name}</h3>
        </div>
        <Badge status={d.status} />
      </div>
      <div className="space-y-3 mb-5">
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <div className="w-7 h-7 bg-gray-100 rounded-lg flex items-center justify-center shrink-0"><MapPin size={14} className="text-gray-400" /></div>
          <span><span className="font-semibold">Qty:</span> {d.quantity}kg &nbsp;•&nbsp; <span className="font-semibold">₹{d.total_price}</span></span>
        </div>
      </div>
      <div className="flex gap-2">
        {d.status === 'assigned' && (
          <button onClick={() => handleUpdateStatus(d.id, 'picked_up')}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors">
            <Truck size={15} /> Pick Up
          </button>
        )}
        {d.status === 'picked_up' && (
          <button onClick={() => handleUpdateStatus(d.id, 'delivered')}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors">
            <CheckCircle size={15} /> Mark Delivered
          </button>
        )}
      </div>
    </motion.div>
  );

  const renderContent = () => {
    if (loading) return <div className="flex-1 flex items-center justify-center"><div className="animate-spin w-12 h-12 rounded-full border-4 border-blue-600 border-t-transparent" /></div>;

    if (tab === 'dashboard') return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800 font-poppins">Welcome, {user?.username} 🚚</h1>
          <p className="text-gray-500 mt-1 font-inter">Your delivery command center</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Assigned" value={stats?.assigned || 0} icon={Package} color="bg-blue-100 text-blue-600" />
          <StatCard label="Picked Up" value={stats?.picked_up || 0} icon={Truck} color="bg-orange-100 text-orange-600" />
          <StatCard label="Delivered" value={stats?.delivered || 0} icon={CheckCircle} color="bg-green-100 text-green-600" />
          <StatCard label="Earnings" value={`₹${stats?.total_earnings || 0}`} icon={DollarSign} color="bg-yellow-100 text-yellow-600" />
        </div>
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800 font-poppins">Active Deliveries <ChevronRight size={18} className="inline text-blue-500" /></h2>
          </div>
          {active.length === 0 ? (
            <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
              <Truck size={56} className="mx-auto text-gray-200 mb-4" />
              <p className="text-gray-400 font-semibold">No active deliveries right now</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">{active.slice(0, 4).map(d => <DeliveryCard key={d.id} d={d} />)}</div>
          )}
        </div>
      </div>
    );

    if (tab === 'deliveries') return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold text-gray-800 font-poppins">Active Deliveries 📦</h1>
        {active.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-20 text-center">
            <Truck size={64} className="mx-auto text-gray-200 mb-5" />
            <p className="text-gray-400 text-lg font-semibold">All deliveries completed!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">{active.map(d => <DeliveryCard key={d.id} d={d} />)}</div>
        )}
      </div>
    );

    if (tab === 'history') return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold text-gray-800 font-poppins">Delivery History ✅</h1>
        {history.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-20 text-center"><History size={64} className="mx-auto text-gray-200 mb-4" /><p className="text-gray-400 text-lg font-semibold">No completed deliveries yet</p></div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>{['Order', 'Crop', 'Qty', 'Value', 'Commission', 'Date'].map(h => (
                  <th key={h} className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {history.map(d => (
                  <tr key={d.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 text-sm text-gray-400">#{d.id}</td>
                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">{d.crop_name}</td>
                    <td className="px-5 py-4 text-sm text-gray-500">{d.quantity} kg</td>
                    <td className="px-5 py-4 text-sm font-bold text-gray-800">₹{d.total_price}</td>
                    <td className="px-5 py-4 text-sm font-bold text-green-600">₹{(d.total_price * 0.1).toFixed(0)}</td>
                    <td className="px-5 py-4 text-sm text-gray-400">{d.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );

    if (tab === 'earnings') return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold text-gray-800 font-poppins">My Earnings 💰</h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-8 text-white">
            <DollarSign size={28} className="mb-3 opacity-80" />
            <p className="text-4xl font-extrabold">₹{earnings.toFixed(0)}</p>
            <p className="text-green-100 mt-2 text-sm">Total Earned (10% commission)</p>
          </div>
          <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
            <CheckCircle size={28} className="text-green-500 mb-3" />
            <p className="text-4xl font-extrabold text-gray-800">{history.length}</p>
            <p className="text-gray-400 mt-2 text-sm">Deliveries Completed</p>
          </div>
          <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
            <TrendingUp size={28} className="text-blue-500 mb-3" />
            <p className="text-4xl font-extrabold text-gray-800">₹{history.length ? (earnings / history.length).toFixed(0) : 0}</p>
            <p className="text-gray-400 mt-2 text-sm">Avg. Per Delivery</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-inter">
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button className="lg:hidden text-gray-500" onClick={() => setSidebarOpen(true)}><Menu size={22} /></button>
            <h2 className="font-bold text-gray-700 font-poppins capitalize">{navItems.find(n => n.id === tab)?.label}</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs bg-green-100 text-green-700 font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Active Duty
            </span>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
              {user?.username?.[0]?.toUpperCase() || 'A'}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default AgentDashboard;
