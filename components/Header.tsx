
import React, { useState } from 'react';
import { User } from '../types';

interface HeaderProps {
  cartCount: number;
  onCartClick: () => void;
  onSearch: (query: string) => void;
  user: User | null;
  onLoginClick: () => void;
  onLogout: () => void;
  onOpenAccount: (tab: 'profile' | 'orders' | 'settings') => void;
  onBackToHub?: () => void;
  currentView?: 'hub' | 'food' | 'stationary';
}

const Header: React.FC<HeaderProps> = ({ 
  cartCount, 
  onCartClick, 
  onSearch, 
  user, 
  onLoginClick, 
  onLogout, 
  onOpenAccount,
  onBackToHub,
  currentView
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div 
          className="flex items-center gap-2 flex-shrink-0 cursor-pointer"
          onClick={onBackToHub}
        >
          <div className="w-9 h-9 bg-orange-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-200">
            Q
          </div>
          <span className="hidden sm:block text-xl font-black tracking-tight text-gray-900">
            QuickBite
          </span>
        </div>

        <div className="flex-1 max-w-md hidden md:block">
          {currentView === 'food' && (
            <div className="relative group animate-in fade-in zoom-in duration-300">
              <input
                type="text"
                placeholder="Crave something..."
                onChange={(e) => onSearch(e.target.value)}
                className="w-full bg-gray-100 border-none rounded-2xl py-2 px-10 focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all outline-none text-sm"
              />
              <svg className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 group-focus-within:text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {currentView !== 'hub' && (
            <button 
              onClick={onBackToHub}
              className="hidden sm:flex items-center gap-1.5 text-gray-500 hover:text-orange-600 transition-colors px-3 py-1.5 rounded-xl hover:bg-gray-50 font-bold text-xs"
            >
              Dashboard
            </button>
          )}
          
          {currentView === 'food' && (
            <button 
              onClick={onCartClick}
              className="relative p-2.5 bg-gray-100 rounded-xl text-gray-700 hover:bg-orange-600 hover:text-white transition-all group"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full border-2 border-white group-hover:scale-110 transition-transform">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {user ? (
            <div className="relative">
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden border-2 border-white shadow-sm flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
              >
                <img src={user.avatar} alt={user.name} />
              </button>
              
              {showProfileMenu && (
                <>
                  <div className="fixed inset-0 z-[-1]" onClick={() => setShowProfileMenu(false)} />
                  <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 p-2 animate-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 mb-2 border-b border-gray-50">
                      <p className="text-sm font-bold text-gray-900 truncate">{user.name}</p>
                      <p className="text-[10px] text-gray-500 truncate">{user.email}</p>
                    </div>
                    <button 
                      onClick={() => { onOpenAccount('profile'); setShowProfileMenu(false); }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors font-medium"
                    >
                      Profile
                    </button>
                    <button 
                      onClick={() => { onOpenAccount('orders'); setShowProfileMenu(false); }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors font-medium"
                    >
                      My Orders
                    </button>
                    <button 
                      onClick={() => { onOpenAccount('settings'); setShowProfileMenu(false); }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors font-medium"
                    >
                      Settings
                    </button>
                    <div className="border-t border-gray-50 my-2" />
                    <button 
                      onClick={() => {
                        onLogout();
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors font-bold"
                    >
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button 
              onClick={onLoginClick}
              className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg shadow-orange-100 transition-all active:scale-95 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
