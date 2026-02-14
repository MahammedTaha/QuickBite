
import React, { useState, useEffect } from 'react';

interface ActiveOrderTrackerProps {
  restaurantName: string;
  onClear: () => void;
}

const ActiveOrderTracker: React.FC<ActiveOrderTrackerProps> = ({ restaurantName, onClear }) => {
  const [status, setStatus] = useState<'Confirmed' | 'Preparing' | 'Out for Delivery' | 'Delivered'>('Confirmed');
  const [progress, setProgress] = useState(25);

  useEffect(() => {
    const timers = [
      setTimeout(() => { setStatus('Preparing'); setProgress(50); }, 15000),
      setTimeout(() => { setStatus('Out for Delivery'); setProgress(75); }, 35000),
      setTimeout(() => { setStatus('Delivered'); setProgress(100); }, 60000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[90] w-[95%] max-w-md bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-orange-100 p-5 animate-in slide-in-from-bottom duration-500">
      <div className="flex items-center gap-5">
        <div className="relative w-14 h-14 flex-shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="16" fill="none" className="stroke-gray-100" strokeWidth="4" />
            <circle 
              cx="18" cy="18" r="16" fill="none" 
              className="stroke-orange-600 transition-all duration-1000" 
              strokeWidth="4" 
              strokeDasharray="100" 
              strokeDashoffset={100 - progress}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-xl">
            {status === 'Delivered' ? '🥗' : '🛵'}
          </div>
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Live Tracking</h4>
          <h3 className="text-sm font-bold text-gray-900 leading-tight truncate">{restaurantName}</h3>
          <p className="text-xs text-orange-600 font-black mt-1 flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
            </span>
            {status}
          </p>
        </div>

        {status === 'Delivered' && (
          <button 
            onClick={onClear}
            className="bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold px-4 py-2 rounded-2xl text-xs transition-colors"
          >
            Done
          </button>
        )}
      </div>
    </div>
  );
};

export default ActiveOrderTracker;
