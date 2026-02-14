
import React, { useState } from 'react';
import { User } from '../types';

interface OrderRecord {
  id: number;
  restaurantName: string;
  total: number;
  date: string;
  status: string;
  items: number;
}

interface AccountOverlayProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'profile' | 'orders' | 'settings';
  orderHistory: OrderRecord[];
}

const AccountOverlay: React.FC<AccountOverlayProps> = ({ user, isOpen, onClose, initialTab = 'profile', orderHistory }) => {
  const [activeTab, setActiveTab] = useState(initialTab);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row h-[600px] animate-in zoom-in-95 duration-200">
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-gray-50 border-r border-gray-100 p-8 flex flex-col">
          <div className="flex items-center gap-4 mb-10">
            <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-2xl shadow-md" />
            <div className="min-w-0">
              <h3 className="font-bold text-gray-900 truncate">{user.name.split(' ')[0]}</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Premium Member</p>
            </div>
          </div>

          <nav className="space-y-2 flex-1">
            {[
              { id: 'profile', label: 'My Profile', icon: '👤' },
              { id: 'orders', label: 'Order History', icon: '📦' },
              { id: 'settings', label: 'Settings', icon: '⚙️' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all ${
                  activeTab === tab.id 
                    ? 'bg-orange-600 text-white shadow-lg shadow-orange-100' 
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>

          <button 
            onClick={onClose}
            className="mt-auto w-full py-3 text-sm font-bold text-gray-400 hover:text-gray-900 transition-colors"
          >
            Close Window
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 sm:p-12">
          {activeTab === 'profile' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-3xl font-black text-gray-900 mb-8">Personal Details</h2>
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">Full Name</label>
                    <div className="p-4 bg-gray-50 rounded-2xl font-bold text-gray-700 border border-gray-100">{user.name}</div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">Email</label>
                    <div className="p-4 bg-gray-50 rounded-2xl font-bold text-gray-700 border border-gray-100">{user.email}</div>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">Saved Address</label>
                  <div className="p-4 bg-gray-50 rounded-2xl font-bold text-gray-700 border border-gray-100 leading-relaxed">
                    {user.address || 'No address saved yet.'}
                  </div>
                </div>
                <button className="bg-gray-900 text-white font-bold px-8 py-3 rounded-xl hover:bg-gray-800 transition-colors text-sm">
                  Edit Profile
                </button>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-3xl font-black text-gray-900 mb-8">My Orders</h2>
              {orderHistory.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-[2.5rem] border-2 border-dashed border-gray-100">
                  <span className="text-4xl mb-4 block">🥡</span>
                  <p className="font-bold text-gray-400">You haven't ordered anything yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orderHistory.map((order) => (
                    <div key={order.id} className="p-6 bg-white border border-gray-100 rounded-3xl hover:shadow-xl hover:shadow-gray-100 transition-all group">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-black text-gray-900">{order.restaurantName}</h4>
                          <p className="text-xs text-gray-400 font-medium">{order.date}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-gray-900 text-lg">₹{order.total.toFixed(2)}</p>
                          <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                            order.status === 'Delivered' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                        <span className="text-xs font-bold text-gray-500">{order.items} items ordered</span>
                        <button className="text-xs font-bold text-orange-600 hover:underline">Reorder</button>
                      </div>
                    </div>
                  )).reverse()}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-3xl font-black text-gray-900 mb-8">App Settings</h2>
              <div className="space-y-6">
                {[
                  { label: 'Push Notifications', desc: 'Get updates about your order status' },
                  { label: 'Email Marketing', desc: 'Receive daily deals and newsletters' },
                  { label: 'Privacy Mode', desc: 'Hide order history from public profile' },
                ].map((setting, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{setting.label}</p>
                      <p className="text-[10px] text-gray-400 font-medium">{setting.desc}</p>
                    </div>
                    <div className="w-12 h-6 bg-orange-600 rounded-full relative cursor-pointer shadow-inner">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                    </div>
                  </div>
                ))}
                
                <div className="pt-6">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Danger Zone</h4>
                  <button className="text-red-500 font-bold text-sm hover:underline">Deactivate Account</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountOverlay;
