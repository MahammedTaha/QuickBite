
import React, { useState, useMemo, useEffect } from 'react';
import Header from './components/Header';
import RestaurantCard from './components/RestaurantCard';
import MenuOverlay from './components/MenuOverlay';
import CartSidebar from './components/CartSidebar';
import CheckoutOverlay from './components/CheckoutOverlay';
import LoginOverlay from './components/LoginOverlay';
import AccountOverlay from './components/AccountOverlay';
import ActiveOrderTracker from './components/ActiveOrderTracker';
import RestaurantSkeleton from './components/RestaurantSkeleton';
import AIChat from './components/AIChat';
import DashboardHub from './components/DashboardHub';
import { CATEGORY_ICONS } from './constants';
import { apiService } from './services/apiService';
import { Restaurant, CartItem, Dish, User } from './types';

const Footer: React.FC = () => (
  <footer className="bg-white border-t border-gray-100 pt-16 pb-8 mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center text-white font-bold">Q</div>
            <span className="text-lg font-bold">QuickBite</span>
          </div>
          <p className="text-gray-500 text-sm max-w-xs mb-6 font-medium">
            Premium delivery from your local favorites. Real data. Real fast.
          </p>
        </div>
        <div>
          <h4 className="font-bold mb-4 text-xs uppercase tracking-[0.2em] text-gray-400">Resources</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="hover:text-orange-600 cursor-pointer transition-colors">Help Center</li>
            <li className="hover:text-orange-600 cursor-pointer transition-colors">Privacy Policy</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4 text-xs uppercase tracking-[0.2em] text-gray-400">Connect</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="hover:text-orange-600 cursor-pointer transition-colors">Facebook</li>
            <li className="hover:text-orange-600 cursor-pointer transition-colors">Instagram</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">© 2025 QuickBite Technologies Inc.</p>
        <div className="flex gap-4 opacity-50 grayscale hover:grayscale-0 transition-all cursor-pointer">
          <img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="App Store" className="h-6" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Play Store" className="h-6" />
        </div>
      </div>
    </div>
  </footer>
);

const App: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBackendOnline, setIsBackendOnline] = useState<boolean | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [accountTab, setAccountTab] = useState<'profile' | 'orders' | 'settings'>('profile');
  
  // App Navigation State
  const [currentView, setCurrentView] = useState<'hub' | 'food' | 'stationary'>('hub');
  
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('qb_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeOrder, setActiveOrder] = useState<{ id: number; restaurantName: string } | null>(null);
  const [orderHistory, setOrderHistory] = useState<any[]>(() => {
    const saved = localStorage.getItem('qb_orders');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const initApp = async () => {
      setIsLoading(true);
      const online = await apiService.checkConnection();
      setIsBackendOnline(online);
      
      const data = await apiService.getRestaurants();
      setRestaurants(data);
      setIsLoading(false);
    };
    initApp();

    const interval = setInterval(async () => {
      const online = await apiService.checkConnection();
      setIsBackendOnline(online);
    }, 15000);
    
    return () => clearInterval(interval);
  }, []);

  const dynamicCategories = useMemo(() => {
    const cats = new Set<string>();
    restaurants.forEach(res => {
      res.categories.forEach(c => cats.add(c));
    });
    return Array.from(cats).sort();
  }, [restaurants]);

  // Fix: Added cartTotal calculation using useMemo to solve "Cannot find name 'cartTotal'" error
  const cartTotal = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cartItems]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('qb_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('qb_user');
      setCurrentView('hub'); // Reset to hub on logout
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('qb_orders', JSON.stringify(orderHistory));
  }, [orderHistory]);

  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((res) => {
      const matchesSearch = res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          res.categories.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = !selectedCategory || res.categories.includes(selectedCategory);
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory, restaurants]);

  const handleAddToCart = (dish: Dish, restaurant: Restaurant) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === dish.id);
      if (existing) {
        return prev.map(item => item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...dish, restaurantId: restaurant.id, restaurantName: restaurant.name, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handleOrderSuccess = (orderId: number, restaurantName: string) => {
    // Fix: Using the calculated cartTotal for consistent pricing
    const totalWithFee = cartTotal + 25.00;
    const newOrder = {
      id: orderId,
      restaurantName,
      total: totalWithFee,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      status: 'In Progress',
      items: cartItems.length
    };
    
    setOrderHistory(prev => [...prev, newOrder]);
    setCartItems([]);
    setActiveOrder({ id: orderId, restaurantName });
  };

  // If not logged in, show login page only
  if (!user) {
    return <LoginOverlay onClose={() => {}} onLoginSuccess={setUser} forceOpen={true} />;
  }

  // View logic
  return (
    <div className="min-h-screen bg-white selection:bg-orange-100 selection:text-orange-900">
      {/* Network Status Bar */}
      <div className={`transition-all duration-500 overflow-hidden ${isBackendOnline === false ? 'h-6' : 'h-0'}`}>
        <div className="bg-red-500 text-white text-[10px] font-black py-1 px-4 flex justify-center items-center gap-2 uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
          Disconnected from Database
        </div>
      </div>

      <Header 
        cartCount={cartItems.reduce((acc, curr) => acc + curr.quantity, 0)} 
        onCartClick={() => setIsCartOpen(true)}
        onSearch={setSearchQuery}
        user={user}
        onLoginClick={() => {}} // User is already logged in
        onLogout={() => { setUser(null); setOrderHistory([]); }}
        onOpenAccount={(tab) => { setAccountTab(tab); setIsAccountOpen(true); }}
        onBackToHub={() => setCurrentView('hub')}
        currentView={currentView}
      />

      {currentView === 'hub' ? (
        <DashboardHub onSelect={(v) => setCurrentView(v)} />
      ) : currentView === 'food' ? (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
          {/* Hero Section */}
          <div className="relative rounded-[2.5rem] overflow-hidden mb-16 h-[32rem] shadow-2xl group border border-gray-100">
            <img 
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=1200" 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[4000ms]"
              alt="Premium Food"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent flex flex-col justify-end p-10 sm:p-20 text-white">
              <h1 className="text-6xl sm:text-8xl font-black max-w-3xl mb-8 leading-[0.9] tracking-tighter">
                Real Food. <br/> <span className="text-orange-500 italic">Live Data.</span>
              </h1>
              <p className="text-gray-300 max-w-lg mb-10 text-xl font-medium opacity-90 leading-relaxed">
                Serving only what's available in your local kitchen database right now.
              </p>
              <div className="flex flex-wrap gap-6">
                <button 
                  onClick={() => window.scrollTo({ top: 900, behavior: 'smooth' })}
                  className="bg-orange-600 hover:bg-orange-500 text-white font-black px-12 py-5 rounded-2xl transition-all shadow-xl shadow-orange-900/30 active:scale-95 text-lg"
                >
                  Browse Active Menus
                </button>
              </div>
            </div>
          </div>

          {/* Categories */}
          {dynamicCategories.length > 0 && (
            <section className="mb-20">
              <div className="flex items-end justify-between mb-10">
                <div>
                  <h2 className="text-4xl font-black text-gray-900 leading-none mb-3">Live Selection</h2>
                  <p className="text-gray-500 font-semibold text-lg">Filtered from current inventory</p>
                </div>
              </div>
              <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-8 -mx-4 px-4 sm:mx-0 sm:px-0">
                <button 
                  onClick={() => setSelectedCategory(null)}
                  className={`flex-shrink-0 px-8 py-4 rounded-2xl font-black text-sm transition-all border-2 ${
                    !selectedCategory 
                      ? 'bg-gray-900 text-white border-gray-900 shadow-xl' 
                      : 'bg-white text-gray-500 border-gray-100 hover:border-orange-100 hover:text-orange-600'
                  }`}
                >
                  All Menus
                </button>
                {dynamicCategories.map((catName) => (
                  <button
                    key={catName}
                    onClick={() => setSelectedCategory(catName)}
                    className={`flex-shrink-0 flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-sm transition-all border-2 ${
                      selectedCategory === catName 
                        ? 'bg-orange-600 text-white border-orange-600 shadow-xl shadow-orange-100' 
                        : 'bg-white text-gray-500 border-gray-100 hover:border-orange-100 hover:text-orange-600'
                    }`}
                  >
                    <span className="text-xl">{CATEGORY_ICONS[catName] || '🍽️'}</span> {catName}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Restaurant Grid */}
          <section className="mb-24">
            <div className="flex items-center gap-6 mb-12">
              <h2 className="text-4xl font-black text-gray-900 leading-none flex-shrink-0">
                {searchQuery ? 'Search Results' : 'Kitchen Spotlight'}
              </h2>
              <div className="h-[2px] flex-1 bg-gray-100 rounded-full" />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => <RestaurantSkeleton key={i} />)
              ) : filteredRestaurants.length > 0 ? (
                filteredRestaurants.map((res) => (
                  <RestaurantCard key={res.id} restaurant={res} onClick={() => setSelectedRestaurant(res)} />
                ))
              ) : (
                <div className="col-span-full py-32 px-10 text-center bg-gray-50 rounded-[4rem] border-2 border-dashed border-gray-200">
                  <div className="w-24 h-24 bg-white shadow-sm rounded-full flex items-center justify-center mx-auto mb-8 text-4xl">
                    {isBackendOnline ? '📭' : '🔌'}
                  </div>
                  <h3 className="text-3xl font-black text-gray-900 mb-4">
                    {isBackendOnline ? 'Database is Empty' : 'Connection Required'}
                  </h3>
                </div>
              )}
            </div>
          </section>
        </main>
      ) : (
        <main className="max-w-7xl mx-auto px-4 py-20 text-center animate-fade-in">
          <div className="bg-gray-50 rounded-[3rem] p-20 border-2 border-dashed border-gray-200">
             <div className="text-6xl mb-6">✏️</div>
             <h2 className="text-4xl font-black mb-4">Stationary Page</h2>
             <p className="text-gray-500 text-xl font-medium">Coming soon! Your office supplies, delivered.</p>
             <button 
               onClick={() => setCurrentView('hub')}
               className="mt-8 bg-gray-900 text-white font-bold px-8 py-3 rounded-2xl"
             >
               Go Back
             </button>
          </div>
        </main>
      )}

      <Footer />
      {currentView === 'food' && <AIChat restaurants={restaurants} />}

      {activeOrder && (
        <ActiveOrderTracker 
          restaurantName={activeOrder.restaurantName} 
          onClear={() => {
            setOrderHistory(prev => prev.map(o => o.id === activeOrder.id ? { ...o, status: 'Delivered' } : o));
            setActiveOrder(null);
          }} 
        />
      )}

      {selectedRestaurant && (
        <MenuOverlay 
          restaurant={selectedRestaurant} 
          onClose={() => setSelectedRestaurant(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartSidebar 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onProceedToCheckout={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }}
      />

      {isCheckoutOpen && (
        <CheckoutOverlay 
          items={cartItems}
          total={cartTotal}
          onClose={() => setIsCheckoutOpen(false)}
          onOrderSuccess={handleOrderSuccess}
          initialAddress={user?.address || ''}
        />
      )}

      {user && isAccountOpen && <AccountOverlay user={user} isOpen={isAccountOpen} onClose={() => setIsAccountOpen(false)} initialTab={accountTab} orderHistory={orderHistory} />}
    </div>
  );
};

export default App;
