import React from 'react';
import { ShoppingCart, MapPin, Tag } from 'lucide-react';

const CropCard = ({ crop, onAction, actionLabel, showCart = false }) => {
  return (
    <div className="glass-card rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-2xl group border-none">
      <div className="h-48 overflow-hidden bg-slate-200">
        <img 
          src={crop.image_url || `https://images.unsplash.com/photo-1592919016382-748b96230552?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8ZmFybXxlbnwwfHwwfHx8MA%3D%3D`} 
          alt={crop.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-dark">{crop.name}</h3>
          <span className="bg-primary/10 text-primary-dark px-3 py-1 rounded-full text-xs font-bold uppercase">
            {crop.status || 'Available'}
          </span>
        </div>
        
        <div className="space-y-2 mb-6 text-slate-600">
          <div className="flex items-center gap-2">
            <Tag size={16} className="text-primary" />
            <span className="font-semibold text-lg">₹{crop.price} / kg</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-slate-400" />
            <span>{crop.location || 'Tamil Nadu'}</span>
          </div>
          <div className="text-sm">
            Quantity Available: <span className="font-bold">{crop.quantity} kg</span>
          </div>
        </div>

        <button 
          onClick={() => onAction(crop)}
          className="w-full btn-primary flex items-center justify-center gap-2"
        >
          {showCart && <ShoppingCart size={18} />}
          {actionLabel}
        </button>
      </div>
    </div>
  );
};

export default CropCard;
