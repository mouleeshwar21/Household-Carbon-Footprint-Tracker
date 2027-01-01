import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  TreePine,
  Sliders,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import {
  ActivityStreamKey,
  EMISSION_FACTORS,
  STREAM_KEYS,
  STREAM_METADATA,
  formatCurrency,
  formatEmissionMass,
  getRegionPreset,
} from '../utils/calculations';
import {
  CostTier,
  EffortTier,
  QUICK_WINS_CATALOG,
} from '../utils/quickWins';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { CategoryBadge } from '../components/ui/CategoryBadge';
import {
  BENTO_EASE,
  bentoCardVariants,
  bentoContainerVariants,
  shimmerDelayStyle,
} from '../components/ui/bentoMotion';

export const RecommendationsPage: React.FC = () => {
  const {
    profile,
    records,
    adoptedQuickWins,
    adoptedSavings,
    toggleQuickWin,
    locale,
  } = useCarbon();

  const [streamFilter, setStreamFilter] = useState<'all' | ActivityStreamKey>('all');
  const [costFilter, setCostFilter] = useState<'all' | CostTier>('all');
  const [effortFilter, setEffortFilter] = useState<'all' | EffortTier>('all');
  const [adoptionFilter, setAdoptionFilter] = useState<'all' | 'adopted' | 'unadopted'>('all');
  const [simulatedCount, setSimulatedCount] = useState<number>(8);
  const [expandedStepsId, setExpandedStepsId] = useState<string | null>(null);

  const latestRecord = records[records.length - 1];
  const currentTotalKg = latestRecord.result.totalKgCO2e;
  const netProjectedKg = Math.max(0, currentTotalKg - adoptedSavings.totalMonthlyKgSaved);
  const unitShort = profile.unitSystem === 'imperial' ? 'lbs CO₂e' : 'kg CO₂e';
  const regionPreset = getRegionPreset(profile.country);

  // Paris Target Progress Calculation
  const householdParisCapKg =
    EMISSION_FACTORS.benchmarks.parisMonthlyPerCapitaKg * Math.max(1, profile.members);
  const parisGapBefore = Math.max(0, currentTotalKg - householdParisCapKg);
  const parisProgressPercent =
    parisGapBefore > 0
      ? Math.min(100, Math.round((adoptedSavings.totalMonthlyKgSaved / parisGapBefore) * 100))
      : 100;

  // Forecaster Slice (Sorted by highest monthly CO2e savings)
  const sortedByImpact = [...QUICK_WINS_CATALOG].sort(
    (a, b) => b.monthlyKgSaved - a.monthlyKgSaved
  );
  const simulatedSlice = sortedByImpact.slice(0, simulatedCount);
  const simulatedMonthlyKg = simulatedSlice.reduce((sum, item) => sum + item.monthlyKgSaved, 0);
  const simulatedAnnualKg = simulatedMonthlyKg * 12;
  const simulatedAnnualTrees = Number((simulatedAnnualKg / 22).toFixed(1));
  const projectedWithSimKg = Math.max(0, currentTotalKg - simulatedMonthlyKg);
  const projectedShareBar =
    currentTotalKg > 0 ? Math.max(8, Math.round((projectedWithSimKg / currentTotalKg) * 100)) : 100;

  const filteredCatalog = QUICK_WINS_CATALOG.filter((item) => {
    if (streamFilter !== 'all' && item.stream !== streamFilter) return false;
    if (costFilter !== 'all' && item.costTier !== costFilter) return false;
    if (effortFilter !== 'all' && item.effortTier !== effortFilter) return false;
    const isAdopted = adoptedQuickWins.includes(item.id);
    if (adoptionFilter === 'adopted' && !isAdopted) return false;
    if (adoptionFilter === 'unadopted' && isAdopted) return false;
    return true;
  });

  return (
    <motion.div
      variants={bentoContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-12"
    >
      {/* Reduction Summary Banner */}
      <motion.div
        variants={bentoCardVariants}
        className="aurora-mesh v22-shimmer rounded-[28px] p-6 sm:p-7 text-white shadow-xl border border-white/15"
        style={shimmerDelayStyle(40)}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium text-[#fcd34d]">
              <Sparkles className="w-3.5 h-3.5" />
              Reduction plan · {regionPreset.name}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              You&apos;re saving{' '}
              <span className="text-[#fcd34d] font-mono">
                <AnimatedCounter
                  value={adoptedSavings.totalMonthlyKgSaved}
                  decimals={1}
                  suffix=" kg CO₂e/month"
                />
              </span>{' '}
              through <span className="underline decoration-emerald-400">{adoptedSavings.count}</span>{' '}
              adopted actions
            </h1>
            <p className="text-xs text-emerald-100/80">
              Estimated savings:{' '}
              <strong className="font-mono text-white">
                {formatCurrency(adoptedSavings.totalMonthlyUsdSaved, profile.currency)}/month
              </strong>{' '}
              · Equivalent to{' '}
              <strong className="font-mono text-emerald-300">
                {adoptedSavings.annualTreesEquivalent} trees/year
              </strong>
            </p>
          </div>

          <div className="lg:w-80 bg-black/25 border border-white/15 rounded-2xl p-4 space-y-2 shrink-0">
            <div className="flex items-center justify-between text-xs">
              <span className="text-emerald-100/80 font-medium">
                1.5°C Paris Target Alignment Progress
              </span>
              <span className="font-mono font-bold text-[#fcd34d]">{parisProgressPercent}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${parisProgressPercent}%` }}
                transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                className="h-full bg-gradient-to-r from-emerald-400 to-[#fcd34d]"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-emerald-100/70">
              <span>Net: {netProjectedKg.toFixed(1)} kg/mo</span>
              <span>Cap: {householdParisCapKg} kg/mo</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Impact Forecaster */}
      <motion.div
        variants={bentoCardVariants}
        className="v22-card v22-shimmer rounded-[28px] p-6 space-y-5"
        style={shimmerDelayStyle(120)}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold flex items-center gap-2">
                <Sliders className="w-4 h-4 v22-accent-text" />
                Impact forecaster (top {simulatedCount} actions)
              </span>
              <span className="font-mono text-sm font-bold v22-accent-text whitespace-nowrap">
                −<AnimatedCounter value={simulatedMonthlyKg} decimals={1} suffix=" kg/mo" />
              </span>
            </div>

            <input
              type="range"
              min={1}
              max={QUICK_WINS_CATALOG.length}
              value={simulatedCount}
              onChange={(e) => setSimulatedCount(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />

            {/* Visual Shrinking Projected Emissions Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono opacity-75">
                <span>Current Baseline: {currentTotalKg} kg CO₂e/mo</span>
                <span className="v22-accent-text font-bold">
                  Projected After {simulatedCount} Actions: {projectedWithSimKg.toFixed(1)} kg CO₂e/mo
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden flex">
                <motion.div
                  initial={false}
                  animate={{ width: `${projectedShareBar}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  className="h-full bg-emerald-700 dark:bg-emerald-500"
                />
                <motion.div
                  initial={false}
                  animate={{ width: `${100 - projectedShareBar}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  className="h-full bg-emerald-400/70"
                />
              </div>
            </div>
          </div>

          {/* Animated Growing Trees & Financial Forecast */}
          <div className="lg:col-span-5 v22-subcard rounded-2xl p-4 space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04]">
                <div className="text-[10px] v22-muted">Annual CO₂</div>
                <div className="font-mono text-sm font-bold v22-accent-text mt-0.5">
                  <AnimatedCounter value={simulatedAnnualKg} decimals={0} suffix=" kg" />
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04]">
                <div className="text-[10px] v22-muted">Annual bill</div>
                <div className="font-mono text-sm font-bold mt-0.5">
                  {formatCurrency(
                    simulatedSlice.reduce((sum, item) => sum + item.monthlyUsdSaved, 0) * 12,
                    profile.currency
                  )}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04]">
                <div className="text-[10px] v22-muted">Trees/year</div>
                <div className="font-mono text-sm font-bold v22-accent-text mt-0.5">
                  <AnimatedCounter value={simulatedAnnualTrees} decimals={1} />
                </div>
              </div>
            </div>

            {/* Tree Absorption Benchmark */}
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
              <span className="inline-flex items-center gap-2 font-medium v22-accent-text">
                <TreePine className="w-4 h-4 shrink-0" />
                ≈ {simulatedAnnualTrees} mature trees absorbed per year
              </span>
              <span className="text-[11px] font-mono tabular-nums v22-muted shrink-0 ml-2">
                22 kg CO₂/tree/yr
              </span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="pt-4 border-t v22-divider flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStreamFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                streamFilter === 'all'
                  ? 'v22-btn-primary'
                  : 'v22-subcard opacity-75 hover:opacity-100'
              }`}
            >
              All 8 Streams ({QUICK_WINS_CATALOG.length})
            </button>
            {STREAM_KEYS.map((key) => {
              const meta = STREAM_METADATA[key];
              const active = streamFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStreamFilter(key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    active ? 'text-white shadow-xs' : 'v22-subcard opacity-80 hover:opacity-100'
                  }`}
                  style={active ? { backgroundColor: meta.color } : undefined}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: active ? '#ffffff' : meta.color }}
                  />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by Cost Tier"
              value={costFilter}
              onChange={(e) => setCostFilter(e.target.value as 'all' | CostTier)}
              className="v22-subcard rounded-xl px-2.5 py-1.5 text-xs font-bold"
            >
              <option value="all">Cost: All</option>
              <option value="Zero Cost">Zero Cost</option>
              <option value="Low Cost">Low Cost</option>
            </select>

            <select
              aria-label="Filter by Effort Tier"
              value={effortFilter}
              onChange={(e) => setEffortFilter(e.target.value as 'all' | EffortTier)}
              className="v22-subcard rounded-xl px-2.5 py-1.5 text-xs font-bold"
            >
              <option value="all">Effort: All</option>
              <option value="Instant Tweak">Quick tweak</option>
              <option value="Habit">Habit</option>
            </select>

            <select
              aria-label="Filter by Adoption Status"
              value={adoptionFilter}
              onChange={(e) =>
                setAdoptionFilter(e.target.value as 'all' | 'adopted' | 'unadopted')
              }
              className="v22-subcard rounded-xl px-2.5 py-1.5 text-xs font-bold"
            >
              <option value="all">Status: All</option>
              <option value="adopted">Adopted ({adoptedQuickWins.length})</option>
              <option value="unadopted">
                Not Yet Adopted ({QUICK_WINS_CATALOG.length - adoptedQuickWins.length})
              </option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Action Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredCatalog.map((item, idx) => {
          const isAdopted = adoptedQuickWins.includes(item.id);
          const meta = STREAM_METADATA[item.stream];
          const isStepsOpen = expandedStepsId === item.id;
          const cardDelay = Math.min(idx, 8) * 40;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16, scale: 0.975, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.42, delay: 0.1 + cardDelay / 1000, ease: BENTO_EASE }}
              whileHover={{ y: -3 }}
              className={`v22-card v22-card-interactive v22-shimmer rounded-[22px] p-5 flex flex-col justify-between transition-colors ${
                isAdopted ? 'ring-1 ring-emerald-500/70' : ''
              }`}
              style={shimmerDelayStyle(160 + cardDelay)}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <CategoryBadge streamKey={item.stream} />
                  <span className="text-xs font-mono tabular-nums font-semibold v22-accent-text whitespace-nowrap">
                    −{formatEmissionMass(item.monthlyKgSaved, profile.unitSystem, locale)}{' '}
                    {unitShort.split(' ')[0]}/mo
                  </span>
                </div>

                <h3 className="text-sm font-bold leading-snug">
                  {item.title}
                </h3>

                <p className="text-xs v22-muted leading-relaxed">{item.mechanism}</p>

                {/* Metrics Row */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="p-2.5 rounded-xl v22-subcard">
                    <div className="text-[10px] v22-muted">Stream cut</div>
                    <div className="font-mono tabular-nums text-xs font-bold mt-0.5" style={{ color: meta.color }}>
                      −{item.categorySavingPercent}%
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl v22-subcard">
                    <div className="text-[10px] v22-muted">Monthly</div>
                    <div className="font-mono tabular-nums text-xs font-bold v22-accent-text mt-0.5">
                      {formatCurrency(item.monthlyUsdSaved, profile.currency)}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl v22-subcard">
                    <div className="text-[10px] v22-muted">Trees/yr</div>
                    <div className="font-mono tabular-nums text-xs font-bold flex items-center gap-1 mt-0.5">
                      <TreePine className="w-3 h-3 v22-accent-text" />
                      {item.annualTreesEquivalent}
                    </div>
                  </div>
                </div>

                {/* Expandable 3-Step Implementation Guide */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedStepsId((prev) => (prev === item.id ? null : item.id))
                    }
                    className="w-full flex items-center justify-between text-xs font-semibold v22-accent-text hover:underline py-1"
                  >
                    <span>3-step guide ({item.effortTier} · {item.costTier})</span>
                    {isStepsOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <AnimatePresence initial={false}>
                    {isStepsOpen && (
                      <motion.ol
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="mt-2 space-y-1.5 text-xs v22-subcard p-3 rounded-xl list-decimal list-inside overflow-hidden"
                      >
                        {item.steps.map((stepText, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {stepText}
                          </li>
                        ))}
                      </motion.ol>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t v22-divider flex items-center justify-between gap-2">
                <span className="text-xs font-mono tabular-nums v22-muted">
                  {(item.monthlyKgSaved * 12).toFixed(0)} kg CO₂e/yr
                </span>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => toggleQuickWin(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                    isAdopted
                      ? 'bg-emerald-600 text-white'
                      : 'v22-btn-primary'
                  }`}
                >
                  {isAdopted && <Check className="w-3.5 h-3.5" />}
                  {isAdopted ? 'Adopted' : 'Adopt action'}
                </motion.button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
