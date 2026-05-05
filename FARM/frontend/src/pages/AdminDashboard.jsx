import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import {
  LayoutDashboard, Users, Truck, ShoppingCart,
  CreditCard, LogOut, ChevronRight, TrendingUp,
  UserCheck, UserX, CheckCircle, Clock, DollarSign,
  Sprout, Menu, X, Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const StatCard = ({ title, value, icon: Icon, gradient, change }) => (
  <motion.div whileHover={{ y: -4 }} className={`rounded-2xl p-6 text-white shadow-lg ${gradient} relative overflow-hidden`}>
    <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/10 -translate-y-8 translate-x-8" />
    <div className="relative z-10">
      <div className="flex justify-between items-start mb-4">
        <div className="bg-white/20 p-3 rounded-xl"><Icon size={22} /></div>
        {change && <span className="text-xs bg-white/20 px-2 py-1 rounded-full font-semibold">{change}</span>}
      </div>
      <p className="text-white/80 text-sm font-medium font-inter mb-1">{title}</p>
      <p className="text-3xl font-extrabold font-poppins">{value}</p>
    </div>
  </motion.div>
);

const Badge = ({ status }) => {
  const map = {
    pending: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-600',
    delivered: 'bg-green-100 text-green-700',
    distributed: 'bg-blue-100 text-blue-700',
    in_transit: 'bg-orange-100 text-orange-700',
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${map[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
};

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'farmers', label: 'Farmers', icon: Sprout },
  { id: 'agents', label: 'Agent Approval', icon: Truck },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'payments', label: 'Payments', icon: CreditCard },
];

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [farmers, setFarmers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [s, f, a, o, p] = await Promise.all([
        adminAPI.getStats(), adminAPI.getFarmers(), adminAPI.getAgents(),
        adminAPI.getOrders(), adminAPI.getPayments()
      ]);
      setStats(s.data); setFarmers(f.data); setAgents(a.data);
      setOrders(o.data); setPayments(p.data);
    } catch (e) { toast.error('Failed to load admin data'); }
    finally { setLoading(false); }
  };

  const handleApprove = async (id, action) => {
    try {
      await adminAPI.approveAgent(id, action);
      toast.success(`Agent ${action}d successfully`);
      const { data } = await adminAPI.getAgents(); setAgents(data);
    } catch { toast.error('Action failed'); }
  };

  const handleAssignAgent = async (orderId, agentId) => {
    try {
      await adminAPI.assignAgent(orderId, agentId);
      toast.success('Agent assigned successfully');
      const { data } = await adminAPI.getOrders(); setOrders(data);
    } catch { toast.error('Assignment failed'); }
  };

  const handleDistribute = async (paymentId) => {
    try {
      await adminAPI.distributePayment(paymentId);
      toast.success('Payment distributed!');
      const { data } = await adminAPI.getPayments(); setPayments(data);
    } catch { toast.error('Distribution failed'); }
  };

  const Sidebar = () => (
    <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 lg:flex`}>
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
            <Sprout size={20} className="text-white" />
          </div>
          <div>
            <p className="font-extrabold text-white font-poppins">AgriChain</p>
            <p className="text-xs text-gray-400">Admin Control Center</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => (
          <button key={item.id} onClick={() => { setTab(item.id); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all font-inter ${
              tab === item.id ? 'bg-green-600 text-white shadow-lg shadow-green-600/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}>
            <item.icon size={18} />{item.label}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-9 h-9 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-sm">
            {user?.username?.[0]?.toUpperCase() || 'A'}
          </div>
          <div>
            <p className="text-sm font-bold text-white">{user?.username}</p>
            <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
          </div>
        </div>
        <button onClick={logout} className="w-full flex items-center gap-2 text-gray-400 hover:text-red-400 px-4 py-2 rounded-xl hover:bg-red-400/10 transition-all text-sm font-semibold">
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </aside>
  );

  const renderContent = () => {
    if (loading) return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin w-12 h-12 rounded-full border-4 border-green-600 border-t-transparent" />
      </div>
    );

    if (tab === 'dashboard') return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800 font-poppins">Control Center 👑</h1>
          <p className="text-gray-500 mt-1 font-inter">Platform overview and live statistics</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5">
          <StatCard title="Total Farmers" value={stats?.total_farmers ?? 0} icon={Sprout} gradient="bg-gradient-to-br from-green-500 to-emerald-600" change="+2 this week" />
          <StatCard title="Total Agents" value={stats?.total_agents ?? 0} icon={Truck} gradient="bg-gradient-to-br from-blue-500 to-indigo-600" />
          <StatCard title="Customers" value={stats?.total_customers ?? 0} icon={Users} gradient="bg-gradient-to-br from-purple-500 to-violet-600" />
          <StatCard title="Total Orders" value={stats?.total_orders ?? 0} icon={ShoppingCart} gradient="bg-gradient-to-br from-orange-500 to-red-500" />
          <StatCard title="Revenue" value={`₹${(stats?.total_revenue || 0).toLocaleString()}`} icon={DollarSign} gradient="bg-gradient-to-br from-teal-500 to-cyan-600" />
        </div>
        {/* Quick Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-800 font-poppins mb-4 flex items-center gap-2"><ShoppingCart size={18} className="text-green-500" /> Recent Orders</h3>
            <div className="space-y-3">
              {orders.slice(0, 5).map(o => (
                <div key={o.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-semibold text-gray-700">{o.crop_name} <span className="text-gray-400">× {o.quantity}kg</span></p>
                    <p className="text-xs text-gray-400">{o.customer} • {o.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-800">₹{o.total_price}</p>
                    <Badge status={o.status} />
                  </div>
                </div>
              ))}
              {orders.length === 0 && <p className="text-gray-400 text-sm text-center py-6">No orders yet</p>}
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-800 font-poppins mb-4 flex items-center gap-2"><Truck size={18} className="text-blue-500" /> Pending Agent Approvals</h3>
            <div className="space-y-3">
              {agents.filter(a => a.status === 'pending').slice(0, 5).map(a => (
                <div key={a.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-semibold text-gray-700">{a.username}</p>
                    <p className="text-xs text-gray-400">{a.location}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleApprove(a.id, 'approve')} className="p-1.5 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"><UserCheck size={14} /></button>
                    <button onClick={() => handleApprove(a.id, 'reject')} className="p-1.5 bg-red-100 text-red-500 rounded-lg hover:bg-red-200 transition-colors"><UserX size={14} /></button>
                  </div>
                </div>
              ))}
              {agents.filter(a => a.status === 'pending').length === 0 && <p className="text-gray-400 text-sm text-center py-6">No pending approvals</p>}
            </div>
          </div>
        </div>
      </div>
    );

    if (tab === 'farmers') return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold text-gray-800 font-poppins">Farmer Management 🌾</h1>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>{['#', 'Farmer', 'Location', 'Crops Listed', 'Joined'].map(h => (
                <th key={h} className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {farmers.map((f, i) => (
                <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-400">{i + 1}</td>
                  <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold">{f.username[0].toUpperCase()}</div><span className="font-semibold text-gray-800 text-sm">{f.username}</span></div></td>
                  <td className="px-6 py-4 text-sm text-gray-500">{f.location || 'N/A'}</td>
                  <td className="px-6 py-4"><span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">{f.crop_count} crops</span></td>
                  <td className="px-6 py-4 text-sm text-gray-400">{f.joined}</td>
                </tr>
              ))}
              {farmers.length === 0 && <tr><td colSpan="5" className="px-6 py-12 text-center text-gray-400">No farmers registered yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    );

    if (tab === 'agents') return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold text-gray-800 font-poppins">Agent Approval 🚚</h1>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>{['#', 'Agent Name', 'Location', 'Status', 'Joined', 'Actions'].map(h => (
                <th key={h} className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {agents.map((a, i) => (
                <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-400">{i + 1}</td>
                  <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold">{a.username[0].toUpperCase()}</div><span className="font-semibold text-gray-800 text-sm">{a.username}</span></div></td>
                  <td className="px-6 py-4 text-sm text-gray-500">{a.location}</td>
                  <td className="px-6 py-4"><Badge status={a.status} /></td>
                  <td className="px-6 py-4 text-sm text-gray-400">{a.joined}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleApprove(a.id, 'approve')} className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"><UserCheck size={13} /> Approve</button>
                      <button onClick={() => handleApprove(a.id, 'reject')} className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"><UserX size={13} /> Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
              {agents.length === 0 && <tr><td colSpan="6" className="px-6 py-12 text-center text-gray-400">No agents registered yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    );

    if (tab === 'orders') return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold text-gray-800 font-poppins">All Orders 📦</h1>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>{['#', 'Customer', 'Crop', 'Qty', 'Amount', 'Status', 'Logistics', 'Action'].map(h => (
                <th key={h} className="px-4 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map((o, i) => (
                <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4 text-sm text-gray-400">#{o.id}</td>
                  <td className="px-4 py-4"><p className="text-sm font-semibold text-gray-800">{o.customer}</p><p className="text-xs text-gray-400">{o.date}</p></td>
                  <td className="px-4 py-4 text-sm text-gray-600">{o.crop_name}</td>
                  <td className="px-4 py-4 text-sm text-gray-500">{o.quantity}kg</td>
                  <td className="px-4 py-4 text-sm font-bold text-gray-800">₹{o.total_price}</td>
                  <td className="px-4 py-4"><Badge status={o.status} /></td>
                  <td className="px-4 py-4">
                    <div className="text-xs space-y-1">
                      <p className="font-bold text-gray-500 uppercase">{o.delivery_type || 'unassigned'}</p>
                      {o.agent_id ? (
                        <p className="text-green-600 flex items-center gap-1 font-semibold"><UserCheck size={12} /> Agent {o.agent_id}</p>
                      ) : (
                        o.delivery_type === 'farmer' ? <p className="text-blue-600 font-semibold">Farmer Delivery</p> : <p className="text-orange-600 font-semibold">Needs Agent</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {o.delivery_type === 'agent' && !o.agent_id && (
                      <select 
                        className="text-xs bg-gray-100 border-none rounded-lg p-1 font-semibold"
                        onChange={(e) => handleAssignAgent(o.id, e.target.value)}
                        defaultValue=""
                      >
                        <option value="" disabled>Assign Agent</option>
                        {agents.filter(a => a.status === 'approved').map(a => (
                          <option key={a.id} value={a.id}>{a.username}</option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan="8" className="px-6 py-12 text-center text-gray-400">No orders yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    );

    if (tab === 'payments') return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold text-gray-800 font-poppins">Payment Management 💰</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <p className="text-gray-400 text-sm font-medium">Farmer Share</p>
            <p className="text-2xl font-extrabold text-gray-800 mt-1">₹{payments.reduce((s,p)=>s+p.farmer_amount,0).toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <p className="text-gray-400 text-sm font-medium">Agent Share</p>
            <p className="text-2xl font-extrabold text-gray-800 mt-1">₹{payments.reduce((s,p)=>s+p.agent_amount,0).toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <p className="text-gray-400 text-sm font-medium">Pending Split</p>
            <p className="text-2xl font-extrabold text-orange-600 mt-1">₹{payments.filter(p=>!p.distributed).reduce((s,p)=>s+p.amount,0).toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>{['Order', 'Customer', 'Total', 'Split (F/A)', 'Status', 'Action'].map(h => (
                <th key={h} className="px-4 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payments.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4 text-sm text-gray-400">#{p.order_id}</td>
                  <td className="px-4 py-4">
                    <p className="text-sm font-semibold text-gray-800">{p.customer}</p>
                    <p className="text-xs text-gray-400">{p.date}</p>
                  </td>
                  <td className="px-4 py-4 text-sm font-bold text-gray-800">₹{p.amount}</td>
                  <td className="px-4 py-4">
                    <div className="text-xs space-y-1">
                      <p className="text-green-600 font-bold">F: ₹{p.farmer_amount || '-'}</p>
                      <p className="text-blue-600 font-bold">A: ₹{p.agent_amount || '-'}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4"><Badge status={p.distributed ? 'distributed' : 'paid'} /></td>
                  <td className="px-4 py-4">
                    {!p.distributed ? (
                      <button onClick={() => handleDistribute(p.id)} className="bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                        <DollarSign size={12} /> Distribute
                      </button>
                    ) : <span className="text-green-500 text-xs font-semibold flex items-center gap-1"><CheckCircle size={13} /> Split Done</span>}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && <tr><td colSpan="6" className="px-6 py-12 text-center text-gray-400">No payments yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-inter">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button className="lg:hidden text-gray-500" onClick={() => setSidebarOpen(true)}><Menu size={22} /></button>
            <h2 className="font-bold text-gray-700 font-poppins capitalize">{navItems.find(n=>n.id===tab)?.label}</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-800">{user?.username}</p>
              <p className="text-xs text-gray-400">Super Admin</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-bold text-sm">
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

export default AdminDashboard;
