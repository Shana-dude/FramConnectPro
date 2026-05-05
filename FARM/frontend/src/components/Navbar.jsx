import React, { useState } from 'react';
import { Bell, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { farmerAPI } from '../services/api';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const handleNotificationsClick = async () => {
    setShowNotifications(!showNotifications);
    if (!loaded && !showNotifications) {
      try {
        const { data } = await farmerAPI.getNotifications();
        setNotifications(data);
        setLoaded(true);
      } catch (err) {
        console.error("Failed to load notifications");
      }
    }
  };

  return (
    <nav className="bg-white sticky top-0 z-40 border-b border-gray-100 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button className="md:hidden text-gray-500 hover:text-green-600" onClick={toggleSidebar}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
        </button>
        {/* We keep the search stub visually here, but pages will implement their own specific data search or we can lift state up. 
            Since the prompt asked "Add search state" ... "const [search, setSearch] = useState" it's typically best on the page itself (MyCrops). */}
        <div className="hidden md:flex items-center bg-gray-50 rounded-full px-4 py-2 border border-gray-100 focus-within:border-green-300 focus-within:ring-2 focus-within:ring-green-100 transition-all opacity-50">
           <Search size={18} className="text-gray-400 mr-2" />
           <input type="text" placeholder="Global search disabled, use page search..." disabled className="bg-transparent border-none outline-none text-sm w-64 text-gray-700 placeholder-gray-400 font-inter" />
        </div>
      </div>
      
      <div className="flex items-center gap-6 relative">
        <button 
          onClick={handleNotificationsClick}
          className="relative text-gray-500 hover:text-green-600 transition-colors"
        >
          <Bell size={22} />
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        {showNotifications && (
          <div className="absolute top-10 right-20 w-72 bg-white rounded-xl shadow-xl border border-gray-100 py-3 z-50">
             <div className="px-4 pb-2 border-b border-gray-50">
                <h4 className="font-bold text-gray-800 font-poppins text-sm">Notifications</h4>
             </div>
             {notifications.length === 0 ? (
                <div className="p-4 text-center text-gray-500 text-sm">No new notifications.</div>
             ) : (
                <div className="max-h-60 overflow-y-auto">
                   {notifications.map(n => (
                     <div key={n.id} className="px-4 py-3 hover:bg-gray-50 border-b border-gray-50 cursor-pointer">
                        <p className="text-sm text-gray-700 font-inter">{n.text}</p>
                        <p className="text-xs text-gray-400 mt-1">{n.time}</p>
                     </div>
                   ))}
                </div>
             )}
          </div>
        )}

        <div className="flex items-center gap-3 border-l border-gray-100 pl-6">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-gray-800 font-poppins">{user?.username || 'User'}</p>
            <p className="text-xs text-gray-500 font-inter capitalize">{user?.role || 'Guest'}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-green-100 border-2 border-white shadow-sm flex items-center justify-center text-green-700 font-bold font-poppins">
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
