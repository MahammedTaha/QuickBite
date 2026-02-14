
import React, { useState, useEffect } from 'react';
import { CartItem } from '../types';
import { apiService } from '../services/apiService';

type PaymentMethod = 'card' | 'upi' | 'apple_pay' | 'google_pay' | 'net_banking';

interface CheckoutOverlayProps {
  items: CartItem[];
  total: number;
  onClose: () => void;
  onOrderSuccess: (orderId: number, restaurantName: string) => void;
  initialAddress?: string;
}

const UPILogo = () => (
  <svg viewBox="0 0 100 40" className="h-5 w-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12.4 20.3L6.1 26.6L0 20.3H4.1L8.3 16.1L12.4 20.3Z" fill="#F15A24"/>
    <path d="M12.4 20.3L18.7 26.6L24.8 20.3H20.7L16.5 16.1L12.4 20.3Z" fill="#0072BC"/>
    <text x="32" y="26" fill="#4D4D4D" style={{ font: 'bold 18px Arial' }}>UPI</text>
  </svg>
);

const ApplePayLogo = () => (
  <svg viewBox="0 0 100 40" className="h-6 w-auto" fill="currentColor">
    <path d="M13.2 16.2c0-3.3 2.7-5 2.8-5.1-1.5-2.2-3.9-2.5-4.8-2.6-2.1-.2-4.1 1.2-5.1 1.2-1.1 0-2.7-1.2-4.4-1.2-2.3 0-4.4 1.3-5.5 3.3-2.4 4.1-.6 10.2 1.7 13.5 1.1 1.6 2.5 3.4 4.2 3.3 1.6-.1 2.3-1 4.2-1 1.9 0 2.5 1 4.2 1 1.7 0 2.9-1.6 4-3.1 1.2-1.8 1.7-3.5 1.8-3.6 0 0-3.1-1.2-3.1-4.7zM11.5 5.7c.9-1.1 1.6-2.7 1.4-4.2-1.3.1-2.9.9-3.8 2-.8.9-1.5 2.6-1.3 4 1.5.1 2.9-.8 3.7-1.8z" />
    <text x="25" y="24" style={{ font: '600 20px -apple-system, BlinkMacSystemFont, Segoe UI' }}>Pay</text>
  </svg>
);

const NetBankingIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6 text-gray-700" fill="none" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10zm3 3v5m5-5v5m5-5v5" />
  </svg>
);

const CardIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6 text-gray-700" fill="none" stroke="currentColor">
    <rect x="2" y="5" width="20" height="14" rx="2" strokeWidth={2} />
    <path d="M2 10h20" strokeWidth={2} strokeLinecap="round" />
    <path d="M6 15h2" strokeWidth={2} strokeLinecap="round" />
  </svg>
);

const CheckoutOverlay: React.FC<CheckoutOverlayProps> = ({ items, total, onClose, onOrderSuccess, initialAddress = '' }) => {
  const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');
  const [address, setAddress] = useState(initialAddress);
  const [isLocating, setIsLocating] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('card');
  
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [upiId, setUpiId] = useState('');
  
  const deliveryFee = 25.00;
  const grandTotal = total + deliveryFee;

  useEffect(() => {
    if (initialAddress) {
      setAddress(initialAddress);
    }
  }, [initialAddress]);

  const handleGetLocation = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setAddress(`${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)} (Current Location)`);
        setIsLocating(false);
      }, () => {
        setIsLocating(false);
        alert("Could not get location. Please type manually.");
      });
    }
  };

  const validatePayment = () => {
    if (selectedMethod === 'card') {
      if (cardDetails.number.length < 16) return "Please enter a valid card number";
      if (!cardDetails.expiry.includes('/')) return "Please enter expiry in MM/YY format";
      if (cardDetails.cvv.length < 3) return "Please enter a valid CVV";
      if (!cardDetails.name) return "Please enter the name on the card";
    } else if (selectedMethod === 'upi') {
      if (!upiId.includes('@')) return "Please enter a valid UPI ID (e.g., user@bank)";
    }
    return null;
  };

  const handlePlaceOrder = async () => {
    if (!address) {
      alert("Please provide a delivery address");
      return;
    }

    const paymentError = validatePayment();
    if (paymentError) {
      alert(paymentError);
      return;
    }
    
    setStep('processing');
    
    const result = await apiService.placeOrder({
      restaurantId: items[0].restaurantId,
      total: grandTotal,
      address: address,
      items: items
    });

    if (result.success) {
      setTimeout(() => {
        setStep('success');
        onOrderSuccess(result.orderId || 0, items[0].restaurantName);
      }, 2000);
    } else {
      alert("Something went wrong with the payment gateway. Please try again.");
      setStep('details');
    }
  };

  if (step === 'processing') {
    return (
      <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center p-6">
        <div className="w-24 h-24 mb-8 relative">
          <div className="absolute inset-0 border-4 border-orange-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-orange-600 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2 font-mono uppercase tracking-widest animate-pulse">
          {selectedMethod === 'card' ? 'Verifying Card...' : 
           selectedMethod === 'upi' ? 'Waiting for UPI App...' : 
           'Authorizing Payment...'}
        </h2>
        <p className="text-gray-500 text-center max-w-xs font-medium">
          Securely processing ₹{grandTotal.toFixed(2)} via {selectedMethod.replace('_', ' ').toUpperCase()}
        </p>
        <div className="mt-8 flex items-center gap-2 text-xs text-gray-400 font-bold uppercase tracking-widest">
          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.548 4.708a1 1 0 00-1.428-1.414L9 10.586 7.714 9.293a1 1 0 00-1.428 1.414l2 2a1 1 0 001.428 0l4-4z" clipRule="evenodd" />
          </svg>
          PCI-DSS Compliant Gateway
        </div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center p-6 overflow-y-auto">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6 animate-bounce">
          <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">Order Confirmed!</h2>
        <p className="text-gray-500 mb-8 text-center max-w-xs">Your meal is being prepared. We'll show you real-time updates on the home screen.</p>
        
        <button 
          onClick={onClose}
          className="bg-orange-600 text-white font-bold px-12 py-4 rounded-2xl hover:bg-orange-700 transition-all shadow-lg shadow-orange-100 active:scale-95"
        >
          Track My Order
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-gray-50 flex flex-col overflow-y-auto">
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0">
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <h2 className="text-xl font-bold">Secure Checkout</h2>
        <div className="w-10"></div>
      </div>

      <div className="max-w-6xl mx-auto w-full p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <svg className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                Delivery Address
              </h3>
              <button 
                onClick={handleGetLocation}
                className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
                disabled={isLocating}
              >
                {isLocating ? 'Locating...' : 'Use Current Location'}
              </button>
            </div>
            <textarea 
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="E.g. 123 Gourmet Lane, Foodie City, FC 54321"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 focus:ring-2 focus:ring-orange-500 outline-none transition-all h-24 resize-none"
            />
          </section>

          <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1" />
              </svg>
              Payment Method
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {[
                { id: 'card', label: 'Credit / Debit Card', Icon: CardIcon },
                { id: 'upi', label: 'UPI / GPay / PhonePe', Icon: UPILogo },
                { id: 'apple_pay', label: 'Apple Pay', Icon: ApplePayLogo },
                { id: 'net_banking', label: 'Net Banking', Icon: NetBankingIcon },
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id as PaymentMethod)}
                  className={`flex items-center justify-between p-4 h-20 rounded-2xl border-2 transition-all ${
                    selectedMethod === method.id 
                    ? 'border-orange-600 bg-orange-50 shadow-md' 
                    : 'border-gray-100 hover:border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <method.Icon />
                    <span className={`font-bold text-sm ${selectedMethod === method.id ? 'text-orange-950' : 'text-gray-600'}`}>
                      {method.label}
                    </span>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    selectedMethod === method.id ? 'border-orange-600 bg-orange-600' : 'border-gray-200'
                  }`}>
                    {selectedMethod === method.id && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
                  </div>
                </button>
              ))}
            </div>

            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
              {selectedMethod === 'card' && (
                <div className="space-y-4 p-5 bg-gray-50 rounded-[2rem] border border-gray-100">
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Card Number" 
                      maxLength={16}
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({...cardDetails, number: e.target.value.replace(/\D/g, '')})}
                      className="w-full bg-white border border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1">
                      <div className="px-1 bg-gray-100 rounded text-[8px] font-bold text-gray-500 border">VISA</div>
                      <div className="px-1 bg-gray-100 rounded text-[8px] font-bold text-gray-500 border">MC</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input 
                      type="text" 
                      placeholder="MM/YY" 
                      maxLength={5}
                      value={cardDetails.expiry}
                      onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                      className="w-full bg-white border border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                    />
                    <input 
                      type="password" 
                      placeholder="CVV" 
                      maxLength={3}
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value.replace(/\D/g, '')})}
                      className="w-full bg-white border border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                    />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Name on Card" 
                    value={cardDetails.name}
                    onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})}
                    className="w-full bg-white border border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                  />
                </div>
              )}

              {selectedMethod === 'upi' && (
                <div className="p-5 bg-gray-50 rounded-[2rem] border border-gray-100 space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                    <UPILogo />
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Secure Transfer</p>
                  </div>
                  <input 
                    type="text" 
                    placeholder="Enter UPI ID (e.g., username@bank)" 
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-orange-500 outline-none transition-all font-medium"
                  />
                </div>
              )}

              {selectedMethod === 'apple_pay' && (
                <div className="p-10 bg-gray-50 rounded-[2rem] border border-gray-100 flex flex-col items-center justify-center text-center">
                  <ApplePayLogo />
                  <p className="text-xs text-gray-500 mt-4 max-w-xs font-medium">Use FaceID or TouchID to confirm your payment securely.</p>
                </div>
              )}

              {selectedMethod === 'net_banking' && (
                <div className="p-5 bg-gray-50 rounded-[2rem] border border-gray-100 space-y-3">
                   <div className="flex items-center gap-2 mb-2">
                     <NetBankingIcon />
                     <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Select Primary Bank</span>
                   </div>
                  <select className="w-full bg-white border border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-orange-500 outline-none transition-all font-bold text-sm appearance-none">
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>SBI</option>
                    <option>Axis Bank</option>
                    <option>Other Banks</option>
                  </select>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-24">
            <h3 className="text-lg font-bold mb-6">Summary</h3>
            <div className="space-y-4 mb-6">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 font-medium">{item.quantity}x {item.name}</span>
                  <span className="font-bold">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            
            <div className="border-t border-dashed pt-4 space-y-3">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500 font-bold text-orange-600">
                <span>Delivery Fee</span>
                <span>₹{deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-black text-gray-900 pt-3 border-t">
                <span>Total</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={handlePlaceOrder}
              className="w-full bg-gray-900 hover:bg-black text-white font-bold py-5 rounded-2xl mt-8 shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3"
            >
              Confirm & Pay ₹{grandTotal.toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutOverlay;
