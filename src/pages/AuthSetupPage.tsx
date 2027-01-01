import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  LogIn,
  UserPlus,
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  Leaf,
  Sparkles,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';

import forestHomeBg from '../assets/images/ecotrack_sustainable_forest_home_bg_1794574743831.jpg';

const FOREST_HOME_BG = forestHomeBg;

export const AuthSetupPage: React.FC = () => {
  const {
    profile,
    loginDemo,
    loginWithCredentials,
    signInWithGoogle,
    registerOrMigrate,
  } = useCarbon();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState<'login' | 'register'>(
    location.pathname === '/register' ? 'register' : 'login'
  );
  const [bgLoaded, setBgLoaded] = useState(true);

  useEffect(() => {
    setMode(location.pathname === '/register' ? 'register' : 'login');
  }, [location.pathname]);

  const [email, setEmail] = useState('demo@carbontracker.org');
  const [password, setPassword] = useState('Demo@12345');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        loginWithCredentials(email, password);
        navigate('/dashboard');
      } else {
        if (password.trim().length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        await registerOrMigrate({
          email: email.trim(),
          password: password.trim(),
          householdName: name.trim() || 'My Household',
          country: profile.country || 'IN',
          stateRegion: profile.stateRegion || 'Bengaluru',
          members: profile.members || 4,
          homeType: profile.homeType || 'Apartment',
          sizeM2: profile.sizeM2 || 115,
          unitSystem: profile.unitSystem || 'metric',
          currency: profile.currency || 'INR',
          migrateGuestData: true,
        });
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await signInWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Google Sign-In could not be completed.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = () => {
    setError(null);
    loginDemo();
    navigate('/dashboard');
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-gradient-to-br from-[#071a15] via-[#0f2e26] to-[#1a3a2a]">
      {/* Full-Bleed Sustainable Forest & Solar Eco-Home Background Image */}
      {bgLoaded && (
        <img
          src={FOREST_HOME_BG}
          alt="Modern solar-powered glass eco-home nestled in a sunlit misty emerald forest"
          referrerPolicy="no-referrer"
          onError={() => setBgLoaded(false)}
          className="absolute inset-0 w-full h-full object-cover object-center scale-105 transition-transform duration-1000 select-none pointer-events-none"
        />
      )}

      {/* Measured Contrast Scrim & Biophilic Light Refraction Orbs */}
      <div
        className="absolute inset-0 bg-gradient-to-tr from-[#04120e]/80 via-[#0a231c]/45 to-[#132a26]/55 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-28 -right-20 w-[28rem] h-[28rem] rounded-full bg-amber-300/20 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Centered Liquid Glass Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[430px] liquid-glass-panel rounded-[36px] p-7 sm:p-9 text-white overflow-hidden"
      >
        {/* Subtle Specular Diagonal Sheen across top of Liquid Glass */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-white/15 blur-2xl"
          aria-hidden="true"
        />

        {/* Brand Emblem & Heading */}
        <div className="relative text-center space-y-2 mb-7">
          <div className="w-14 h-14 rounded-[20px] liquid-glass-btn-secondary flex items-center justify-center mx-auto shadow-lg">
            <Leaf className="w-7 h-7 text-[#fcd34d] drop-shadow" />
          </div>
          <div className="text-[11px] font-mono tracking-widest uppercase text-[#fcd34d]/90 pt-1">
            EcoTrack · Household Carbon Ledger
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-xs text-white/75">
            {mode === 'login'
              ? 'Sign in to monitor and reduce your home carbon footprint'
              : 'Join EcoTrack to start measuring your household emissions'}
          </p>
        </div>

        {/* Liquid Glass Segmented Switch (Sign In / Sign Up) */}
        <div className="relative grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl liquid-glass-well mb-6">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setMode('login');
              navigate('/login');
            }}
            className={`relative py-2 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
              mode === 'login' ? 'text-white' : 'text-white/70 hover:text-white'
            }`}
          >
            {mode === 'login' && (
              <motion.span
                layoutId="authModePill"
                transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),0_4px_12px_rgba(0,0,0,0.25)] border border-white/35"
              />
            )}
            <span className="relative z-10">Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setMode('register');
              if (email === 'demo@carbontracker.org') {
                setEmail('');
                setPassword('');
              }
              navigate('/register');
            }}
            className={`relative py-2 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
              mode === 'register' ? 'text-white' : 'text-white/70 hover:text-white'
            }`}
          >
            {mode === 'register' && (
              <motion.span
                layoutId="authModePill"
                transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),0_4px_12px_rgba(0,0,0,0.25)] border border-white/35"
              />
            )}
            <span className="relative z-10">Sign Up</span>
          </button>
        </div>

        <AnimatePresence initial={false}>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -6, height: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mb-5 p-3.5 rounded-2xl bg-rose-500/25 backdrop-blur-md border border-rose-300/40 text-rose-100 text-xs flex items-center gap-2.5 overflow-hidden"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-200" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Liquid Glass Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence initial={false}>
            {mode === 'register' && (
              <motion.div
                key="register-name-field"
                initial={{ opacity: 0, y: -8, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -8, height: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <label className="block text-xs font-semibold text-white/90 mb-1.5 pl-1">
                  Full Name or Household Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-white/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full pl-10 pr-3.5 py-3 text-sm rounded-2xl liquid-glass-input"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label className="block text-xs font-semibold text-white/90 mb-1.5 pl-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-white/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3.5 py-3 text-sm rounded-2xl liquid-glass-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/90 mb-1.5 pl-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-white/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-3 text-sm rounded-2xl liquid-glass-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/70 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-500/90 via-teal-500/90 to-emerald-600/90 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm border border-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),0_12px_28px_-6px_rgba(16,185,129,0.55)] transition-colors mt-2 whitespace-nowrap"
          >
            {mode === 'login' ? (
              <>
                <LogIn className="w-4 h-4" />
                Sign In
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                Create Account
              </>
            )}
          </motion.button>
        </form>

        {/* Subtle Divider */}
        <div className="relative flex py-5 items-center">
          <div className="flex-grow border-t border-white/20" />
          <span className="flex-shrink mx-3 text-[11px] font-medium text-white/70">
            or continue with
          </span>
          <div className="flex-grow border-t border-white/20" />
        </div>

        {/* Liquid Glass Secondary Buttons (Google & Demo Account) */}
        <div className="grid grid-cols-2 gap-3">
          <motion.button
            type="button"
            disabled={isSubmitting}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleGoogle}
            className="py-2.5 px-3 rounded-2xl liquid-glass-btn-secondary text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <span>Google</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleDemoLogin}
            className="py-2.5 px-3 rounded-2xl liquid-glass-btn-secondary text-xs font-bold text-[#fcd34d] flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Demo Account</span>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};
