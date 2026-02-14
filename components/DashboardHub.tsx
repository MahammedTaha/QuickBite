
import React from 'react';

interface DashboardHubProps {
  onSelect: (view: 'food' | 'stationary') => void;
}

const DashboardHub: React.FC<DashboardHubProps> = ({ onSelect }) => {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 bg-white animate-fade-in">
      <div className="text-center mb-16">
        <h1 className="text-5xl sm:text-7xl font-black text-gray-900 mb-6 tracking-tighter">
          What are we <span className="text-orange-600">doing</span> today?
        </h1>
        <p className="text-xl text-gray-500 font-medium max-w-2xl mx-auto">
          Choose a service to get started. Premium selection, delivered to your door.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
        {/* Food Card */}
        <div 
          onClick={() => onSelect('food')}
          className="group relative h-96 rounded-[3rem] overflow-hidden cursor-pointer shadow-2xl transition-all hover:-translate-y-2 border border-gray-100"
        >
          <img 
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=800" 
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            alt="Food Delivery"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-orange-950/90 via-black/20 to-transparent flex flex-col justify-end p-10">
            <span className="text-orange-400 font-black text-xs uppercase tracking-widest mb-2">Live Now</span>
            <h2 className="text-4xl font-black text-white mb-2">Gourmet Food</h2>
            <p className="text-gray-300 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              Browse top restaurants and order delicious meals.
            </p>
          </div>
        </div>

        {/* Stationary Card */}
        <div 
          onClick={() => onSelect('stationary')}
          className="group relative h-96 rounded-[3rem] overflow-hidden cursor-pointer shadow-2xl transition-all hover:-translate-y-2 border border-gray-100"
        >
          <img 
            src="https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&q=80&w=800" 
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-80"
            alt="Stationary"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-black/20 to-transparent flex flex-col justify-end p-10">
            <span className="text-gray-400 font-black text-xs uppercase tracking-widest mb-2">Coming Soon</span>
            <h2 className="text-4xl font-black text-white mb-2">Office Supply</h2>
            <p className="text-gray-300 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              Quality stationary for your professional needs.
            </p>
          </div>
          <div className="absolute top-8 right-8 bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl text-white text-xs font-bold border border-white/20">
            Closed
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHub;
