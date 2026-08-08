import React from 'react';
import { useStore } from '../store/useStore';
import { Trash2, Plus, Minus, ArrowRight, CreditCard } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export function Cart() {
  const { cart, currency, updateQuantity, removeFromCart, clearCart } = useStore();
  const navigate = useNavigate();

  const getCurrencySymbol = (curr: string) => {
    const map: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', INR: '₹', NPR: '₨' };
    return map[curr] || '$';
  };

  const getRate = (curr: string) => {
    const rates: Record<string, number> = { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.12, NPR: 133.4 };
    return rates[curr] || 1;
  };

  const formatPrice = (price: number) => {
    return `${getCurrencySymbol(currency)}${(price * getRate(currency)).toFixed(2)}`;
  };

  const subtotal = cart.reduce((acc, item) => acc + ((item.product.salePrice || item.product.price) * item.quantity), 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    navigate('/checkout');
  };


  return (
    <div className="pt-32 pb-24 min-h-screen px-4 md:px-8 max-w-6xl mx-auto relative z-10">
      
      <h1 className="text-4xl font-black text-white glow-text mb-8">YOUR CART</h1>

      {cart.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-white/5">
          <div className="text-6xl mb-6">🛒</div>
          <h2 className="text-2xl font-bold text-white mb-4">Your cart is empty</h2>
          <p className="text-zinc-400 mb-8 max-w-md mx-auto">Looks like you haven't added anything to your cart yet. Browse the store to find amazing perks!</p>
          <Link to="/shop" className="inline-block bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-[0_0_15px_rgba(168,85,247,0.3)]">
            Back to Store
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map(item => (
              <div key={item.product.id} className="glass-panel p-4 md:p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center gap-6">
                
                {item.product.image ? (
                  <img onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/150?text=No+Image"; }} src={item.product.image} alt={item.product.name} className="w-24 h-24 rounded-xl object-cover bg-black/40" />
                ) : (
                  <div className="w-24 h-24 rounded-xl bg-purple-900/40 border border-purple-500/30 flex items-center justify-center text-3xl">💎</div>
                )}
                
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-xl font-bold text-white mb-1">{item.product.name}</h3>
                  <div className="text-purple-400 font-bold font-mono">{formatPrice(item.product.salePrice || item.product.price)}</div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-black/40 rounded-lg p-1 border border-white/10">
                    <button 
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <div className="w-8 text-center font-bold text-white">{item.quantity}</div>
                    <button 
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-3 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
            
            <div className="flex justify-end">
              <button 
                onClick={clearCart}
                className="text-sm text-zinc-500 hover:text-red-400 font-medium transition-colors"
              >
                Clear Cart
              </button>
            </div>
          </div>
          
          {/* Checkout Summary */}
          <div className="lg:col-span-1">
            <div className="glass-panel p-6 rounded-2xl border border-purple-500/20 sticky top-32">
              <h3 className="text-xl font-bold text-white mb-6">Order Summary</h3>
              
              <div className="space-y-4 text-zinc-300 mb-6 border-b border-white/10 pb-6">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-white">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Processing Fee</span>
                  <span className="font-mono text-white">{formatPrice(0)}</span>
                </div>
              </div>
              
              <div className="flex justify-between items-end mb-8">
                <span className="text-white font-bold">Total</span>
                <span className="text-3xl font-black text-purple-400 glow-text">{formatPrice(subtotal)}</span>
              </div>
              
              <button onClick={handleCheckout} className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded-xl transition-all shadow-[0_0_15px_rgba(168,85,247,0.3)] flex items-center justify-center gap-2 group">
                <CreditCard className="w-5 h-5" />
                Checkout Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <p className="text-xs text-zinc-500 text-center mt-4 leading-relaxed">
                By purchasing, you agree to our Terms of Service. Minecraft username will be requested at the next step.
              </p>
            </div>
          </div>
          
        </div>
      )}
    </div>
  );
}
