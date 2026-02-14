
import React from 'react';
import { Restaurant, Dish } from '../types';

interface MenuOverlayProps {
  restaurant: Restaurant;
  onClose: () => void;
  onAddToCart: (dish: Dish, restaurant: Restaurant) => void;
}

const MenuOverlay: React.FC<MenuOverlayProps> = ({ restaurant, onClose, onAddToCart }) => {
  return (
    <div className="fixed inset-0 z-[60] bg-white overflow-y-auto animate-in slide-in-from-bottom duration-300">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button 
          onClick={onClose}
          className="mb-6 p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors group"
        >
          <svg className="w-6 h-6 text-gray-600 group-hover:text-gray-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="relative h-64 md:h-80 rounded-3xl overflow-hidden mb-8 shadow-xl">
          <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8">
            <h1 className="text-4xl font-bold text-white mb-2">{restaurant.name}</h1>
            <div className="flex items-center gap-4 text-white/90">
              <span className="bg-orange-500 px-3 py-1 rounded-full text-xs font-bold shadow-lg shadow-orange-900/40">{restaurant.rating} ★</span>
              <span className="font-medium">{restaurant.deliveryTime}</span>
              <span className="opacity-50">•</span>
              <span className="font-medium">{restaurant.categories.join(', ')}</span>
            </div>
          </div>
        </div>

        <div className="space-y-12">
          <section>
            <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-2 uppercase tracking-tight">
              Popular Dishes
              <span className="h-1 flex-1 bg-gray-100 ml-4 rounded-full" />
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
              {restaurant.menu.map((dish) => (
                <div key={dish.id} className="flex gap-4 p-4 bg-gray-50 rounded-2xl border border-transparent hover:border-orange-200 hover:bg-white hover:shadow-xl hover:shadow-gray-100 transition-all group cursor-pointer">
                  <img src={dish.image} alt={dish.name} className="w-24 h-24 rounded-xl object-cover shadow-sm group-hover:scale-105 transition-transform" />
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-gray-900 group-hover:text-orange-600 transition-colors">{dish.name}</h4>
                      <span className="font-black text-orange-600">₹{dish.price}</span>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2 mb-3 leading-relaxed">{dish.description}</p>
                    <button 
                      onClick={() => onAddToCart(dish, restaurant)}
                      className="text-[10px] font-black uppercase tracking-widest bg-white text-orange-600 border border-orange-200 px-4 py-2 rounded-xl hover:bg-orange-600 hover:text-white hover:border-orange-600 transition-all active:scale-95 shadow-sm"
                    >
                      + Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default MenuOverlay;
