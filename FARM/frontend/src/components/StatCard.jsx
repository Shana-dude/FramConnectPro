import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon: Icon, colorClass, borderClass }) => {
  return (
    <motion.div 
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 300 }}
      className={`bg-white rounded-2xl shadow-md p-6 flex justify-between items-center ${borderClass || ''}`}
    >
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1 font-inter">{title}</p>
        <h3 className="text-3xl font-bold text-gray-800 font-poppins">{value}</h3>
      </div>
      <div className={`p-4 rounded-xl ${colorClass}`}>
        <Icon size={24} />
      </div>
    </motion.div>
  );
};

export default StatCard;
