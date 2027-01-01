import React, { useState, useEffect } from 'react';
import { Check, RefreshCw } from 'lucide-react';
import { CONVERSIONS, EmissionCategoryKey, UnitSystem } from '../utils/calculations';
import { DAILY_CLIMATE_TIPS } from '../utils/quickWins';
import { STORAGE_KEYS } from '../services/carbonApi';
import { shimmerDelayStyle } from './ui/bentoMotion';

interface DailyTipWidgetProps {
  peakCategory: EmissionCategoryKey;
  unitSystem: UnitSystem;
}

export const DailyTipWidget: React.FC<DailyTipWidgetProps> = ({
  peakCategory,
  unitSystem,
}) => {
  const defaultIdx = Math.max(
    0,
    DAILY_CLIMATE_TIPS.findIndex((t) => t.category === peakCategory)
  );
  const [tipIndex, setTipIndex] = useState<number>(defaultIdx);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DAILY_STREAK);
      return raw ? JSON.parse(raw) : { 'tip-elec-ac-0': true, 'tip-elec-ac-1': true };
    } catch {
      return { 'tip-elec-ac-0': true, 'tip-elec-ac-1': true };
    }
  });

  useEffect(() => {
    const idx = DAILY_CLIMATE_TIPS.findIndex((t) => t.category === peakCategory);
    if (idx >= 0) setTipIndex(idx);
  }, [peakCategory]);

  const currentTip = DAILY_CLIMATE_TIPS[tipIndex] || DAILY_CLIMATE_TIPS[0];
  const mult = unitSystem === 'imperial' ? CONVERSIONS.KG_TO_LBS : 1;
  const unitShort = unitSystem === 'imperial' ? 'lbs CO₂e/mo' : 'kg CO₂e/mo';

  const toggleStep = (stepIdx: number) => {
    const key = `${currentTip.id}-${stepIdx}`;
    setCheckedSteps((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem(STORAGE_KEYS.DAILY_STREAK, JSON.stringify(next));
      return next;
    });
  };

  const completedThisTip = currentTip.steps.filter(
    (_, idx) => Boolean(checkedSteps[`${currentTip.id}-${idx}`])
  ).length;

  const cycleNextTip = () => {
    setTipIndex((prev) => (prev + 1) % DAILY_CLIMATE_TIPS.length);
  };

  return (
    <section
      aria-labelledby="daily-action-heading"
      className="v22-card v22-shimmer rounded-[24px] p-6"
      style={shimmerDelayStyle(400)}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b v22-divider">
        <div>
          <p className="text-xs v22-muted font-mono tabular-nums">
            Practical habits · {completedThisTip} of {currentTip.steps.length} done · Est. −
            {Number((currentTip.impactKgPerMonth * mult).toFixed(1))} {unitShort}
          </p>
          <h3 id="daily-action-heading" className="text-base font-bold tracking-tight mt-0.5">
            {currentTip.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={cycleNextTip}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold v22-subcard hover:opacity-85 rounded-xl whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Next tip ({tipIndex + 1}/{DAILY_CLIMATE_TIPS.length})
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-4">
        {currentTip.steps.map((stepText, idx) => {
          const isDone = Boolean(checkedSteps[`${currentTip.id}-${idx}`]);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggleStep(idx)}
              className={`text-left p-4 rounded-2xl transition-all flex items-start gap-3 ${
                isDone
                  ? 'v22-subcard ring-1 ring-emerald-500/50'
                  : 'v22-subcard hover:opacity-100'
              }`}
            >
              <span
                className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                  isDone
                    ? 'bg-emerald-500 border-emerald-500 text-[#04130f]'
                    : 'border-current/25'
                }`}
              >
                {isDone && <Check className="w-3.5 h-3.5" />}
              </span>
              <div className="min-w-0">
                <div className="text-[11px] font-mono tabular-nums v22-muted mb-1">
                  Step {idx + 1}
                </div>
                <p
                  className={`text-xs leading-relaxed ${
                    isDone ? 'v22-muted line-through' : 'font-medium'
                  }`}
                >
                  {stepText}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
