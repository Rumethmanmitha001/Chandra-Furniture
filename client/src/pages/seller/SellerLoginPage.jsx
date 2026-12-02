import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, KeyRound, ArrowRight, Lock, AlertCircle, RefreshCw, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function SellerLoginPage() {
  const { requestOtp, verifyOtp, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/seller-admin');
    }
  }, [isAuthenticated, navigate]);

  // Step 1: Identifier input | Step 2: 6-digit OTP input
  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState('0766851230');
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState(null);
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [countdown, setCountdown] = useState(300); // 5 minutes

  // Countdown timer for OTP expiry
  useEffect(() => {
    let timer;
    if (step === 2 && countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  const formatCountdown = () => {
    const m = Math.floor(countdown / 60);
    const s = countdown % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await requestOtp(identifier.trim());
      if (res.success) {
        setStep(2);
        setCountdown(300);
        setDeliveryInfo({
          deliveredLive: Boolean(res.deliveredLive),
          channel: res.deliveryChannel,
          message: res.message,
        });
        if (res.devOtp) {
          setDevOtpHint(res.devOtp);
          setOtp(res.devOtp); // Auto-fill in dev mode for 1-click login test
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Access restricted. Please verify your whitelisted email or phone.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp.trim()) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await verifyOtp(identifier.trim(), otp.trim());
      if (res.success) {
        navigate('/seller-admin');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Incorrect verification code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-charcoal-950 flex flex-col justify-center items-center p-4 relative overflow-hidden select-none">
      {/* Background radial lights */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-wood-700/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-terracotta-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Login Card */}
      <div className="w-full max-w-md bg-charcoal-900 border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl relative z-10 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-wood-600/20 border border-wood-500/30 flex items-center justify-center text-brass-400 mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-wood-400 font-semibold block">
            Private Portal Access
          </span>
          <h1 className="font-serif text-2xl font-bold text-white">Chandra Seller Admin</h1>
          <p className="text-xs text-cream-300/60 font-light">
            Authorized personnel login with time-sensitive single-use verification code.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: Enter Whitelisted Identifier */}
        {step === 1 ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-cream-200 uppercase tracking-wider block mb-1.5">
                Registered Seller Email or Phone
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-charcoal-950 border border-white/10 text-white placeholder-cream-300/40 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500"
                placeholder="0766851230 or seller@chandrafurniture.com"
              />
              <span className="text-[10px] text-cream-400/50 block mt-1">
                Authorized: <code className="text-wood-400">0766851230</code> /{' '}
                <code className="text-wood-400">seller@chandrafurniture.com</code>
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-wood-700 hover:bg-wood-600 text-white font-semibold text-xs tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Validating Whitelist...' : 'Request Access Code'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          /* STEP 2: Enter 6-digit OTP */
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {devOtpHint && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>
                    {deliveryInfo?.deliveredLive ? 'OTP Dispatched & Dev Preview:' : 'Development OTP Delivered:'}
                  </span>
                </div>
                <div className="text-lg font-mono tracking-widest font-bold text-white">
                  {devOtpHint}
                </div>
                <p className="text-[10px] text-emerald-400/80">
                  {deliveryInfo?.deliveredLive
                    ? `Sent live via ${deliveryInfo.channel} to ${identifier}.`
                    : 'No SMS/SMTP gateway keys configured in server/.env — add Twilio or Notify.lk credentials for live SMS to your phone.'}
                </p>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-cream-200 uppercase tracking-wider">
                  6-Digit Verification Code
                </label>
                <span className="text-xs font-mono text-brass-400">
                  Expires: {formatCountdown()}
                </span>
              </div>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full px-4 py-3 rounded-xl bg-charcoal-950 border border-white/10 text-white text-center text-2xl font-mono tracking-[0.4em] focus:outline-none focus:ring-2 focus:ring-wood-500"
                placeholder="123456"
                autoFocus
              />
              <span className="text-[10px] text-cream-400/50 block mt-1">
                Rate-limited. Max 3 verification attempts permitted.
              </span>
            </div>

            <button
              type="submit"
              disabled={loading || otp.length < 6}
              className="w-full py-3.5 rounded-xl bg-wood-700 hover:bg-wood-600 text-white font-semibold text-xs tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating Session...' : 'Verify & Enter Portal'}</span>
              <KeyRound className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setOtp('');
                  setDevOtpHint(null);
                }}
                className="text-xs text-cream-400 hover:text-white"
              >
                Change Email / Phone
              </button>
              <button
                type="button"
                onClick={handleRequestOtp}
                className="text-xs text-wood-400 hover:text-wood-300 flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Resend Code</span>
              </button>
            </div>
          </form>
        )}

        {/* Security Notice */}
        <div className="pt-4 border-t border-white/5 text-center">
          <p className="text-[11px] text-cream-400/40">
            Protected by role-based API authorization, SHA-256 OTP hashing, and IP rate limiting.
          </p>
        </div>
      </div>
    </div>
  );
}
