import React from 'react';
import { motion } from 'motion/react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { CalculationResult, UnitSystem } from '../../utils/calculations';
import { AnimatedCounter } from '../ui/AnimatedCounter';
import { shimmerDelayStyle } from '../ui/bentoMotion';

interface ScopeSummaryRowProps {
  result: CalculationResult;
  previousTotalKg: number;
  unitSystem: UnitSystem;
  periodLabel: string;
}

export const ScopeSummaryRow: React.FC<ScopeSummaryRowProps> = ({
  result,
  previousTotalKg,
  unitSystem,
  periodLabel,
}) => {
  const unitLabel = unitSystem === 'imperial' ? 'lbs CO₂e' : 'kg CO₂e';
  const deltaPercent =
    previousTotalKg > 0 ? ((result.totalKgCO2e - previousTotalKg) / previousTotalKg) * 100 : 0;
  const isLower = deltaPercent <= 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Solid Deep Forest Green Total Emissions Hero Card */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        style={shimmerDelayStyle(40)}
        className="lg:col-span-4 v22-shimmer rounded-[26px] bg-[#1f6240] dark:bg-[#1a5537] text-white p-6 flex flex-col justify-between gap-4 border border-[#2a754f]/40"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[15px] font-semibold text-white/95">Total Emissions</span>
          <span className="text-[11px] font-mono text-white/65">{periodLabel}</span>
        </div>

        <div className="flex items-baseline flex-wrap gap-2">
          <span className="text-3xl sm:text-[34px] font-bold tracking-tight tabular-nums leading-none">
            <AnimatedCounter value={result.totalDisplay} decimals={1} />
          </span>
          <span className="text-lg font-medium text-white/75">{unitLabel}</span>
        </div>

        <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#c4f153]">
          {isLower ? (
            <TrendingDown className="w-4 h-4 shrink-0" />
          ) : (
            <TrendingUp className="w-4 h-4 shrink-0 text-amber-300" />
          )}
          <span className={isLower ? 'text-[#c4f153]' : 'text-amber-300'}>
            {Math.abs(deltaPercent).toFixed(1)}% {isLower ? 'Lower' : 'Higher'} than previous
            month
          </span>
        </div>
      </motion.div>

      {/* White Scope Breakdown Card (Scope 1, 2, 3) */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        style={shimmerDelayStyle(90)}
        className="lg:col-span-8 v22-card v22-shimmer rounded-[26px] p-6 flex flex-col justify-between gap-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[17px] font-bold tracking-tight">Scope Breakdown</h2>
          <span className="text-[11px] v22-muted font-medium">GHG Protocol Classification</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-4">
          {(result.scopeList ?? []).map((scope) => (
            <div key={scope.key} className="space-y-1.5 min-w-0">
              <div className="text-[12px] font-semibold text-[#2b3a31] dark:text-white/80 truncate">
                {scope.title}
              </div>
              <div className="flex items-baseline flex-wrap gap-1.5">
                <span className="text-2xl sm:text-[26px] font-bold tracking-tight tabular-nums leading-none">
                  <AnimatedCounter value={scope.displayValue} decimals={1} />
                </span>
                <span className="text-sm font-medium v22-muted">
                  {unitSystem === 'imperial' ? 'lbs' : 'kg'} CO₂e
                </span>
              </div>
              <div className="text-[11px] v22-muted truncate" title={scope.subtitle}>
                {scope.sharePercent}% · {scope.subtitle}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
