import React from 'react';

const EmptyState = ({ icon: Icon, message, description }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
      <div className="bg-gray-50 p-6 rounded-full mb-4">
        <Icon size={48} className="text-gray-300" />
      </div>
      <h3 className="text-xl font-bold text-gray-800 font-poppins mb-2">{message}</h3>
      {description && <p className="text-gray-500 font-inter text-sm max-w-sm text-center">{description}</p>}
    </div>
  );
};

export default EmptyState;
