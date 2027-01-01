import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  User,
  Home,
  Globe,
  Scale,
  Coins,
  Languages,
  Sun,
  Moon,
  Save,
  Check,
  LogOut,
  LogIn,
  ShieldCheck,
  Sparkles,
  History,
  Zap,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import {
  CURRENCIES,
  CurrencyCode,
  REGION_GRID_PRESETS,
  getRegionPreset,
  formatCurrency,
  formatEmissionMass,
  toDisplayUnit,
} from '../utils/calculations';
import { LANGUAGES, SupportedLanguage } from '../utils/i18n';
import { HomeType } from '../services/carbonApi';
import {
  bentoContainerVariants,
  bentoCardVariants,
  shimmerDelayStyle,
} from '../components/ui/bentoMotion';

const HOME_TYPES: HomeType[] = [
  'Apartment',
  'Independent House',
  'Detached House',
  'Row Home',
  'Villa',
  'Rural Homestead',
];

export const ProfilePage: React.FC = () => {
  const {
    profile,
    firebaseUser,
    theme,
    records,
    adoptedSavings,
    locale,
    updateProfile,
    setTheme,
    setCurrency,
    setLanguage,
    logout,
  } = useCarbon();
  const navigate = useNavigate();

  const [householdName, setHouseholdName] = useState(profile.householdName);
  const [country, setCountry] = useState(profile.country);
  const [stateRegion, setStateRegion] = useState(profile.stateRegion);
  const [members, setMembers] = useState(profile.members);
  const [homeType, setHomeType] = useState<HomeType>(profile.homeType);
  const [sizeM2, setSizeM2] = useState(profile.sizeM2);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setHouseholdName(profile.householdName);
    setCountry(profile.country);
    setStateRegion(profile.stateRegion);
    setMembers(profile.members);
    setHomeType(profile.homeType);
    setSizeM2(profile.sizeM2);
  }, [profile]);

  const regionPreset = getRegionPreset(profile.country);
  const latestRecord = records[records.length - 1];
  const areaDisplay = toDisplayUnit(profile.sizeM2, 'area', profile.unitSystem);
  const areaUnit = profile.unitSystem === 'imperial' ? 'sqft' : 'm²';
  const unitShort = profile.unitSystem === 'imperial' ? 'lbs CO₂e' : 'kg CO₂e';

  const providerLabel =
    profile.authProvider === 'google' || firebaseUser
      ? 'Google Account'
      : profile.authProvider === 'demo'
      ? 'Demo Account'
      : profile.isGuest
      ? 'Guest Mode'
      : 'Household Account';

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const safeName = householdName.trim().slice(0, 100) || 'My Household';
    const safeRegion = stateRegion.trim().slice(0, 80) || regionPreset.name;
    const safeMembers = Math.min(25, Math.max(1, Math.round(Number(members) || 1)));
    const safeSize = Math.min(10000, Math.max(10, Math.round(Number(sizeM2) || 100)));

    updateProfile({
      householdName: safeName,
      country,
      stateRegion: safeRegion,
      members: safeMembers,
      homeType,
      sizeM2: safeSize,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2600);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currencyList = Object.values(CURRENCIES);

  return (
    <motion.div
      variants={bentoContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-12"
    >
      {/* Account Overview Header Card */}
      <motion.section
        variants={bentoCardVariants}
        style={shimmerDelayStyle(40)}
        className="v22-card v22-shimmer rounded-[28px] p-6 sm:p-7"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-2xl v22-dark-card flex items-center justify-center shrink-0">
              <User className="w-7 h-7 text-[#fcd34d]" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate">
                  {profile.householdName}
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 v22-accent-text border border-emerald-500/25">
                  <ShieldCheck className="w-3 h-3" />
                  {providerLabel}
                </span>
              </div>
              <p className="text-xs v22-muted font-mono truncate">{profile.email}</p>
              <p className="text-xs v22-muted">
                {profile.homeType} ({areaDisplay} {areaUnit}) · {profile.members}{' '}
                {profile.members === 1 ? 'member' : 'members'} · {profile.stateRegion}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {profile.isGuest ? (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl v22-btn-primary text-xs font-bold whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                Sign In / Sync Account
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/12 hover:bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-500/25 text-xs font-bold transition-colors whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                Log Out
              </button>
            )}
          </div>
        </div>

        {/* Account Snapshot Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t v22-divider">
          <div className="p-4 v22-subcard rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 v22-accent-text flex items-center justify-center shrink-0">
              <History className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] v22-muted">Monthly Audits</div>
              <div className="font-mono tabular-nums text-base font-bold">
                {records.length} cycles
              </div>
            </div>
          </div>

          <div className="p-4 v22-subcard rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] v22-muted">Active Grid Factor</div>
              <div className="font-mono tabular-nums text-base font-bold">
                {latestRecord?.result.effectiveGridFactorKgPerKwh ?? regionPreset.factorKgPerKwh}{' '}
                <span className="text-[11px] font-normal v22-muted">kg/kWh</span>
              </div>
            </div>
          </div>

          <div className="p-4 v22-subcard rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 v22-accent-text flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] v22-muted">
                Quick-Win Savings ({adoptedSavings.count})
              </div>
              <div className="font-mono tabular-nums text-base font-bold v22-accent-text">
                −{formatEmissionMass(adoptedSavings.totalMonthlyKgSaved, profile.unitSystem, locale)}{' '}
                <span className="text-[11px] font-normal v22-muted">{unitShort}/mo</span>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Household Details Edit Form */}
        <motion.form
          onSubmit={handleSaveProfile}
          variants={bentoCardVariants}
          style={shimmerDelayStyle(120)}
          className="lg:col-span-7 v22-card v22-shimmer rounded-[24px] p-6 space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-4 border-b v22-divider">
            <Home className="w-4 h-4 v22-accent-text" />
            <div>
              <h2 className="text-base font-bold tracking-tight">Household details</h2>
              <p className="text-xs v22-muted">
                Updating grid preset or member count recalculates per-capita targets across all pages.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5" htmlFor="profile-name">
                Household Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                maxLength={100}
                value={householdName}
                onChange={(e) => setHouseholdName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs font-medium v22-input rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" htmlFor="profile-country">
                Country / Grid Preset
              </label>
              <select
                id="profile-country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2.5 text-xs font-medium v22-input rounded-xl"
              >
                {REGION_GRID_PRESETS.map((reg) => (
                  <option key={reg.id} value={reg.id}>
                    {reg.name} ({reg.factorKgPerKwh} kg CO₂e/kWh)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" htmlFor="profile-region">
                City / State Region
              </label>
              <input
                id="profile-region"
                type="text"
                maxLength={80}
                value={stateRegion}
                onChange={(e) => setStateRegion(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs font-medium v22-input rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" htmlFor="profile-home-type">
                Dwelling Type
              </label>
              <select
                id="profile-home-type"
                value={homeType}
                onChange={(e) => setHomeType(e.target.value as HomeType)}
                className="w-full px-3 py-2.5 text-xs font-medium v22-input rounded-xl"
              >
                {HOME_TYPES.map((ht) => (
                  <option key={ht} value={ht}>
                    {ht}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5" htmlFor="profile-members">
                  Members
                </label>
                <input
                  id="profile-members"
                  type="number"
                  min={1}
                  max={25}
                  value={members}
                  onChange={(e) => setMembers(Number(e.target.value))}
                  className="w-full px-3 py-2.5 text-xs font-mono tabular-nums v22-input rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" htmlFor="profile-size">
                  Area (m²)
                </label>
                <input
                  id="profile-size"
                  type="number"
                  min={10}
                  max={10000}
                  value={sizeM2}
                  onChange={(e) => setSizeM2(Number(e.target.value))}
                  className="w-full px-3 py-2.5 text-xs font-mono tabular-nums v22-input rounded-xl"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t v22-divider">
            <div className="text-xs v22-muted">
              {firebaseUser
                ? 'Synced automatically to your cloud account.'
                : 'Saved locally in your browser offline storage.'}
            </div>

            <div className="flex items-center gap-3">
              {saved && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold v22-accent-text">
                  <Check className="w-3.5 h-3.5" />
                  Profile updated
                </span>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl v22-btn-primary text-xs font-bold shadow-sm whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                Save Changes
              </button>
            </div>
          </div>
        </motion.form>

        {/* Preferences Card */}
        <motion.section
          variants={bentoCardVariants}
          style={shimmerDelayStyle(200)}
          className="lg:col-span-5 v22-card v22-shimmer rounded-[24px] p-6 space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-4 border-b v22-divider">
            <Globe className="w-4 h-4 v22-accent-text" />
            <div>
              <h2 className="text-base font-bold tracking-tight">Display preferences</h2>
              <p className="text-xs v22-muted">
                Applied instantaneously across charts, calculator, and reports.
              </p>
            </div>
          </div>

          {/* Units */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Scale className="w-3.5 h-3.5 v22-muted" />
              <span>Measurement Units</span>
            </div>
            <div className="grid grid-cols-2 gap-2 p-1 v22-subcard rounded-xl">
              <button
                type="button"
                onClick={() => updateProfile({ unitSystem: 'metric' })}
                className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                  profile.unitSystem === 'metric'
                    ? 'v22-btn-primary shadow-xs'
                    : 'v22-muted hover:opacity-100'
                }`}
              >
                Metric (kg, km, m²)
              </button>
              <button
                type="button"
                onClick={() => updateProfile({ unitSystem: 'imperial' })}
                className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                  profile.unitSystem === 'imperial'
                    ? 'v22-btn-primary shadow-xs'
                    : 'v22-muted hover:opacity-100'
                }`}
              >
                Imperial (lbs, mi, sqft)
              </button>
            </div>
          </div>

          {/* Currency */}
          <div className="space-y-2">
            <label
              htmlFor="profile-currency"
              className="flex items-center gap-2 text-xs font-semibold"
            >
              <Coins className="w-3.5 h-3.5 v22-muted" />
              <span>Currency</span>
            </label>
            <select
              id="profile-currency"
              value={profile.currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="w-full px-3 py-2.5 text-xs font-medium v22-input rounded-xl"
            >
              {currencyList.map((cur) => (
                <option key={cur.code} value={cur.code}>
                  {cur.code} ({cur.symbol}) — {cur.name}
                </option>
              ))}
            </select>
            <p className="text-[11px] v22-muted font-mono">
              Current quick-win bill savings:{' '}
              {formatCurrency(adoptedSavings.totalMonthlyUsdSaved, profile.currency)}/mo
            </p>
          </div>

          {/* Language */}
          <div className="space-y-2">
            <label
              htmlFor="profile-language"
              className="flex items-center gap-2 text-xs font-semibold"
            >
              <Languages className="w-3.5 h-3.5 v22-muted" />
              <span>Language</span>
            </label>
            <select
              id="profile-language"
              value={profile.language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="w-full px-3 py-2.5 text-xs font-medium v22-input rounded-xl"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.label})
                </option>
              ))}
            </select>
          </div>

          {/* Appearance */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold">
              {theme.isDark ? (
                <Moon className="w-3.5 h-3.5 v22-muted" />
              ) : (
                <Sun className="w-3.5 h-3.5 v22-muted" />
              )}
              <span>Appearance</span>
            </div>
            <div className="grid grid-cols-2 gap-2 p-1 v22-subcard rounded-xl">
              <button
                type="button"
                onClick={() => setTheme('sage')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition-colors ${
                  !theme.isDark
                    ? 'v22-btn-primary shadow-xs'
                    : 'v22-muted hover:opacity-100'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                Light
              </button>
              <button
                type="button"
                onClick={() => setTheme('obsidian')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition-colors ${
                  theme.isDark
                    ? 'v22-btn-primary shadow-xs'
                    : 'v22-muted hover:opacity-100'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                Dark
              </button>
            </div>
          </div>
        </motion.section>
      </div>
    </motion.div>
  );
};
