
import React from 'react';

const RestaurantSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
      <div className="h-48 bg-gray-200" />
      <div className="p-4 space-y-3">
        <div className="flex justify-between">
          <div className="h-5 bg-gray-200 rounded w-1/2" />
          <div className="h-5 bg-gray-200 rounded w-12" />
        </div>
        <div className="h-4 bg-gray-100 rounded w-3/4" />
        <div className="flex gap-2 pt-2">
          <div className="h-3 bg-gray-50 rounded w-16" />
          <div className="h-3 bg-gray-50 rounded w-16" />
        </div>
      </div>
    </div>
  );
};

export default RestaurantSkeleton;
