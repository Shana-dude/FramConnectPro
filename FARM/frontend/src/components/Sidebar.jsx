import React from 'react';
import { 
  LayoutDashboard, 
  Sprout, 
  ShoppingCart, 
  LineChart, 
  LogOut,
  Leaf
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/farmer/dashboard' },
    { icon: Sprout, label: 'My Crops', path: '/farmer/crops' },
    { icon: ShoppingCart, label: 'Orders', path: '/farmer/orders' },
    { icon: LineChart, label: 'Analytics', path: '/farmer/analytics' },
  ];

  return (
    <aside className={`fixed inset-y-0 left-0 w-64 bg-white shadow-xl transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static md:inset-0 transition-transform duration-300 ease-in-out z-50 flex flex-col font-inter`}>
      <div className="flex items-center justify-center h-20 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-2">
          <div className="bg-green-600 rounded-lg p-2 shadow-md">
            <Leaf className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-extrabold text-gray-800 font-poppins tracking-tight">AgriChain <span className="text-green-600">AI</span></h1>
        </div>
      </div>

      <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
        {navItems.map((item, index) => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <Link 
              key={index} 
              to={item.path}
              className={`flex items-center px-4 py-3.5 rounded-xl transition-all duration-200 group ${
                isActive 
                  ? 'bg-green-100 text-green-700 font-semibold shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-green-600'
              }`}
              onClick={() => setIsOpen && setIsOpen(false)}
            >
              <item.icon className="mr-3 shrink-0" size={22} />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100 shrink-0">
        <button 
          onClick={logout}
          className="flex items-center w-full px-4 py-3.5 text-sm font-medium text-red-600 rounded-xl hover:bg-red-50 hover:text-red-700 transition-colors"
        >
          <LogOut className="mr-3" size={22} />
          Log Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
