import React from 'react';
import { motion } from 'framer-motion';
import { Tag, Pencil, Trash2 } from 'lucide-react';

const CropCard = ({ crop, onEdit, onDelete }) => {
  const imageUrl = crop.image_url
    ? `http://127.0.0.1:5000/uploads/${crop.image_url}`
    : `https://source.unsplash.com/featured/?${encodeURIComponent(crop.name)},farm,crop`;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100 flex flex-col"
    >
      {/* Image */}
      <div className="h-40 bg-gray-100 w-full overflow-hidden">
        <img
          src={imageUrl}
          alt={crop.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/placeholder.png';
          }}
        />
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2">
          <h4 className="text-lg font-bold text-gray-800 font-poppins leading-tight">{crop.name}</h4>
          <span className={`text-xs font-semibold px-2 py-1 rounded-full uppercase tracking-wide ml-2 shrink-0 ${
            crop.status === 'available'
              ? 'bg-green-100 text-green-700'
              : crop.status === 'sold'
              ? 'bg-gray-100 text-gray-500'
              : 'bg-yellow-100 text-yellow-700'
          }`}>
            {crop.status || 'Active'}
          </span>
        </div>

        <div className="flex flex-col gap-1 mt-1 flex-1">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span className="flex items-center gap-1"><Tag size={13} className="text-gray-400" /> Qty</span>
            <span className="font-medium text-gray-800">{crop.quantity} kg</span>
          </div>
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span className="flex items-center gap-1"><Tag size={13} className="text-gray-400" /> Price</span>
            <span className="font-medium text-gray-800">₹{crop.price}/kg</span>
          </div>
        </div>

        {/* Action Buttons */}
        {(onEdit || onDelete) && (
          <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
            {onEdit && (
              <button
                onClick={() => onEdit(crop)}
                className="flex-1 flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 font-semibold py-2 rounded-lg transition-colors text-sm"
              >
                <Pencil size={14} /> Edit
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(crop.id, crop.name)}
                className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-2 rounded-lg transition-colors text-sm"
              >
                <Trash2 size={14} /> Delete
              </button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default CropCard;
