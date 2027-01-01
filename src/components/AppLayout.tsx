import React, { useState, useRef, useEffect, useMemo } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  Factory,
  Leaf,
  BarChart3,
  History,
  FileText,
  User,
  Search,
  Bell,
  ChevronDown,
  Sun,
  Moon,
  LogOut,
  LogIn,
  Scale,
  Menu,
  X,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  TrendingDown,
  Bike,
  Zap,
  Flame,
  Droplets,
  Recycle,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { formatEmissionMass, STREAM_METADATA } from '../utils/calculations';
import { QUICK_WINS_CATALOG } from '../utils/quickWins';
import { WelcomeEntryModal } from './WelcomeEntryModal';
import { UndoDeletePopup } from './UndoDeletePopup';

interface SearchResultItem {
  id: string;
  label: string;
  category: string;
  path: string;
}

interface SidebarEcoTip {
  id: string;
  text: (unitLabel: string, convert: (kg: number) => string) => string;
  icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_ECO_TIPS: SidebarEcoTip[] = [
  {
    id: 'bike',
    text: (u, c) =>
      `Taking the bike or transit twice a week can save up to ${c(64)} ${u} CO₂ per month!`,
    icon: Bike,
  },
  {
    id: 'ac-fan',
    text: (u, c) =>
      `Setting your AC to 24°C with a ceiling fan cuts cooling draw by ~20% (~${c(42.5)} ${u}/mo)!`,
    icon: Zap,
  },
  {
    id: 'led',
    text: (u, c) =>
      `Switching old bulbs to LED and using daylight saves about ${c(26.4)} ${u} CO₂ each month!`,
    icon: Zap,
  },
  {
    id: 'geyser',
    text: (u, c) =>
      `Setting your geyser to 45°C and washing cold cuts gas use by ${c(28.4)} ${u} CO₂/mo!`,
    icon: Flame,
  },
  {
    id: 'compost',
    text: (u, c) =>
      `Composting wet kitchen scraps diverts ~60% waste and saves ${c(22.8)} ${u} CO₂/mo!`,
    icon: Recycle,
  },
  {
    id: 'standby',
    text: (u, c) =>
      `Switching off TV & microwave standby plugs removes phantom draw (~${c(19.8)} ${u}/mo)!`,
    icon: Zap,
  },
  {
    id: 'pressure-lid',
    text: (u, c) =>
      `Cooking with a pressure cooker and tight lids extends LPG life (~${c(16.5)} ${u}/mo)!`,
    icon: Flame,
  },
  {
    id: 'aerators',
    text: (u, c) =>
      `Low-flow tap aerators and a 5-min shower cut water pumping CO₂ by ${c(14.2)} ${u}/mo!`,
    icon: Droplets,
  },
];

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'ET';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    profile,
    isAuthenticated,
    curtainPhase,
    theme,
    setTheme,
    records,
    adoptedSavings,
    locale,
    toggleUnitSystem,
    logout,
    lastDeletedRecord,
    undoDeleteAuditRecord,
    dismissUndoPopup,
  } = useCarbon();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [ecoTipIdx, setEcoTipIdx] = useState(() =>
    Math.floor(Math.random() * SIDEBAR_ECO_TIPS.length)
  );
  const [ecoTipPaused, setEcoTipPaused] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const latestRecord = records[records.length - 1];
  const currentResult = latestRecord.result;
  const unitShort = profile.unitSystem === 'imperial' ? 'lbs' : 'kg';

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (ecoTipPaused) return;
    const timer = window.setInterval(() => {
      setEcoTipIdx((prev) => (prev + 1) % SIDEBAR_ECO_TIPS.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [ecoTipPaused]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const handleToggleDark = () => {
    setTheme(theme.isDark ? 'sage' : 'obsidian');
  };

  // NOTE: Intentionally omits "Methodology" from sidebar per user preference.
  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Compass },
    { path: '/calculator', label: 'Carbon Emissions', icon: Factory },
    { path: '/recommendations', label: 'Reduction Initiatives', icon: Leaf },
    { path: '/compare', label: 'Analytics', icon: BarChart3 },
    { path: '/history', label: 'History', icon: History },
    { path: '/reports', label: 'Generate Reports', icon: FileText },
    { path: '/profile', label: 'Profile', icon: User },
  ];

  const notifications = useMemo(
    () => [
      {
        id: 'peak',
        title: `Peak source: ${currentResult.peakStream.shortLabel}`,
        detail: `${currentResult.peakStream.sharePercent}% of ${latestRecord.label} footprint (${formatEmissionMass(
          currentResult.peakStream.kgCO2e,
          profile.unitSystem,
          locale
        )} ${unitShort}).`,
        path: '/calculator',
        icon: AlertCircle,
      },
      {
        id: 'paris',
        title: currentResult.isParisAligned
          ? 'Aligned with 1.5°C Target'
          : `${currentResult.parisAlignmentRatio}× Paris 1.5°C Budget`,
        detail: `Current per-person rate: ${formatEmissionMass(
          currentResult.perCapitaKgCO2e,
          profile.unitSystem,
          locale
        )} ${unitShort}/mo vs 167 kg target.`,
        path: '/compare',
        icon: TrendingDown,
      },
      {
        id: 'wins',
        title: `${adoptedSavings.count} Active Quick Wins`,
        detail: `Saving ${formatEmissionMass(
          adoptedSavings.totalMonthlyKgSaved,
          profile.unitSystem,
          locale
        )} ${unitShort} CO₂e/month from your baseline.`,
        path: '/recommendations',
        icon: Sparkles,
      },
    ],
    [currentResult, latestRecord, adoptedSavings, profile.unitSystem, locale, unitShort]
  );

  const searchIndex = useMemo<SearchResultItem[]>(() => {
    const pageEntries: SearchResultItem[] = navItems.map((item) => ({
      id: `page-${item.path}`,
      label: item.label,
      category: 'Navigation',
      path: item.path,
    }));
    const streamEntries: SearchResultItem[] = Object.values(STREAM_METADATA).map((meta) => ({
      id: `stream-${meta.key}`,
      label: meta.label,
      category: 'Activity Stream',
      path: '/calculator',
    }));
    const recordEntries: SearchResultItem[] = records.map((rec) => ({
      id: `rec-${rec.id}`,
      label: `${rec.label} Audit (${formatEmissionMass(
        rec.result.totalKgCO2e,
        profile.unitSystem,
        locale
      )} ${unitShort})`,
      category: 'Monthly Audit',
      path: '/history',
    }));
    const winEntries: SearchResultItem[] = QUICK_WINS_CATALOG.map((qw) => ({
      id: `qw-${qw.id}`,
      label: qw.title,
      category: 'Initiative',
      path: '/recommendations',
    }));
    return [...pageEntries, ...streamEntries, ...recordEntries, ...winEntries];
  }, [records, profile.unitSystem, locale, unitShort]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return searchIndex.slice(0, 6);
    return searchIndex
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
      )
      .slice(0, 7);
  }, [searchIndex, searchQuery]);

  const isStandaloneAuthPage =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    (location.pathname === '/' && !isAuthenticated);

  if (isStandaloneAuthPage) {
    return (
      <div className="min-h-screen w-full">
        <main className="w-full min-h-screen">{children}</main>
      </div>
    );
  }

  const isHoldingBeforePeel = curtainPhase === 'holding';
  const initials = getInitials(profile.householdName || 'EcoTrack');
  const roleLabel = profile.isGuest
    ? 'Guest Preview'
    : profile.authProvider === 'demo'
    ? 'Demo Household'
    : 'Household Admin';

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between px-4 py-6 text-white select-none">
      {/* Top Brand Header + Navigation */}
      <div className="space-y-8">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-3 px-2 text-left group w-full"
        >
          <div className="w-10 h-10 rounded-full bg-[#c4f153] text-[#113d25] flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
            <Leaf className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div className="leading-tight min-w-0">
            <div className="text-[19px] font-bold tracking-tight text-white truncate">
              EcoTrack
            </div>
            <div className="text-[11px] font-medium text-white/75 tracking-wide">
              Solutions
            </div>
          </div>
        </button>

        <nav aria-label="Sidebar Navigation" className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (item.path === '/dashboard' && location.pathname === '/');

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`relative flex items-center gap-3 px-4 py-2.5 rounded-full text-[13.5px] font-medium transition-colors ${
                  isActive
                    ? 'text-[#113b25] font-semibold'
                    : 'text-white/85 hover:text-white hover:bg-white/10'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebarActivePill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#c4f153] shadow-sm"
                  />
                )}
                <Icon
                  className={`w-[18px] h-[18px] relative z-10 shrink-0 ${
                    isActive ? 'text-[#113b25]' : 'text-white/80'
                  }`}
                />
                <span className="relative z-10 truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Lime Eco-Tip Card (Auto-rotates every 5s, pauses on hover) */}
      <div
        onMouseEnter={() => setEcoTipPaused(true)}
        onMouseLeave={() => setEcoTipPaused(false)}
        className="mt-8 relative overflow-hidden rounded-2xl bg-[#c9f059] text-[#112e1d] p-4 border border-[#d9f77e]/60"
      >
        {(() => {
          const tip = SIDEBAR_ECO_TIPS[ecoTipIdx % SIDEBAR_ECO_TIPS.length];
          const TipIcon = tip.icon;
          const fmt = (kg: number) => formatEmissionMass(kg, profile.unitSystem, locale);

          return (
            <div className="space-y-2 relative z-10">
              <div className="text-[11px] font-semibold text-[#1d4c31]">
                Did you know that..?
              </div>

              <div className="min-h-[60px] flex items-start">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={tip.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="text-[12.5px] font-bold leading-snug text-[#0f2618]"
                  >
                    {tip.text(unitShort, fmt)}
                  </motion.p>
                </AnimatePresence>
              </div>

              <div className="pt-1 flex items-end justify-between gap-2">
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('/recommendations')}
                    className="text-[12px] font-bold text-[#143d25] underline underline-offset-4 hover:opacity-75 text-left"
                  >
                    Explore
                  </button>
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {SIDEBAR_ECO_TIPS.map((item, idx) => (
                      <span
                        key={item.id}
                        className={`h-1 rounded-full transition-all duration-300 ${
                          idx === ecoTipIdx % SIDEBAR_ECO_TIPS.length
                            ? 'w-3.5 bg-[#143d25]'
                            : 'w-1 bg-[#143d25]/30'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={tip.id}
                    initial={{ opacity: 0, scale: 0.82 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.82 }}
                    transition={{ duration: 0.22 }}
                    aria-hidden="true"
                    className="w-14 h-12 rounded-xl bg-[#b9e544]/70 flex items-center justify-center text-[#134227] shrink-0"
                  >
                    <TipIcon className="w-7 h-7 stroke-[1.8]" />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen v22-canvas flex flex-col lg:flex-row relative">
      {/* Opening Curtain Sweep Reveal (Circular Iris Clip-Path Peel Transition) */}
      <AnimatePresence>
        {curtainPhase === 'holding' && (
          <motion.div
            key="v22-opening-curtain-reveal"
            initial={{ clipPath: 'circle(150% at 50% 50%)' }}
            animate={{ clipPath: 'circle(150% at 50% 50%)' }}
            exit={{
              clipPath: 'circle(0% at 4% 8%)',
              transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] },
            }}
            className="fixed inset-0 z-60 bg-gradient-to-br from-[#1b5e3c] via-[#12422a] to-[#082215] flex flex-col items-center justify-center text-white select-none pointer-events-none overflow-hidden"
          >
            <div
              className="absolute w-[28rem] h-[28rem] rounded-full bg-radial from-[#c4f153]/25 via-emerald-400/10 to-transparent blur-3xl"
              aria-hidden="true"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.84, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              className="relative z-10 flex flex-col items-center text-center px-6 space-y-4"
            >
              <div className="relative w-24 h-24 rounded-full flex items-center justify-center bg-[#c4f153] text-[#113d25] shadow-[0_0_55px_rgba(196,241,83,0.45)]">
                <Leaf className="w-11 h-11 stroke-[2.2]" />
              </div>

              <div className="space-y-1">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  EcoTrack Solutions
                </h1>
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#d8f88a]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{profile.householdName}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Fixed Forest-Green Sidebar */}
      <motion.aside
        aria-label="Primary navigation"
        initial={false}
        animate={isHoldingBeforePeel ? { x: -32, opacity: 0 } : { x: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="no-print hidden lg:flex lg:flex-col lg:w-[244px] xl:w-[258px] lg:sticky lg:top-0 lg:h-screen shrink-0 bg-[#1b5e3c] dark:bg-[#0d2b1c] border-r border-black/5 dark:border-white/5 z-40 overflow-y-auto"
      >
        {renderSidebarContent()}
      </motion.aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/45 backdrop-blur-xs z-50 lg:hidden"
            />
            <motion.aside
              key="mobile-drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="fixed inset-y-0 left-0 w-[270px] bg-[#1b5e3c] dark:bg-[#0d2b1c] z-50 lg:hidden shadow-2xl overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25"
              >
                <X className="w-4 h-4" />
              </button>
              {renderSidebarContent()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Right Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top Cream Header Bar */}
        <motion.header
          initial={false}
          animate={isHoldingBeforePeel ? { y: -16, opacity: 0 } : { y: 0, opacity: 1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="no-print sticky top-0 z-30 bg-[#f6f4ee]/90 dark:bg-[#0b1611]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-3"
        >
          {/* Left: Mobile Menu Button + Rounded Search Bar */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-10 h-10 rounded-full v22-card flex items-center justify-center shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div ref={searchRef} className="relative w-full max-w-md">
              <Search className="w-4 h-4 v22-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type here to search.."
                aria-label="Search EcoTrack pages, streams, and audits"
                className="w-full h-11 pl-11 pr-4 rounded-full bg-white dark:bg-[#12231b] border border-[#e7e4dc] dark:border-white/10 text-sm placeholder:text-[#869188] focus:outline-none focus:border-[#1b5e3c] dark:focus:border-[#c4f153] transition-colors"
              />

              <AnimatePresence>
                {searchFocused && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.14 }}
                    className="absolute left-0 right-0 mt-2 rounded-2xl v22-card p-2 shadow-xl z-50 max-h-72 overflow-y-auto"
                  >
                    {searchResults.length === 0 ? (
                      <div className="px-3 py-4 text-xs v22-muted text-center">
                        No matches for &ldquo;{searchQuery}&rdquo;
                      </div>
                    ) : (
                      searchResults.map((res) => (
                        <button
                          key={res.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            setSearchQuery('');
                            navigate(res.path);
                          }}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-[#f6f4ee] dark:hover:bg-white/8 text-left transition-colors"
                        >
                          <span className="text-xs font-medium truncate">{res.label}</span>
                          <span className="text-[10px] font-semibold v22-muted shrink-0">
                            {res.category}
                          </span>
                        </button>
                      ))
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right: Notifications, Light/Dark Toggle, Profile Dropdown */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Notifications Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileMenuOpen(false);
                }}
                aria-label="Notifications"
                className="relative w-10 h-10 rounded-full bg-white dark:bg-[#12231b] border border-[#e7e4dc] dark:border-white/10 flex items-center justify-center hover:bg-[#f0ede5] dark:hover:bg-white/10 transition-colors"
              >
                <Bell className="w-[18px] h-[18px]" />
                <span className="absolute -top-1 -right-0.5 min-w-[20px] h-4 px-1 rounded-full bg-[#1b5e3c] dark:bg-[#c4f153] text-white dark:text-[#113b25] text-[10px] font-bold flex items-center justify-center font-mono">
                  {String(notifications.length).padStart(2, '0')}
                </span>
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl v22-card p-3 shadow-xl z-50 space-y-1.5"
                  >
                    <div className="px-2 py-1 text-xs font-bold tracking-tight flex items-center justify-between">
                      <span>Carbon Insights</span>
                      <span className="text-[10px] font-mono v22-muted">{latestRecord.label}</span>
                    </div>
                    {notifications.map((n) => {
                      const Icon = n.icon;
                      return (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            navigate(n.path);
                          }}
                          className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#f6f4ee] dark:hover:bg-white/8 text-left transition-colors"
                        >
                          <div className="w-8 h-8 rounded-full bg-[#c4f153] text-[#113b25] flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold">{n.title}</div>
                            <div className="text-[11px] v22-muted leading-snug mt-0.5">
                              {n.detail}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={handleToggleDark}
              title={theme.isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-label="Toggle Dark Mode"
              className="w-10 h-10 rounded-full bg-white dark:bg-[#12231b] border border-[#e7e4dc] dark:border-white/10 flex items-center justify-center hover:bg-[#f0ede5] dark:hover:bg-white/10 transition-colors"
            >
              {theme.isDark ? (
                <Sun className="w-[18px] h-[18px] text-[#c4f153]" />
              ) : (
                <Moon className="w-[18px] h-[18px] text-[#1b5e3c]" />
              )}
            </button>

            {/* User Profile Pill Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full bg-white dark:bg-[#12231b] border border-[#e7e4dc] dark:border-white/10 hover:bg-[#f0ede5] dark:hover:bg-white/10 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-[#1b5e3c] dark:bg-[#c4f153] text-white dark:text-[#113b25] text-xs font-bold flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div className="hidden sm:flex flex-col text-left leading-tight max-w-[140px]">
                  <span className="text-xs font-bold truncate">{profile.householdName}</span>
                  <span className="text-[10.5px] v22-muted truncate">{roleLabel}</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 v22-muted hidden sm:block shrink-0" />
              </button>

              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl v22-card p-1.5 shadow-xl z-50 space-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/profile');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium hover:bg-[#f6f4ee] dark:hover:bg-white/8 transition-colors"
                    >
                      <User className="w-4 h-4 v22-muted" />
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleUnitSystem();
                        setProfileMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium hover:bg-[#f6f4ee] dark:hover:bg-white/8 transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <Scale className="w-4 h-4 v22-muted" />
                        Unit System
                      </span>
                      <span className="font-mono text-[11px] font-bold v22-accent-text">
                        {profile.unitSystem === 'metric' ? 'SI (kg)' : 'US (lbs)'}
                      </span>
                    </button>
                    <div className="my-1 border-t v22-divider" />
                    {profile.isGuest ? (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          navigate('/login');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1b5e3c] dark:text-[#c4f153] hover:bg-[#f6f4ee] dark:hover:bg-white/8 transition-colors"
                      >
                        <LogIn className="w-4 h-4" />
                        Sign In / Register
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.header>

        {/* Main Workspace Content */}
        <motion.main
          initial={false}
          animate={
            isHoldingBeforePeel
              ? { y: 18, scale: 0.98, opacity: 0 }
              : { y: 0, scale: 1, opacity: 1 }
          }
          transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pb-8 origin-top"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </motion.main>
      </div>

      <WelcomeEntryModal />

      <UndoDeletePopup
        deletedRecord={lastDeletedRecord}
        onUndo={undoDeleteAuditRecord}
        onDismiss={dismissUndoPopup}
      />
    </div>
  );
};
