
import React, { useState } from 'react';
import { apiService } from '../services/apiService';
import { User } from '../types';

interface LoginOverlayProps {
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  forceOpen?: boolean;
}

const LoginOverlay: React.FC<LoginOverlayProps> = ({ onClose, onLoginSuccess, forceOpen = false }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      let user;
      if (mode === 'login') {
        user = await apiService.login(email, password);
      } else {
        user = await apiService.signup(name, email, password);
      }
      onLoginSuccess(user);
      onClose();
    } catch (error) {
      alert("Error: " + (error instanceof Error ? error.message : "Authentication failed"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`fixed inset-0 z-[110] flex items-center justify-center p-4 ${forceOpen ? 'bg-orange-50' : ''}`}>
      {!forceOpen && <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={onClose} />}
      
      <div className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-8 sm:p-12">
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-orange-600 rounded-2xl flex items-center justify-center text-white font-black text-3xl shadow-xl shadow-orange-200 mx-auto mb-6">
              Q
            </div>
            <h2 className="text-3xl font-black text-gray-900 mb-2">
              {mode === 'login' ? 'Welcome Back' : 'Join QuickBite'}
            </h2>
            <p className="text-gray-500 font-medium">
              {mode === 'login' ? 'Your premium portal awaits.' : 'The best services in your city, delivered fast.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="relative">
                <input
                  required
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                />
              </div>
            )}
            
            <div className="relative">
              <input
                required
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
              />
            </div>

            <div className="relative">
              <input
                required
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
              />
            </div>

            <button
              disabled={isLoading}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-orange-100 transition-all active:scale-95 disabled:opacity-50 mt-4"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </div>
              ) : (
                mode === 'login' ? 'Sign In' : 'Create Account'
              )}
            </button>
          </form>

          <p className="mt-10 text-center text-sm font-medium text-gray-500">
            {mode === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
            <button
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="text-orange-600 font-bold hover:underline"
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginOverlay;
