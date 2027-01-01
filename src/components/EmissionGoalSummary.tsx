import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import { Minus, Plus, Target } from 'lucide-react';
import {
  CalculationResult,
  CONVERSIONS,
  UnitSystem,
  formatEmissionMass,
} from '../utils/calculations';
import { GoalPresetType, GoalSettings } from '../services/carbonApi';
import { useCarbon } from '../context/CarbonContext';

interface EmissionGoalSummaryProps {
  currentResult: CalculationResult;
  baselineKg: number;
  adoptedMonthlyKgSaved: number;
  goalSettings: GoalSettings;
  onUpdateGoal: (settings: GoalSettings) => void;
  unitSystem: UnitSystem;
  locale: string;
}

export const EmissionGoalSummary: React.FC<EmissionGoalSummaryProps> = ({
  currentResult,
  baselineKg,
  adoptedMonthlyKgSaved,
  goalSettings,
  onUpdateGoal,
  unitSystem,
  locale,
}) => {
  const { theme } = useCarbon();
  const [pathwayView, setPathwayView] = useState<'trajectory' | 'budget'>('trajectory');

  const mult = unitSystem === 'imperial' ? CONVERSIONS.KG_TO_LBS : 1;
  const unitShort = unitSystem === 'imperial' ? 'lbs' : 'kg';

  const getTargetCapKg = (): number => {
    switch (goalSettings.preset) {
      case 'modest_10':
        return Math.round(baselineKg * 0.9);
      case 'standard_15':
        return Math.round(baselineKg * 0.85);
      case 'paris_25':
        return Math.round(
          Math.min(baselineKg * 0.75, currentResult.parisTargetTotalKg)
        );
      case 'custom':
      default:
        return Math.max(50, goalSettings.customCapKg || Math.round(baselineKg * 0.85));
    }
  };

  const targetCapKg = getTargetCapKg();
  const actualKg = currentResult.totalKgCO2e;
  const netProjectedKg = Math.max(0, actualKg - adoptedMonthlyKgSaved);
  const remainingReductionNeededKg = Math.max(0, netProjectedKg - targetCapKg);

  const rawProgressPct =
    netProjectedKg <= targetCapKg
      ? 100
      : Math.max(12, Math.min(99, Math.round((targetCapKg / netProjectedKg) * 100)));

  const radialData = [
    {
      name: 'Goal Alignment',
      value: rawProgressPct,
      fill: theme.chartPrimary,
    },
  ];

  const trajectoryData = [
    {
      stage: 'Initial Baseline',
      value: Number((baselineKg * mult).toFixed(1)),
      color: theme.chartText,
    },
    {
      stage: 'Current Actual',
      value: Number((actualKg * mult).toFixed(1)),
      color: theme.chartSecondary,
    },
    {
      stage: 'Net After Quick Wins',
      value: Number((netProjectedKg * mult).toFixed(1)),
      color: theme.chartPrimary,
    },
    {
      stage: 'Paris 1.5°C Budget',
      value: Number((currentResult.parisTargetTotalKg * mult).toFixed(1)),
      color: '#10b981',
    },
  ];

  const categoryBudgetData = currentResult.streamList.map((st) => ({
    name: st.label.split(' ')[0],
    actual: Number((st.kgCO2e * mult).toFixed(1)),
    budget: Number((st.fairShareBudgetKg * mult).toFixed(1)),
    color: st.color,
    overBudget: st.kgCO2e > st.fairShareBudgetKg,
  }));

  const handlePresetSelect = (preset: GoalPresetType) => {
    let nextCap = goalSettings.customCapKg;
    if (preset === 'modest_10') nextCap = Math.round(baselineKg * 0.9);
    if (preset === 'standard_15') nextCap = Math.round(baselineKg * 0.85);
    if (preset === 'paris_25')
      nextCap = Math.round(Math.min(baselineKg * 0.75, currentResult.parisTargetTotalKg));
    onUpdateGoal({ preset, customCapKg: nextCap });
  };

  const adjustCustomCap = (deltaKg: number) => {
    const nextCap = Math.max(50, Math.round(targetCapKg + deltaKg));
    onUpdateGoal({ preset: 'custom', customCapKg: nextCap });
  };

  return (
    <section
      aria-labelledby="goal-suite-heading"
      className="v22-card v22-shimmer rounded-[24px] p-6"
      style={{ '--reveal-delay': '320ms' } as React.CSSProperties}
    >
      {/* Header & Target Presets */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b v22-divider">
        <div>
          <p className="text-xs v22-muted">Monthly reduction target</p>
          <h2 id="goal-suite-heading" className="text-base font-bold tracking-tight mt-0.5">
            Goal progress &amp; Paris pathway
          </h2>
        </div>

        {/* Target Presets Segmented Control */}
        <div className="flex flex-wrap items-center gap-1 v22-subcard p-1 rounded-xl self-start">
          {(
            [
              { id: 'modest_10', label: '−10%' },
              { id: 'standard_15', label: '−15%' },
              { id: 'paris_25', label: 'Paris 1.5°C' },
              { id: 'custom', label: 'Custom' },
            ] as const
          ).map((item) => {
            const active = goalSettings.preset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePresetSelect(item.id)}
                className={`relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-[var(--text-primary-btn)]' : 'v22-muted hover:opacity-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="goalPresetPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg v22-btn-primary shadow-xs"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Radial Progress Left + Composed Pathway Chart Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-center">
        <div className="lg:col-span-5 flex flex-col justify-between border-b lg:border-b-0 lg:border-r v22-divider pb-6 lg:pb-0 lg:pr-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium v22-muted">
              Cap alignment
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => adjustCustomCap(-15)}
                aria-label="Decrease monthly carbon cap"
                className="w-7 h-7 rounded-lg v22-subcard hover:opacity-80 flex items-center justify-center"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono tabular-nums text-xs font-semibold px-2">
                {formatEmissionMass(targetCapKg, unitSystem, locale)} {unitShort}
              </span>
              <button
                type="button"
                onClick={() => adjustCustomCap(15)}
                aria-label="Increase monthly carbon cap"
                className="w-7 h-7 rounded-lg v22-subcard hover:opacity-80 flex items-center justify-center"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="h-52 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="70%"
                outerRadius="92%"
                barSize={14}
                data={radialData}
                startAngle={210}
                endAngle={-30}
              >
                <PolarAngleAxis
                  type="number"
                  domain={[0, 100]}
                  angleAxisId={0}
                  tick={false}
                />
                <RadialBar
                  background={{ fill: theme.chartGrid }}
                  dataKey="value"
                  cornerRadius={8}
                  isAnimationActive={true}
                  animationBegin={220}
                  animationDuration={850}
                  animationEasing="ease-out"
                />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="font-mono tabular-nums text-3xl font-bold tracking-tight">
                {rawProgressPct}%
              </span>
              <span className="text-xs v22-muted mt-0.5">
                {netProjectedKg <= targetCapKg ? 'Target achieved' : 'Of monthly cap'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t v22-divider text-left">
            <div>
              <div className="text-xs v22-muted">Cap</div>
              <div className="font-mono tabular-nums text-sm font-bold mt-0.5">
                {formatEmissionMass(targetCapKg, unitSystem, locale)} {unitShort}
              </div>
            </div>
            <div>
              <div className="text-xs v22-muted">Projected</div>
              <div className="font-mono tabular-nums text-sm font-bold v22-accent-text mt-0.5">
                {formatEmissionMass(netProjectedKg, unitSystem, locale)} {unitShort}
              </div>
            </div>
            <div>
              <div className="text-xs v22-muted">Remaining</div>
              <div className="font-mono tabular-nums text-sm font-bold mt-0.5">
                {remainingReductionNeededKg > 0
                  ? `${formatEmissionMass(remainingReductionNeededKg, unitSystem, locale)} ${unitShort}`
                  : `0 ${unitShort}`}
              </div>
            </div>
          </div>
        </div>

        {/* Right 7 cols: Dual Pathway View Switcher & ComposedChart */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-bold">
                {pathwayView === 'trajectory'
                  ? 'Trajectory View: Baseline vs Actual vs Adopted Quick Wins'
                  : 'Category Budget View: Actual vs Fair-Share Carbon Allocation'}
              </span>
            </div>

            <div className="flex items-center gap-1 v22-subcard p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setPathwayView('trajectory')}
                className={`relative px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  pathwayView === 'trajectory'
                    ? 'text-[var(--text-primary-btn)]'
                    : 'v22-muted hover:opacity-100'
                }`}
              >
                {pathwayView === 'trajectory' && (
                  <motion.span
                    layoutId="pathwayViewPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg v22-btn-primary shadow-xs"
                  />
                )}
                <span className="relative z-10">Trajectory View</span>
              </button>
              <button
                type="button"
                onClick={() => setPathwayView('budget')}
                className={`relative px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  pathwayView === 'budget'
                    ? 'text-[var(--text-primary-btn)]'
                    : 'v22-muted hover:opacity-100'
                }`}
              >
                {pathwayView === 'budget' && (
                  <motion.span
                    layoutId="pathwayViewPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg v22-btn-primary shadow-xs"
                  />
                )}
                <span className="relative z-10">Category Budget View</span>
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={pathwayView}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full"
              >
                {pathwayView === 'trajectory' ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={trajectoryData}
                  margin={{ top: 16, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme.chartGrid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="stage"
                    tick={{ fontSize: 12, fill: theme.chartText }}
                    axisLine={{ stroke: theme.chartGrid }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: theme.chartText }}
                    axisLine={false}
                    tickLine={false}
                    unit={` ${unitShort}`}
                  />
                  <Tooltip
                    formatter={(val) => [`${val ?? 0} ${currentResult.unitLabel}`, 'Emissions']}
                    contentStyle={{
                      backgroundColor: theme.tooltipBg,
                      borderColor: theme.tooltipBorder,
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                      color: theme.isDark ? '#f8fafc' : '#111827',
                    }}
                  />
                  <ReferenceLine
                    y={Number((targetCapKg * mult).toFixed(1))}
                    stroke={theme.chartPrimary}
                    strokeDasharray="4 4"
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={44}>
                    {trajectoryData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Bar>
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={categoryBudgetData}
                  margin={{ top: 16, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme.chartGrid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: theme.chartText }}
                    axisLine={{ stroke: theme.chartGrid }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: theme.chartText }}
                    axisLine={false}
                    tickLine={false}
                    unit={` ${unitShort}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme.tooltipBg,
                      borderColor: theme.tooltipBorder,
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                      color: theme.isDark ? '#f8fafc' : '#111827',
                    }}
                  />
                  <Bar
                    dataKey="actual"
                    name={`Actual (${unitShort})`}
                    radius={[6, 6, 0, 0]}
                    barSize={28}
                  >
                    {categoryBudgetData.map((entry, index) => (
                      <Cell
                        key={`actual-${index}`}
                        fill={entry.overBudget ? theme.chartAccent : theme.chartPrimary}
                      />
                    ))}
                  </Bar>
                  <Bar
                    dataKey="budget"
                    name={`Fair-Share Paris Budget (${unitShort})`}
                    fill={theme.chartText}
                    radius={[6, 6, 0, 0]}
                    barSize={28}
                  />
                </ComposedChart>
              </ResponsiveContainer>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
