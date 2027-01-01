import React, { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { CalculationResult, CONVERSIONS, UnitSystem } from '../../utils/calculations';
import { AnimatedCounter } from '../ui/AnimatedCounter';
import { shimmerDelayStyle } from '../ui/bentoMotion';

interface EmissionsOffsetCardProps {
  result: CalculationResult;
  adoptedMonthlyKgSaved: number;
  unitSystem: UnitSystem;
  isDark?: boolean;
}

export const EmissionsOffsetCard: React.FC<EmissionsOffsetCardProps> = ({
  result,
  adoptedMonthlyKgSaved,
  unitSystem,
  isDark = false,
}) => {
  const mult = unitSystem === 'imperial' ? CONVERSIONS.KG_TO_LBS : 1;
  const unitShort = unitSystem === 'imperial' ? 'lbs' : 'kg';

  const solarAvoidedKg = result.offsets?.solarAvoidedKg ?? 0;
  const compostAvoidedKg = result.offsets?.compostAvoidedKg ?? 0;
  const totalAvoidedKg = result.offsets?.totalAvoidedKg ?? solarAvoidedKg + compostAvoidedKg;

  const totalOffsetKg = useMemo(
    () => Number((totalAvoidedKg + adoptedMonthlyKgSaved).toFixed(1)),
    [totalAvoidedKg, adoptedMonthlyKgSaved]
  );

  const emissionsDisplay = Number((result.totalKgCO2e * mult).toFixed(1));
  const offsetDisplay = Number((totalOffsetKg * mult).toFixed(1));

  const chartData = [
    { name: 'Total Emissions', value: Math.max(0.1, emissionsDisplay), color: '#0d3f25' },
    { name: 'Offset & Savings', value: Math.max(0.1, offsetDisplay), color: '#b8e841' },
  ];

  return (
    <section
      style={shimmerDelayStyle(250)}
      className="v22-card v22-shimmer rounded-[26px] p-6 flex flex-col justify-between gap-5 h-full"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-bold tracking-tight">Total Emissions / Offset</h2>
        <span className="text-[11px] v22-muted font-medium">Solar, compost &amp; quick wins</span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6 my-auto">
        <div className="w-48 h-48 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={64}
                outerRadius={80}
                paddingAngle={4}
                cornerRadius={8}
                stroke="none"
                startAngle={90}
                endAngle={-270}
                animationDuration={850}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#12231b' : '#ffffff',
                  borderColor: isDark ? 'rgba(196,241,83,0.22)' : '#e7e4dc',
                  borderRadius: 12,
                  fontSize: 12,
                }}
                formatter={(value: unknown, name: unknown) => [
                  `${Number(value || 0).toFixed(1)} ${unitShort} CO₂e`,
                  String(name || ''),
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 w-full space-y-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-medium v22-muted">
              <span
                className="w-2.5 h-2.5 rounded-full bg-[#0d3f25] dark:bg-[#1f6240]"
                aria-hidden="true"
              />
              <span>Total Emissions</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight tabular-nums leading-none">
                <AnimatedCounter value={emissionsDisplay} decimals={1} />
              </span>
              <span className="text-base font-medium v22-muted">{unitShort} CO₂e</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-medium v22-muted">
              <span
                className="w-2.5 h-2.5 rounded-full bg-[#b8e841]"
                aria-hidden="true"
              />
              <span>Offset &amp; Active Savings</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight tabular-nums leading-none">
                <AnimatedCounter value={offsetDisplay} decimals={1} />
              </span>
              <span className="text-base font-medium v22-muted">{unitShort} CO₂e</span>
            </div>
            <div className="text-[11px] v22-muted">
              Solar: {(solarAvoidedKg * mult).toFixed(1)} · Compost:{' '}
              {(compostAvoidedKg * mult).toFixed(1)} · Plans:{' '}
              {(adoptedMonthlyKgSaved * mult).toFixed(1)} {unitShort}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
