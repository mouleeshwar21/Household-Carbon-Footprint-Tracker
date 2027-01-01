import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { CalculationResult } from '../utils/calculations';
import { useCarbon } from '../context/CarbonContext';
import { AnimatedCounter } from './ui/AnimatedCounter';
import { BENTO_EASE } from './ui/bentoMotion';

interface EmissionDonutChartProps {
  result: CalculationResult;
}

export const EmissionDonutChart: React.FC<EmissionDonutChartProps> = ({ result }) => {
  const { theme } = useCarbon();
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const data = result.streamList
    .filter((item) => item.displayValue >= 0)
    .sort((a, b) => b.displayValue - a.displayValue)
    .map((item) => ({
      name: item.shortLabel,
      fullName: item.label,
      key: item.key,
      value: item.displayValue,
      share: item.sharePercent,
      color: item.color,
    }));

  const activeItem = data[activeIndex] || data[0];

  return (
    <div
      className="v22-card v22-shimmer rounded-[24px] p-6 flex flex-col justify-between h-full"
      style={{ '--reveal-delay': '240ms' } as React.CSSProperties}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <p className="text-xs v22-muted">Breakdown · 8 streams</p>
          <h3 className="text-base font-bold tracking-tight mt-0.5">
            Emissions distribution
          </h3>
        </div>
        <span className="text-xs font-mono tabular-nums v22-muted shrink-0">
          {result.unitLabel}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center flex-1">
        <div className="sm:col-span-5 h-56 relative flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                startAngle={90}
                endAngle={-270}
                innerRadius={60}
                outerRadius={84}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
                isAnimationActive={true}
                animationBegin={180}
                animationDuration={780}
                animationEasing="ease-out"
                onMouseEnter={(_, idx) => setActiveIndex(idx)}
              >
                {data.map((entry, idx) => (
                  <Cell
                    key={`slice-${entry.key}`}
                    fill={entry.color}
                    fillOpacity={activeIndex === idx ? 1 : 0.72}
                    stroke={activeIndex === idx ? (theme.isDark ? '#ffffff' : '#10211d') : 'none'}
                    strokeWidth={activeIndex === idx ? 1.5 : 0}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, _name, item) => [
                  `${value ?? 0} ${result.unitLabel} (${item?.payload?.share ?? 0}%)`,
                  item?.payload?.fullName ?? '',
                ]}
                contentStyle={{
                  backgroundColor: theme.tooltipBg,
                  borderColor: theme.tooltipBorder,
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: theme.isDark ? '#f8fafc' : '#111827',
                  boxShadow: '0 10px 25px -8px rgba(0,0,0,0.18)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          {activeItem && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-3">
              <span className="font-mono tabular-nums text-2xl font-bold tracking-tight">
                <AnimatedCounter value={activeItem.share} decimals={1} suffix="%" />
              </span>
              <span className="text-xs v22-muted truncate max-w-[100px] mt-0.5">
                {activeItem.name}
              </span>
            </div>
          )}
        </div>

        <div className="sm:col-span-7 space-y-1">
          {data.map((item, idx) => {
            const isActive = activeIndex === idx;
            return (
              <motion.button
                key={item.key}
                type="button"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.16 + idx * 0.04, ease: BENTO_EASE }}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                className={`relative w-full text-left px-3 py-1.5 rounded-xl transition-colors flex items-center justify-between gap-2 overflow-hidden ${
                  isActive ? 'v22-subcard' : 'hover:opacity-90 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 relative z-10">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className={`text-xs truncate ${isActive ? 'font-semibold' : 'v22-muted'}`}>
                    {item.name}
                  </span>
                </div>
                <div className="font-mono tabular-nums text-xs shrink-0 flex items-center gap-2 relative z-10">
                  <span className="font-semibold">{item.value}</span>
                  <span className="v22-muted w-11 text-right">{item.share}%</span>
                </div>
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: Math.max(0.02, item.share / 100) }}
                  transition={{ duration: 0.65, delay: 0.24 + idx * 0.04, ease: BENTO_EASE }}
                  style={{
                    backgroundColor: item.color,
                    transformOrigin: 'left center',
                    opacity: isActive ? 0.13 : 0.05,
                  }}
                  className="pointer-events-none absolute inset-0"
                />
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
