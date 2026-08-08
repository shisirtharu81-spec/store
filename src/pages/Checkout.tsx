import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, CreditCard, ChevronRight, Loader2, QrCode } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export function Checkout() {
  const { cart, currency, paymentMethods, clearCart, servers } = useStore();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState(localStorage.getItem('mc_username') || '');
  const [country, setCountry] = useState('IN');
  const [methodId, setMethodId] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [paymentMethodInfo, setPaymentMethodInfo] = useState<any>(null);
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentScreenshot, setPaymentScreenshot] = useState('');

  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState<any>(null);
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    if (cart.length === 0 && !order) {
      navigate('/cart');
    }
  }, [cart, order, navigate]);

  const applyCoupon = async () => {
    setCouponError('');
    if (!couponCode.trim()) return;
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode })
      });
      const data = await res.json();
      if (res.ok) {
        setCouponApplied(data);
      } else {
        setCouponError(data.error);
        setCouponApplied(null);
      }
    } catch (e) {
      setCouponError('Failed to apply coupon');
    }
  };

  const getRate = (curr: string) => {
    const rates: Record<string, number> = { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.12, NPR: 133.4 };
    return rates[curr] || 1;
  };
  
  const formatPrice = (price: number, cur: string = currency) => {
    const map: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', INR: '₹', NPR: '₨' };
    const sym = map[cur] || '$';
    return `${sym}${(price * getRate(cur)).toFixed(2)}`;
  };

  const product = cart[0]?.product;
  const serverName = product ? (servers.find(s => s.id === product.serverId)?.name || 'Unknown') : '';
  const finalCurrency = paymentMethods.find(m => m.id === methodId)?.currency || currency;
  
  let basePrice = product ? (product.salePrice || product.price) : 0;
  let discountAmount = 0;
  
  if (couponApplied) {
    if (couponApplied.type === 'PERCENTAGE') {
      discountAmount = basePrice * (couponApplied.value / 100);
    } else {
      discountAmount = couponApplied.value;
    }
  }
  
  const discountedPrice = Math.max(0, basePrice - discountAmount);
  const finalPrice = product ? formatPrice(discountedPrice, finalCurrency) : '';
  const originalPriceFormat = product ? formatPrice(basePrice, finalCurrency) : '';

  const handleNext = () => {
    if (step === 1) {
      if (!username.trim() || username.trim().length < 3) {
        alert("Please enter a valid Minecraft username.");
        return;
      }
      localStorage.setItem('mc_username', username.trim());
      setStep(2);
    } else if (step === 2) {
      if (!country) return;
      // Reset method if country changed
      setMethodId('');
      setStep(3);
    } else if (step === 3) {
      if (!methodId) {
        alert("Please select a payment method.");
        return;
      }
      createPendingOrder();
    }
  };

  const createPendingOrder = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/checkout/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          minecraftUsername: username.trim(),
          country,
          methodId,
          couponCode: couponApplied ? couponApplied.code : undefined
        })
      });
      const data = await res.json();
      if (res.ok) {
        setOrder(data.order);
        setPaymentMethodInfo(data.method);
        clearCart();
        setStep(4);
      } else {
        alert(data.error || 'Checkout failed');
      }
    } catch (e) {
      alert('Failed to connect');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPayment = async () => {
    if (!paymentRef.trim() && !paymentScreenshot) {
      alert('Please provide a payment reference number or screenshot');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/checkout/${order.id}/submit-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentReference: paymentRef, paymentScreenshot })
      });
      const data = await res.json();
      if (res.ok) {
        setOrder(data.order);
        setStep(5);
      } else {
        alert(data.error);
      }
    } catch (e) {
      alert('Failed to submit payment');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (step === 5 && order) {
      interval = setInterval(async () => {
        try {
          const res = await fetch(`/api/orders/${order.id}`);
          if (res.ok) {
            const data = await res.json();
            setOrder(data);
            if (data.status === 'PAYMENT_ACCEPTED' || data.status === 'DELIVERY_PENDING' || data.status === 'DELIVERED' || data.status === 'DELIVERY_FAILED' || data.status === 'PAYMENT_REJECTED') {
              setStep(6);
            }
          }
        } catch (e) {
          console.error(e);
        }
      }, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, order?.id]);

  if (!product && !order) return null;

  const renderProgress = () => (
    <div className="flex items-center justify-between mb-8 relative">
      <div className="absolute top-1/2 left-0 right-0 h-1 bg-white/10 -translate-y-1/2 z-0 rounded-full" />
      <div className="absolute top-1/2 left-0 h-1 bg-purple-600 -translate-y-1/2 z-0 rounded-full transition-all duration-500" style={{ width: `${(step - 1) * 20}%` }} />
      
      {[1, 2, 3, 4, 5, 6].map(s => (
        <div key={s} className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center relative z-10 transition-colors duration-300 font-bold text-sm",
          step >= s ? "bg-purple-600 text-white shadow-[0_0_10px_rgba(168,85,247,0.5)]" : "bg-black/60 text-zinc-500 border border-white/10"
        )}>
          {step > s ? <Check className="w-4 h-4" /> : s}
        </div>
      ))}
    </div>
  );

  return (
    <div className="pt-32 pb-24 min-h-screen px-4 md:px-8 max-w-4xl mx-auto relative z-10">
      
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Main Content */}
        <div className="flex-1 glass-panel p-8 rounded-3xl border border-white/10">
          {renderProgress()}

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-2xl font-bold text-white mb-2">Minecraft Username</h2>
                <p className="text-zinc-400 mb-6">Enter the username that will receive the package.</p>
                
                <input 
                  type="text" 
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter your Minecraft username"
                  className="w-full bg-black/40 border border-white/10 text-white rounded-xl py-4 px-4 focus:outline-none focus:border-purple-500/50 text-lg mb-8"
                  autoFocus
                />
                
                <button 
                  onClick={handleNext}
                  className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]"
                >
                  Continue <ChevronRight className="w-5 h-5" />
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <button onClick={() => setStep(1)} className="text-zinc-500 hover:text-white flex items-center gap-1 mb-4 transition-colors"><ArrowLeft className="w-4 h-4"/> Back</button>
                <h2 className="text-2xl font-bold text-white mb-2">Country / Region</h2>
                <p className="text-zinc-400 mb-6">Select your region to see available payment methods.</p>
                
                <div className="grid grid-cols-2 gap-4 mb-8">
                  <button 
                    onClick={() => setCountry('IN')}
                    className={cn(
                      "p-6 rounded-xl border flex flex-col items-center gap-2 transition-all",
                      country === 'IN' ? "bg-purple-600/20 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.3)]" : "bg-black/40 border-white/10 hover:bg-white/5"
                    )}
                  >
                    <span className="text-4xl">🇮🇳</span>
                    <span className="font-bold text-white">India</span>
                  </button>
                  <button 
                    onClick={() => setCountry('NP')}
                    className={cn(
                      "p-6 rounded-xl border flex flex-col items-center gap-2 transition-all",
                      country === 'NP' ? "bg-purple-600/20 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.3)]" : "bg-black/40 border-white/10 hover:bg-white/5"
                    )}
                  >
                    <span className="text-4xl">🇳🇵</span>
                    <span className="font-bold text-white">Nepal</span>
                  </button>
                </div>

                <button 
                  onClick={handleNext}
                  className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all"
                >
                  Continue <ChevronRight className="w-5 h-5" />
                </button>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <button onClick={() => setStep(2)} className="text-zinc-500 hover:text-white flex items-center gap-1 mb-4 transition-colors"><ArrowLeft className="w-4 h-4"/> Back</button>
                <h2 className="text-2xl font-bold text-white mb-2">Payment Method</h2>
                <p className="text-zinc-400 mb-6">Select how you want to pay.</p>
                
                <div className="space-y-4 mb-8">
                  {paymentMethods.filter(m => m.country === country && m.enabled).map(method => (
                    <button
                      key={method.id}
                      onClick={() => setMethodId(method.id)}
                      className={cn(
                        "w-full flex items-center p-4 rounded-xl border transition-all text-left",
                        methodId === method.id 
                          ? "bg-purple-600/20 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.3)]" 
                          : "bg-black/40 border-white/10 hover:bg-white/5"
                      )}
                    >
                      <div className="w-12 h-12 bg-black/40 rounded-lg flex items-center justify-center mr-4">
                        <CreditCard className={cn("w-6 h-6", methodId === method.id ? "text-purple-400" : "text-zinc-400")} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-white font-bold">{method.name}</h3>
                        <p className="text-zinc-400 text-sm">{method.currency} Payments</p>
                      </div>
                      {methodId === method.id && <Check className="w-5 h-5 text-purple-400" />}
                    </button>
                  ))}
                  {paymentMethods.filter(m => m.country === country && m.enabled).length === 0 && (
                    <div className="p-6 text-center text-zinc-500 bg-black/40 rounded-xl border border-white/10">
                      No payment methods are currently available for this region.
                    </div>
                  )}
                </div>

                <button 
                  onClick={handleNext}
                  disabled={loading || !methodId}
                  className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Review & Pay <ChevronRight className="w-5 h-5" /></>}
                </button>
              </motion.div>
            )}

            {step === 4 && order && (
              <motion.div key="step4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <div className="text-center mb-6">
                  <h2 className="text-3xl font-black text-white mb-2 glow-text">Complete Your Payment</h2>
                  <p className="text-zinc-400">Please scan the QR code to pay.</p>
                </div>

                <div className="bg-black/60 rounded-2xl border border-purple-500/30 p-6 mb-8 text-center max-w-sm mx-auto shadow-[0_0_30px_rgba(168,85,247,0.1)]">
                  {paymentMethodInfo?.qrImageUrl ? (
                    <img src={paymentMethodInfo.qrImageUrl} alt="Payment QR" className="w-48 h-48 mx-auto mb-6 rounded-xl bg-white p-2" />
                  ) : (
                    <div className="w-48 h-48 mx-auto mb-6 bg-zinc-900 rounded-xl flex items-center justify-center border-2 border-dashed border-white/20">
                      <QrCode className="w-12 h-12 text-zinc-600" />
                    </div>
                  )}
                  
                  <div className="text-sm text-zinc-400 mb-1">Amount to Pay</div>
                  <div className="text-3xl font-bold text-white mb-4">{order.currency} {order.amount}</div>
                  
                  <div className="text-sm text-zinc-400 mb-1">Payment Reference</div>
                  <div className="text-lg font-mono font-bold text-purple-400 bg-purple-500/10 py-2 rounded-lg border border-purple-500/20">{order.orderNumber}</div>
                  
                  {paymentMethodInfo?.accountIdentifier && (
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <div className="text-sm text-zinc-400 mb-1">Send Payment To</div>
                      <div className="text-lg font-bold text-white bg-white/5 py-2 rounded-lg border border-white/10">{paymentMethodInfo.accountIdentifier}</div>
                    </div>
                  )}
                  {paymentMethodInfo?.instructions && (
                    <p className="text-sm text-zinc-400 mt-6 bg-white/5 p-3 rounded-lg text-left">
                      <strong>Instructions:</strong> {paymentMethodInfo.instructions}
                    </p>
                  )}
                </div>

                <div className="bg-black/40 border border-white/10 rounded-2xl p-6 mb-8 max-w-sm mx-auto">
                  <h3 className="text-white font-bold mb-4">Submit Payment Proof</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-zinc-400 mb-1">Payment Reference / UTR</label>
                      <input 
                        type="text" 
                        value={paymentRef}
                        onChange={e => setPaymentRef(e.target.value)}
                        placeholder="e.g. 123456789012"
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-zinc-400 mb-1">Upload Screenshot</label>
                      <div className="flex items-center gap-4">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (e) => setPaymentScreenshot(e.target?.result as string);
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="w-full text-sm text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-500"
                        />
                      </div>
                      {paymentScreenshot && (
                        <div className="mt-4">
                          <img src={paymentScreenshot} alt="Screenshot Preview" className="w-full h-auto rounded-xl border border-white/10 max-h-48 object-cover" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <button 
                  onClick={handleSubmitPayment}
                  disabled={loading}
                  className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>I Have Paid <Check className="w-5 h-5" /></>}
                </button>
              </motion.div>
            )}

            {step === 5 && order && (
              <motion.div key="step5" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="py-8">
                <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(59,130,246,0.4)]">
                  <Check className="w-10 h-10 text-blue-400" />
                </div>
                <h2 className="text-3xl font-black text-white mb-2 text-center glow-text">Payment Submitted</h2>
                <p className="text-zinc-400 mb-8 text-center">Your payment has been successfully submitted and is pending manual verification.</p>
                <div className="bg-black/40 border border-white/10 rounded-2xl p-6 mb-8 max-w-md mx-auto space-y-4">
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-zinc-400">Order Reference</span>
                    <span className="text-purple-400 font-mono font-bold">{order.orderNumber}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-zinc-400">Minecraft Username</span>
                    <span className="text-white font-bold">{order.minecraftUsername}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-zinc-400">Server</span>
                    <span className="text-white font-bold">{servers.find(s => s.id === order.serverId)?.name || 'Unknown'}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-zinc-400">Product</span>
                    <span className="text-white font-bold">{order.productName}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-zinc-400">Amount Paid</span>
                    <span className="text-white font-bold">{order.currency} {order.amount} ({order.paymentMethod})</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-zinc-400">Payment Status</span>
                    <span className="text-blue-400 font-bold uppercase">{order.status.replace('_', ' ')}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2">
                    <span className="text-zinc-400">Discord Ticket</span>
                    <span className="text-yellow-400 font-bold">Pending Creation</span>
                  </div>
                </div>
              </motion.div>
            )}
            
            {step === 6 && order && (
              <motion.div key="step6" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="py-8">
                <div className={cn(
                  "w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(34,197,94,0.4)]",
                  order.status === 'DELIVERED' ? "bg-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.4)]" :
                  order.status.includes('REJECTED') || order.status.includes('FAILED') ? "bg-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.4)]" :
                  "bg-blue-500/20 shadow-[0_0_30px_rgba(59,130,246,0.4)]"
                )}>
                  {order.status === 'DELIVERED' ? <Check className="w-10 h-10 text-green-400" /> :
                   order.status.includes('REJECTED') || order.status.includes('FAILED') ? <span className="text-3xl text-red-400 font-black">X</span> :
                   <Loader2 className="w-10 h-10 text-blue-400 animate-spin" />}
                </div>
                <h2 className="text-3xl font-black text-white mb-2 text-center glow-text">
                  {order.status === 'DELIVERED' ? 'Delivery Successful' :
                   order.status === 'PAYMENT_REJECTED' ? 'Payment Rejected' :
                   order.status === 'DELIVERY_FAILED' ? 'Delivery Failed' :
                   order.status === 'PAYMENT_ACCEPTED' || order.status === 'DELIVERY_PENDING' ? 'Preparing Delivery...' :
                   'Processing...'}
                </h2>
                <p className="text-zinc-400 mb-8 text-center">
                  {order.status === 'DELIVERED' ? 'Thank you for your purchase! Your items have been delivered in-game.' :
                   order.status === 'PAYMENT_REJECTED' ? 'Your payment was rejected by staff. If you believe this is an error, open a support ticket.' :
                   order.status === 'DELIVERY_FAILED' ? 'We could not deliver your items automatically. Staff has been notified.' :
                   'Your payment was accepted and we are running the delivery commands...'}
                </p>
                <div className="bg-black/40 border border-white/10 rounded-2xl p-6 mb-8 max-w-md mx-auto space-y-4">
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-zinc-400">Order Reference</span>
                    <span className="text-purple-400 font-mono font-bold">{order.orderNumber}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-zinc-400">Minecraft Username</span>
                    <span className="text-white font-bold">{order.minecraftUsername}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-zinc-400">Server</span>
                    <span className="text-white font-bold">{servers.find(s => s.id === order.serverId)?.name || 'Unknown'}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-zinc-400">Product</span>
                    <span className="text-white font-bold">{order.productName}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-zinc-400">Status</span>
                    <span className={cn(
                      "font-bold uppercase",
                      order.status === 'DELIVERED' ? "text-green-400" :
                      order.status.includes('FAILED') || order.status.includes('REJECTED') ? "text-red-400" :
                      "text-blue-400"
                    )}>{order.status.replace('_', ' ')}</span>
                  </div>
                  {order.discordTicketId && (
                    <div className="flex justify-between items-center pb-2">
                      <span className="text-zinc-400">Discord Ticket</span>
                      <span className="text-blue-400 font-bold">Created</span>
                    </div>
                  )}
                </div>
                <div className="flex gap-4 justify-center">
                  <button onClick={() => navigate('/shop')} className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold transition-colors">
                    Return to Shop
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <div className="w-full md:w-80 flex-shrink-0">
          <div className="glass-panel p-6 rounded-3xl border border-white/10 sticky top-32">
            <h3 className="text-xl font-bold text-white mb-6">Order Summary</h3>
            
            {product && (
              <div className="mb-6">
                <div className="flex gap-4 mb-4">
                  <div className="w-16 h-16 bg-zinc-900 rounded-xl overflow-hidden shrink-0">
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">💎</div>
                    )}
                  </div>
                  <div>
                    <div className="text-white font-bold">{product.name}</div>
                    <div className="text-purple-400 text-sm mt-1">{serverName}</div>
                    <div className="text-zinc-400 text-xs mt-1">Qty: 1</div>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3 pt-6 border-t border-white/10 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">Minecraft Username</span>
                <span className="text-white font-bold">{username || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Country</span>
                <span className="text-white font-bold">{country === 'IN' ? 'India 🇮🇳' : country === 'NP' ? 'Nepal 🇳🇵' : '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Payment</span>
                <span className="text-white font-bold">{paymentMethods.find(m => m.id === methodId)?.name || '-'}</span>
              </div>
              
              {step <= 3 && !couponApplied && (
                <div className="pt-4 border-t border-white/10">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Coupon Code" 
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value.toUpperCase())}
                      className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white w-full uppercase text-sm"
                    />
                    <button 
                      onClick={applyCoupon}
                      className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-lg text-sm font-bold transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && <div className="text-red-400 text-xs mt-2">{couponError}</div>}
                </div>
              )}

              {couponApplied && (
                <div className="pt-4 border-t border-white/10 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-purple-400 font-bold bg-purple-500/20 px-2 py-1 rounded text-xs">{couponApplied.code} APPLIED</span>
                    {step <= 3 && (
                      <button onClick={() => setCouponApplied(null)} className="text-zinc-500 hover:text-white text-xs underline">Remove</button>
                    )}
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Discount</span>
                    <span>-{couponApplied.type === 'PERCENTAGE' ? `${couponApplied.value}%` : formatPrice(couponApplied.value, finalCurrency)}</span>
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-4 border-t border-white/10 text-lg">
                <span className="text-white font-bold">Total</span>
                <div className="text-right">
                  {couponApplied && <div className="text-zinc-500 line-through text-sm">{originalPriceFormat}</div>}
                  <span className="text-purple-400 font-bold font-mono">{finalPrice}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
