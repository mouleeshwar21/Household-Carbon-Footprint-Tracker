import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Save,
  Sparkles,
  SlidersHorizontal,
  Info,
  Eye,
  X,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import {
  ActivityInputsMetric,
  ActivityStreamKey,
  STREAM_KEYS,
  STREAM_METADATA,
  REGION_GRID_PRESETS,
  calculateHouseholdFootprint,
  fromDisplayUnit,
  toDisplayUnit,
  formatEmissionMass,
  formatCurrency,
} from '../utils/calculations';
import { QUICK_WINS_CATALOG } from '../utils/quickWins';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { STREAM_ICON_MAP, CategoryBadge } from '../components/ui/CategoryBadge';
import {
  BENTO_EASE,
  bentoCardVariants,
  bentoContainerVariants,
  shimmerDelayStyle,
} from '../components/ui/bentoMotion';

type ArchetypeLevel = 'minimal' | 'moderate' | 'heavy';

const STREAM_INPUT_CONFIG: Record<
  ActivityStreamKey,
  {
    field: keyof ActivityInputsMetric;
    conversion:
      | 'kwh'
      | 'mass'
      | 'liquidFuel'
      | 'distance'
      | 'naturalGas'
      | 'waterVolume';
    maxSlider: number;
    step: number;
    archetypes: Record<ArchetypeLevel, { value: number; label: string; desc: string }>;
  }
> = {
  electricity: {
    field: 'electricityKwh',
    conversion: 'kwh',
    maxSlider: 1500,
    step: 10,
    archetypes: {
      minimal: { value: 130, label: 'Minimal', desc: 'Fans + LEDs (~130 kWh)' },
      moderate: { value: 280, label: 'Moderate', desc: 'Fridge + 1 AC (~280 kWh)' },
      heavy: { value: 680, label: 'Heavy', desc: 'Multi-AC / High load (~680 kWh)' },
    },
  },
  cookingGas: {
    field: 'lpgKg',
    conversion: 'mass',
    maxSlider: 60,
    step: 0.5,
    archetypes: {
      minimal: { value: 7, label: 'Minimal', desc: '0.5 cylinder (~7 kg)' },
      moderate: { value: 14.2, label: 'Standard', desc: '1 LPG cylinder (14.2 kg)' },
      heavy: { value: 28.4, label: 'Large Family', desc: '2 LPG cylinders (28.4 kg)' },
    },
  },
  petrol: {
    field: 'petrolLitres',
    conversion: 'liquidFuel',
    maxSlider: 300,
    step: 2,
    archetypes: {
      minimal: { value: 15, label: 'Light Two-Wheeler', desc: '~15 L/mo' },
      moderate: { value: 55, label: 'Mixed Commute', desc: '~55 L/mo' },
      heavy: { value: 140, label: 'Daily Car Driver', desc: '~140 L/mo' },
    },
  },
  diesel: {
    field: 'dieselLitres',
    conversion: 'liquidFuel',
    maxSlider: 250,
    step: 2,
    archetypes: {
      minimal: { value: 0, label: 'None', desc: 'No diesel car (0 L)' },
      moderate: { value: 40, label: 'Occasional SUV', desc: '~40 L/mo' },
      heavy: { value: 120, label: 'Highway Commute', desc: '~120 L/mo' },
    },
  },
  airTravel: {
    field: 'aviationKm',
    conversion: 'distance',
    maxSlider: 6000,
    step: 50,
    archetypes: {
      minimal: { value: 0, label: 'Ground Only', desc: 'No flights this month' },
      moderate: { value: 600, label: 'Short Domestic', desc: '~600 km/mo avg' },
      heavy: { value: 2400, label: 'Frequent Flyer', desc: '~2,400 km/mo' },
    },
  },
  naturalGas: {
    field: 'naturalGasM3',
    conversion: 'naturalGas',
    maxSlider: 150,
    step: 1,
    archetypes: {
      minimal: { value: 6, label: 'Stove Only', desc: '~6 SCM/mo' },
      moderate: { value: 20, label: 'Kitchen + Geyser', desc: '~20 SCM/mo' },
      heavy: { value: 55, label: 'Winter Heating', desc: '~55 SCM/mo' },
    },
  },
  water: {
    field: 'waterM3',
    conversion: 'waterVolume',
    maxSlider: 80,
    step: 1,
    archetypes: {
      minimal: { value: 10, label: 'Low-Flow', desc: '~10 kL/mo' },
      moderate: { value: 20, label: 'Standard Family', desc: '~20 kL/mo' },
      heavy: { value: 40, label: 'Garden + High Use', desc: '~40 kL/mo' },
    },
  },
  waste: {
    field: 'solidWasteKg',
    conversion: 'mass',
    maxSlider: 150,
    step: 1,
    archetypes: {
      minimal: { value: 18, label: 'Composting Home', desc: '~18 kg/mo' },
      moderate: { value: 38, label: 'Average Bins', desc: '~38 kg/mo' },
      heavy: { value: 75, label: 'High Packaging', desc: '~75 kg/mo' },
    },
  },
};

export const CalculatorPage: React.FC = () => {
  const {
    profile,
    draftInputs,
    updateDraftInputs,
    updateProfile,
    upsertAuditRecord,
    adoptedQuickWins,
    toggleQuickWin,
    t,
    locale,
  } = useCarbon();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'all' | ActivityStreamKey>('all');
  const [auditMonth, setAuditMonth] = useState<string>('2026-11');
  const [auditNotes, setAuditNotes] = useState<string>(
    'Updated 8-stream household carbon audit.'
  );
  const [savedBanner, setSavedBanner] = useState<boolean>(false);
  const [showAdvancedOffsets, setShowAdvancedOffsets] = useState<boolean>(false);
  const [showGuestReportModal, setShowGuestReportModal] = useState<boolean>(false);

  const unitSystem = profile.unitSystem;
  const isEasyMode = profile.easyVisualMode;

  // Instant 0ms reactive calculation
  const liveInputs: ActivityInputsMetric = {
    ...draftInputs,
    regionId: profile.country,
    householdMembers: profile.members,
  };
  const liveResult = calculateHouseholdFootprint(liveInputs, unitSystem);
  const unitShort = unitSystem === 'imperial' ? 'lbs CO₂e' : 'kg CO₂e';

  const handleDisplayFieldChange = (
    key: keyof ActivityInputsMetric,
    displayVal: number,
    conversionType:
      | 'mass'
      | 'liquidFuel'
      | 'naturalGas'
      | 'waterVolume'
      | 'distance'
      | 'area'
      | 'kwh'
  ) => {
    const metricVal = Math.max(0, fromDisplayUnit(displayVal, conversionType, unitSystem));
    updateDraftInputs({ [key]: Number(metricVal.toFixed(2)) });
  };

  const handleSaveMonthlyRecord = () => {
    const [year, monthNum] = auditMonth.split('-');
    const dateObj = new Date(Number(year), Number(monthNum) - 1, 15);
    const label = dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    upsertAuditRecord({
      id: `audit-${auditMonth}`,
      month: auditMonth,
      label,
      createdAt: new Date().toISOString(),
      inputs: liveInputs,
      result: liveResult,
      notes: auditNotes,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3500);
  };

  // Top 3 relevant Quick Wins tailored to the live Peak Stream Driver
  const peakQuickWins = QUICK_WINS_CATALOG.filter(
    (q) => q.stream === liveResult.peakStream.key || q.category === liveResult.peakCategory.key
  ).slice(0, 3);

  const visibleStreams =
    activeTab === 'all' ? STREAM_KEYS : STREAM_KEYS.filter((k) => k === activeTab);

  const parisBadge =
    liveResult.parisScoreStatus === 'aligned'
      ? {
          dot: '',
          label: 'Paris Aligned (≤167 kg/person)',
          className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
        }
      : liveResult.parisScoreStatus === 'moderate'
      ? {
          dot: '',
          label: `Moderate (${liveResult.parisAlignmentRatio}x Paris Cap)`,
          className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
        }
      : {
          dot: '',
          label: `High (${liveResult.parisAlignmentRatio}x Paris Cap)`,
          className: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
        };

  return (
    <motion.div
      variants={bentoContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-7 pb-24"
    >
      {/* Top Bar: Calculator Mode Switcher & Grid Context */}
      <motion.div
        variants={bentoCardVariants}
        className="v22-card v22-shimmer rounded-[28px] p-6 sm:p-7"
        style={shimmerDelayStyle(40)}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b v22-divider">
          <div>
            <p className="text-xs v22-muted mb-1">
              8 activity streams · CEA, IPCC &amp; DEFRA factors · {unitSystem === 'metric' ? 'Metric' : 'Imperial'}
            </p>
            <h1 className="text-2xl font-bold tracking-tight">
              Household carbon calculator
            </h1>
          </div>

          {/* Easy Visual Mode vs Standard Billing Mode Toggle */}
          <div className="flex items-center gap-1.5 v22-subcard p-1 rounded-xl self-start">
            <button
              type="button"
              onClick={() => updateProfile({ easyVisualMode: false })}
              className={`relative px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                !isEasyMode
                  ? 'text-[var(--text-primary-btn)]'
                  : 'v22-muted hover:opacity-100'
              }`}
            >
              {!isEasyMode && (
                <motion.span
                  layoutId="calcModePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg v22-btn-primary shadow-xs"
                />
              )}
              <span className="relative z-10">{t.technicalMode}</span>
            </button>
            <button
              type="button"
              onClick={() => updateProfile({ easyVisualMode: true })}
              className={`relative px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                isEasyMode
                  ? 'text-[var(--text-primary-btn)]'
                  : 'v22-muted hover:opacity-100'
              }`}
            >
              {isEasyMode && (
                <motion.span
                  layoutId="calcModePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg v22-btn-primary shadow-xs"
                />
              )}
              <span className="relative z-10">{t.easyVisualMode}</span>
            </button>
          </div>
        </div>

        {/* Regional Grid, Custom Grid Factor, Rooftop Solar Offset & Household Size Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          <div>
            <label className="block text-xs font-bold mb-1.5">
              Country / Regional Grid Preset
            </label>
            <select
              value={profile.country}
              onChange={(e) => updateProfile({ country: e.target.value })}
              className="w-full px-3 py-2 text-xs font-semibold v22-input rounded-xl"
            >
              {REGION_GRID_PRESETS.map((reg) => (
                <option key={reg.id} value={reg.id}>
                  {reg.name} ({reg.factorKgPerKwh} kg CO₂e/kWh)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">
              Custom Grid Factor (kg CO₂e/kWh)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="2.0"
              placeholder={`Default: ${liveResult.effectiveGridFactorKgPerKwh}`}
              value={
                typeof draftInputs.customGridFactorKgPerKwh === 'number'
                  ? draftInputs.customGridFactorKgPerKwh
                  : ''
              }
              onChange={(e) =>
                updateDraftInputs({
                  customGridFactorKgPerKwh:
                    e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                })
              }
              className="w-full px-3 py-2 text-xs font-mono tabular-nums v22-input rounded-xl"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span>Solar offset (%)</span>
              <span className="font-mono tabular-nums v22-accent-text">
                {draftInputs.solarOffsetPercent || 0}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={draftInputs.solarOffsetPercent || 0}
              onChange={(e) =>
                updateDraftInputs({ solarOffsetPercent: Number(e.target.value) })
              }
              className="w-full accent-emerald-600 mt-1.5"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">
              Household members
            </label>
            <input
              type="number"
              min={1}
              max={25}
              value={profile.members}
              onChange={(e) =>
                updateProfile({ members: Math.max(1, Number(e.target.value)) })
              }
              className="w-full px-3 py-2 text-xs font-mono tabular-nums v22-input rounded-xl"
            />
          </div>
        </div>
      </motion.div>

      {/* 8-Stream Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 v22-subcard p-1.5 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`relative px-3 py-1.5 text-xs font-bold rounded-xl transition-colors ${
              activeTab === 'all'
                ? 'text-[var(--text-primary-btn)]'
                : 'v22-muted hover:opacity-100'
            }`}
          >
            {activeTab === 'all' && (
              <motion.span
                layoutId="calcStreamTab"
                transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                className="absolute inset-0 rounded-xl v22-btn-primary shadow-xs"
              />
            )}
            <span className="relative z-10">All 8 Streams</span>
          </button>
          {STREAM_KEYS.map((key) => {
            const meta = STREAM_METADATA[key];
            const isSelected = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors ${
                  isSelected
                    ? 'text-white'
                    : 'v22-muted hover:opacity-100'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="calcStreamTab"
                    transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                    className="absolute inset-0 rounded-xl shadow-xs"
                    style={{ backgroundColor: meta.color }}
                  />
                )}
                <span
                  className="relative z-10 w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: isSelected ? '#ffffff' : meta.color }}
                />
                <span className="relative z-10">{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 8 Category Input Cards in a Responsive 2×4 Grid */}
      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {visibleStreams.map((streamKey, idx) => {
          const meta = STREAM_METADATA[streamKey];
          const config = STREAM_INPUT_CONFIG[streamKey];
          const streamOutput = liveResult.streams[streamKey];
          const IconComponent = STREAM_ICON_MAP[streamKey];
          const rawMetricVal = Number(draftInputs[config.field] || 0);
          const displayVal = toDisplayUnit(rawMetricVal, config.conversion, unitSystem);
          const unitLabel = unitSystem === 'metric' ? meta.unitMetric : meta.unitImperial;

          return (
            <motion.section
              layout
              initial={{ opacity: 0, y: 16, scale: 0.975, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.42, delay: idx * 0.04, ease: BENTO_EASE }}
              key={streamKey}
              className="v22-card v22-card-interactive v22-shimmer rounded-[22px] p-5 flex flex-col justify-between"
              style={shimmerDelayStyle(80 + idx * 45)}
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: `${meta.color}1c`,
                        color: meta.color,
                      }}
                    >
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold truncate">{meta.shortLabel}</h2>
                      <p className="text-[11px] font-mono v22-muted truncate">
                        {meta.factorKgPerUnit} kg/{meta.unitMetric.split('/')[0]} · {meta.source}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-mono tabular-nums v22-muted shrink-0">
                    {streamOutput.sharePercent}%
                  </span>
                </div>

                {/* Live Emission Output */}
                <div className="p-3 rounded-2xl v22-subcard flex items-baseline justify-between">
                  <span className="text-[11px] font-semibold opacity-70">Monthly CO₂e</span>
                  <div className="font-mono tabular-nums text-lg font-extrabold" style={{ color: meta.color }}>
                    <AnimatedCounter
                      value={streamOutput.displayValue}
                      decimals={1}
                      suffix={` ${unitShort}`}
                    />
                  </div>
                </div>

                {/* Easy Visual Mode Archetypes */}
                {isEasyMode && (
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['minimal', 'moderate', 'heavy'] as const).map((lvl) => {
                      const arch = config.archetypes[lvl];
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => updateDraftInputs({ [config.field]: arch.value })}
                          className="p-2 rounded-xl v22-subcard hover:ring-1 hover:ring-emerald-500 text-left transition-all"
                        >
                          <div className="text-[11px] font-semibold">{arch.label}</div>
                          <div className="text-[10px] v22-muted truncate">{arch.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Bidirectional Range Slider + Numeric Input */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold opacity-80">
                      Usage ({unitLabel})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={config.step}
                      value={displayVal}
                      onChange={(e) =>
                        handleDisplayFieldChange(
                          config.field,
                          Number(e.target.value),
                          config.conversion
                        )
                      }
                      className="w-24 px-2.5 py-1 text-right font-mono tabular-nums text-xs font-bold v22-input rounded-xl"
                    />
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={config.maxSlider}
                    step={config.step}
                    value={Math.min(config.maxSlider, rawMetricVal)}
                    onChange={(e) =>
                      updateDraftInputs({ [config.field]: Number(e.target.value) })
                    }
                    className="w-full cursor-pointer"
                    style={{ accentColor: meta.color }}
                  />
                </div>
              </div>

              {/* Context Hint */}
              <div className="pt-3 mt-4 border-t v22-divider flex items-start gap-1.5 text-[11px] v22-muted">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: meta.color }} />
                <span>{meta.contextHint}</span>
              </div>
            </motion.section>
          );
        })}
      </motion.div>

      {/* Expandable Secondary Sub-Streams & Offsets (Solar Net Metering, EV, Composting, Transit) */}
      <motion.div
        variants={bentoCardVariants}
        className="v22-card v22-shimmer rounded-[24px] p-5"
        style={shimmerDelayStyle(260)}
      >
        <button
          type="button"
          onClick={() => setShowAdvancedOffsets((prev) => !prev)}
          className="w-full flex items-center justify-between text-left"
        >
          <div>
            <div className="text-xs font-semibold v22-accent-text">
              Clean offsets &amp; secondary mobility
            </div>
            <div className="text-sm font-bold">
              Rooftop solar export, EV distance, public transit &amp; composting credits
            </div>
          </div>
          <span className="p-2 rounded-xl v22-subcard">
            {showAdvancedOffsets ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {showAdvancedOffsets && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5 mt-4 border-t v22-divider">
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Solar Net Metering Export (kWh/mo)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={draftInputs.solarNetMeteringKwh}
                    onChange={(e) =>
                      updateDraftInputs({ solarNetMeteringKwh: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full px-3 py-2 text-xs font-mono v22-input rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Electric Vehicle Distance (km/mo)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={draftInputs.evKm}
                    onChange={(e) =>
                      updateDraftInputs({ evKm: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full px-3 py-2 text-xs font-mono v22-input rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Public Transit: Metro / Bus (km/mo)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={draftInputs.publicTransitKm}
                    onChange={(e) =>
                      updateDraftInputs({ publicTransitKm: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full px-3 py-2 text-xs font-mono v22-input rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold v22-accent-text mb-1">
                    Composted Organic Waste Credit (kg/mo)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={draftInputs.compostedWasteKg}
                    onChange={(e) =>
                      updateDraftInputs({ compostedWasteKg: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full px-3 py-2 text-xs font-mono v22-input border-emerald-500/40 rounded-xl"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Dynamic Instant Quick Wins Callout (Matched to Peak Activity Stream) */}
      <motion.section
        variants={bentoCardVariants}
        className="v22-card v22-shimmer rounded-[28px] p-6"
        style={shimmerDelayStyle(320)}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b v22-divider">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 v22-accent-text" />
            <div>
              <div className="text-xs v22-muted">
                Quick wins · Matched to peak stream ({liveResult.peakStream.label})
              </div>
              <h2 className="text-base font-bold">
                Immediate Actions to Cut Your {liveResult.peakStream.label} Emissions
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/recommendations')}
            className="inline-flex items-center gap-1.5 text-xs font-bold v22-accent-text hover:opacity-80"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Open Full Decarbonization Engine →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          {peakQuickWins.map((action) => {
            const isAdopted = adoptedQuickWins.includes(action.id);
            return (
              <div
                key={action.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                  isAdopted
                    ? 'border-emerald-600 bg-emerald-500/10'
                    : 'v22-subcard'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <CategoryBadge streamKey={action.stream} />
                    <span className="font-mono tabular-nums font-bold v22-accent-text">
                      -{formatEmissionMass(action.monthlyKgSaved, unitSystem, locale)} {unitShort}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold">{action.title}</h3>
                  <p className="text-xs v22-muted mt-1 leading-relaxed">{action.mechanism}</p>
                </div>

                <div className="pt-3 mt-3 border-t v22-divider flex items-center justify-between gap-2">
                  <span className="font-mono tabular-nums text-xs font-semibold">
                    Saves {formatCurrency(action.monthlyUsdSaved, profile.currency)}/mo
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleQuickWin(action.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                      isAdopted
                        ? 'bg-emerald-600 text-white'
                        : 'v22-btn-primary'
                    }`}
                  >
                    {isAdopted && <Check className="w-3 h-3" />}
                    {isAdopted ? 'Adopted' : 'I Adopted This'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* Save Monthly Audit Bar */}
      <motion.section
        variants={bentoCardVariants}
        className="v22-card v22-shimmer rounded-[28px] p-6"
        style={shimmerDelayStyle(380)}
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            <div>
              <label className="block text-xs font-bold mb-1">Billing Month (YYYY-MM)</label>
              <input
                type="month"
                value={auditMonth}
                onChange={(e) => setAuditMonth(e.target.value)}
                className="w-full px-3.5 py-2 text-xs font-mono v22-input rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Audit Verification Notes</label>
              <input
                type="text"
                value={auditNotes}
                onChange={(e) => setAuditNotes(e.target.value)}
                className="w-full px-3.5 py-2 text-xs v22-input rounded-xl"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {savedBanner && (
              <span className="text-xs font-bold v22-accent-text">
                Audit saved to Historical Ledger!
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowGuestReportModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold v22-subcard rounded-xl hover:opacity-90 transition-opacity"
            >
              <Eye className="w-4 h-4" />
              See Full Report
            </button>
            <button
              type="button"
              onClick={handleSaveMonthlyRecord}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold v22-btn-primary rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <Save className="w-4 h-4" />
              {t.saveMonthlyAudit}
            </button>
          </div>
        </div>
      </motion.section>

      {/* Report Preview Modal */}
      <AnimatePresence>
        {showGuestReportModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="v22-card rounded-[28px] max-w-2xl w-full p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-start justify-between gap-4 border-b v22-divider pb-4">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider v22-accent-text">
                    Footprint breakdown
                  </span>
                  <h3 className="text-xl font-bold">
                    {profile.householdName} — Carbon report
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuestReportModal(false)}
                  className="p-1.5 rounded-xl v22-subcard"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-2xl v22-subcard">
                  <div className="text-[10px] v22-muted">Total Monthly</div>
                  <div className="text-base font-bold font-mono tabular-nums mt-0.5">
                    {liveResult.totalKgCO2e} kg
                  </div>
                </div>
                <div className="p-3 rounded-2xl v22-subcard">
                  <div className="text-[10px] v22-muted">Per person</div>
                  <div className="text-base font-bold font-mono tabular-nums mt-0.5">
                    {liveResult.perCapitaKgCO2e} kg
                  </div>
                </div>
                <div className="p-3 rounded-2xl v22-subcard">
                  <div className="text-[10px] v22-muted">Peak Source</div>
                  <div className="text-sm font-bold mt-0.5 truncate">
                    {liveResult.peakStream.label}
                  </div>
                </div>
                <div className="p-3 rounded-2xl v22-subcard">
                  <div className="text-[10px] v22-muted">Paris 1.5°C Target</div>
                  <div className="text-sm font-bold font-mono tabular-nums mt-0.5">
                    {liveResult.parisAlignmentRatio}×
                  </div>
                </div>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {liveResult.streamList.map((st) => (
                  <div key={st.key} className="flex items-center justify-between text-xs py-1.5 border-b v22-divider">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: st.color }}
                      />
                      <span className="font-bold">{st.label}</span>
                    </div>
                    <div className="font-mono tabular-nums">
                      <strong>{st.kgCO2e} kg CO₂e</strong> ({st.sharePercent}%)
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowGuestReportModal(false)}
                  className="px-4 py-2 text-xs font-bold v22-subcard rounded-xl"
                >
                  Continue Editing
                </button>
                <div className="flex items-center gap-2">
                  {profile.isGuest && (
                    <button
                      type="button"
                      onClick={() => navigate('/register')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-emerald-600 text-white rounded-xl"
                    >
                      Create Account to Save History
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      handleSaveMonthlyRecord();
                      setShowGuestReportModal(false);
                      navigate('/dashboard');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold v22-btn-primary rounded-xl"
                  >
                    Save & Open Dashboard
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Real-Time Sticky Summary Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 v22-card rounded-none border-x-0 border-b-0 px-6 py-3 shadow-2xl no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <div>
              <div className="text-[10px] v22-muted font-mono">Total monthly</div>
              <div className="font-mono tabular-nums text-lg font-bold">
                <AnimatedCounter
                  value={liveResult.totalDisplay}
                  decimals={1}
                  suffix={` ${unitShort}`}
                />
              </div>
            </div>

            <div className="h-7 w-px bg-current/15 hidden sm:block" />

            <div>
              <div className="text-[10px] v22-muted font-mono">
                Per person ({profile.members})
              </div>
              <div className="font-mono tabular-nums text-lg font-bold">
                <AnimatedCounter
                  value={liveResult.perCapitaDisplay}
                  decimals={1}
                  suffix={` ${unitShort}`}
                />
              </div>
            </div>

            <div className="h-7 w-px bg-current/15 hidden sm:block" />

            <div>
              <div className="text-[10px] v22-muted font-mono">Top source</div>
              <div className="text-xs font-semibold flex items-center gap-1.5 mt-0.5">
                <CategoryBadge
                  streamKey={liveResult.peakStream.key}
                  sharePercent={liveResult.peakStream.sharePercent}
                />
              </div>
            </div>

            <div className="h-7 w-px bg-current/15 hidden md:block" />

            <div className="hidden md:block">
              <div className="text-[10px] v22-muted font-mono">Paris 1.5°C</div>
              <div className="text-xs font-semibold mt-0.5">
                {parisBadge.label}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveMonthlyRecord}
            className="px-4 py-2 text-xs font-bold v22-btn-primary rounded-xl whitespace-nowrap shadow-sm"
          >
            Save record
          </button>
        </div>
      </div>
    </motion.div>
  );
};
