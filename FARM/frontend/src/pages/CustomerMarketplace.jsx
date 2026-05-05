import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { customerAPI } from '../services/api';
import {
  ShoppingCart, Package, LayoutDashboard, Search,
  LogOut, Plus, Minus, Trash2, CreditCard,
  CheckCircle, Clock, Truck, ChevronRight, Menu,
  Star, ShoppingBag, Tag
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const Badge = ({ status }) => {
  const map = {
    pending: 'bg-yellow-100 text-yellow-700',
    in_transit: 'bg-blue-100 text-blue-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-600',
  };
  return <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${map[status] || 'bg-gray-100 text-gray-600'}`}>{status?.replace('_', ' ')}</span>;
};

const navItems = [
  { id: 'marketplace', label: 'Marketplace', icon: LayoutDashboard },
  { id: 'cart', label: 'Cart', icon: ShoppingCart },
  { id: 'orders', label: 'My Orders', icon: Package },
];

const CustomerDashboard = () => {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('marketplace');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState(user?.location || '');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pRes, oRes] = await Promise.all([customerAPI.getProducts(), customerAPI.getOrders()]);
      setProducts(pRes.data);
      setOrders(oRes.data);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
    toast.success(`${product.name} added to cart 🛒`);
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setCheckoutLoading(true);
    try {
      for (const item of cart) {
        await customerAPI.placeOrder({ 
          crop_id: item.id, 
          quantity: item.qty,
          delivery_address: deliveryAddress,
          payment_method: 'COD'
        });
      }
      toast.success('Order placed successfully! 🎉');
      setCart([]);
      setTab('orders');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Checkout failed');
    } finally { setCheckoutLoading(false); }
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const Sidebar = () => (
    <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0`}>
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
            <ShoppingBag size={20} className="text-white" />
          </div>
          <div>
            <p className="font-extrabold text-white font-poppins">AgriChain</p>
            <p className="text-xs text-gray-400">Fresh Marketplace</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => (
          <button key={item.id} onClick={() => { setTab(item.id); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all font-inter ${tab === item.id ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
            <item.icon size={18} />{item.label}
            {item.id === 'cart' && cartCount > 0 && (
              <span className="ml-auto bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center">{cartCount}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-sm">{user?.username?.[0]?.toUpperCase() || 'C'}</div>
          <div>
            <p className="text-sm font-bold text-white">{user?.username}</p>
            <p className="text-xs text-gray-400">{user?.location || 'Customer'}</p>
          </div>
        </div>
        <button onClick={logout} className="w-full flex items-center gap-2 text-gray-400 hover:text-red-400 px-4 py-2 rounded-xl hover:bg-red-400/10 transition-all text-sm font-semibold">
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </aside>
  );

  const renderContent = () => {
    if (loading) return <div className="flex-1 flex items-center justify-center"><div className="animate-spin w-12 h-12 rounded-full border-4 border-purple-600 border-t-transparent" /></div>;

    if (tab === 'marketplace') return (
      <div className="space-y-6">
        {/* Hero */}
        <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-500 rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            {[...Array(3)].map((_, i) => <div key={i} className="absolute rounded-full border-2 border-white" style={{ width: `${200+i*100}px`, height: `${200+i*100}px`, right: `-${50+i*30}px`, top: `${-50-i*20}px` }} />)}
          </div>
          <div className="relative z-10">
            <p className="text-green-100 text-sm font-semibold uppercase tracking-widest mb-2">🌱 Smart AgriChain Marketplace</p>
            <h1 className="text-3xl font-extrabold font-poppins mb-2">Fresh from the Farm, Directly to You</h1>
            <p className="text-green-100 text-sm">Support local farmers. Get the freshest produce at honest prices.</p>
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center bg-white rounded-2xl px-5 py-3 border border-gray-100 shadow-sm gap-3">
          <Search size={18} className="text-gray-400 shrink-0" />
          <input className="flex-1 outline-none text-sm text-gray-700 font-inter" placeholder="Search crops, vegetables, grains…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-20 text-center">
            <ShoppingBag size={64} className="mx-auto text-gray-200 mb-4" />
            <p className="text-gray-400 text-lg font-semibold">No crops available right now</p>
            <p className="text-gray-400 text-sm mt-1">Check back soon or contact farmers directly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map(p => (
              <motion.div key={p.id} whileHover={{ y: -4 }} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="h-44 bg-gray-100 overflow-hidden relative">
                  <img
                    src={p.image_url ? `http://127.0.0.1:5000/uploads/${p.image_url}` : `https://source.unsplash.com/featured/?${encodeURIComponent(p.name)},farm,vegetable`}
                    alt={p.name}
                    className="w-full h-full object-cover"
                    onError={e => { e.target.onerror = null; e.target.src = '/placeholder.png'; }}
                  />
                  <span className="absolute top-3 left-3 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded-full">Fresh</span>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-gray-800 font-poppins mb-1">{p.name}</h3>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-green-600 font-extrabold text-lg">₹{p.price}<span className="text-xs text-gray-400 font-normal">/kg</span></span>
                    <span className="text-xs text-gray-400 flex items-center gap-1"><Tag size={11} />{p.quantity}kg left</span>
                  </div>
                  <button onClick={() => addToCart(p)} disabled={p.quantity === 0}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-40 text-white font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm">
                    <ShoppingCart size={15} /> Add to Cart
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    );

    if (tab === 'cart') return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-extrabold text-gray-800 font-poppins">My Cart 🛒</h1>
          {cart.length > 0 && <span className="text-sm text-gray-500">{cartCount} items</span>}
        </div>
        {cart.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-20 text-center">
            <ShoppingCart size={64} className="mx-auto text-gray-200 mb-4" />
            <p className="text-gray-400 text-lg font-semibold">Your cart is empty</p>
            <button onClick={() => setTab('marketplace')} className="mt-4 bg-green-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-green-700 transition-colors">Browse Crops</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              {cart.map(item => (
                <motion.div key={item.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                    <img src={item.image_url ? `http://127.0.0.1:5000/uploads/${item.image_url}` : `https://source.unsplash.com/featured/?${encodeURIComponent(item.name)},farm`}
                      alt={item.name} className="w-full h-full object-cover" onError={e => { e.target.onerror = null; e.target.src = '/placeholder.png'; }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 font-poppins">{item.name}</h3>
                    <p className="text-green-600 font-semibold">₹{item.price}/kg</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(item.id, -1)} className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors"><Minus size={14} /></button>
                    <span className="w-8 text-center font-bold text-gray-800">{item.qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors"><Plus size={14} /></button>
                  </div>
                  <div className="text-right ml-4">
                    <p className="font-extrabold text-gray-800">₹{(item.price * item.qty).toFixed(0)}</p>
                    <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600 mt-1"><Trash2 size={15} /></button>
                  </div>
                </motion.div>
              ))}
            </div>
            {/* Order Summary */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 h-fit sticky top-6">
              <h3 className="font-bold text-gray-800 font-poppins mb-5 text-lg">Order Summary</h3>
              <div className="space-y-3 mb-5">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between text-sm text-gray-600">
                    <span>{item.name} × {item.qty}kg</span>
                    <span className="font-semibold">₹{(item.price * item.qty).toFixed(0)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between text-lg font-extrabold text-gray-800">
                  <span>Total</span><span className="text-green-600">₹{cartTotal.toFixed(0)}</span>
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Delivery Address</label>
                <textarea 
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                  rows="3"
                  placeholder="Enter full delivery address..."
                  value={deliveryAddress}
                  onChange={e => setDeliveryAddress(e.target.value)}
                />
                <div className="mt-3 p-3 bg-purple-50 rounded-xl border border-purple-100 flex items-center gap-3">
                  <div className="bg-purple-600 p-1.5 rounded-lg text-white">
                    <Truck size={14} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-purple-600 uppercase tracking-tighter">Payment Mode</p>
                    <p className="text-xs font-bold text-purple-900">Cash on Delivery (COD)</p>
                  </div>
                </div>
              </div>
              <button onClick={handleCheckout} disabled={checkoutLoading || !deliveryAddress}
                className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2 font-poppins">
                {checkoutLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CreditCard size={18} />}
                {checkoutLoading ? 'Placing Order…' : 'Place Order'}
              </button>
            </div>
          </div>
        )}
      </div>
    );

    if (tab === 'orders') return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold text-gray-800 font-poppins">My Orders 📦</h1>
        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-20 text-center">
            <Package size={64} className="mx-auto text-gray-200 mb-4" />
            <p className="text-gray-400 text-lg font-semibold">No orders yet</p>
            <button onClick={() => setTab('marketplace')} className="mt-4 bg-green-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-green-700 transition-colors">Start Shopping</button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <motion.div key={order.id} whileHover={{ y: -2 }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider">Order #{order.id}</p>
                    <h3 className="text-xl font-bold text-gray-800 font-poppins mt-0.5">{order.crop_name}</h3>
                  </div>
                  <Badge status={order.status} />
                </div>
                <div className="flex items-center justify-between text-sm text-gray-600 mb-5">
                  <span>{order.quantity}kg &nbsp;•&nbsp; <strong>₹{order.total_price}</strong></span>
                  <span className="text-gray-400">{order.date}</span>
                </div>
                {/* Status Timeline */}
                <div className="flex items-center gap-0">
                  {[
                    { label: 'Ordered', icon: CheckCircle, done: true },
                    { label: 'Assigned', icon: Clock, done: ['assigned', 'picked_up', 'delivered'].includes(order.status) },
                    { label: 'Picked Up', icon: Truck, done: ['picked_up', 'delivered'].includes(order.status) },
                    { label: 'Delivered', icon: CheckCircle, done: order.status === 'delivered' },
                  ].map((step, i, arr) => (
                    <React.Fragment key={step.label}>
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step.done ? 'bg-green-600' : 'bg-gray-100'}`}>
                          <step.icon size={14} className={step.done ? 'text-white' : 'text-gray-400'} />
                        </div>
                        <p className={`text-xs mt-1.5 font-medium ${step.done ? 'text-green-600' : 'text-gray-400'}`}>{step.label}</p>
                      </div>
                      {i < arr.length - 1 && <div className={`flex-1 h-0.5 mt-[-16px] ${step.done && arr[i+1].done ? 'bg-green-600' : 'bg-gray-200'}`} />}
                    </React.Fragment>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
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
            <button onClick={() => setTab('cart')} className="relative text-gray-500 hover:text-purple-600 transition-colors">
              <ShoppingCart size={22} />
              {cartCount > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">{cartCount}</span>}
            </button>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm">
              {user?.username?.[0]?.toUpperCase() || 'C'}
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

export default CustomerDashboard;
