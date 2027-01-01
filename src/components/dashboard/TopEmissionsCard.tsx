import React, { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { CalculationResult, UnitSystem } from '../../utils/calculations';
import { shimmerDelayStyle } from '../ui/bentoMotion';

interface TopEmissionsCardProps {
  result: CalculationResult;
  unitSystem: UnitSystem;
  isDark?: boolean;
}

const DONUT_COLORS = ['#b8e841', '#7bb63c', '#468c48', '#1f6440', '#0b3d24'];

export const TopEmissionsCard: React.FC<TopEmissionsCardProps> = ({
  result,
  unitSystem,
  isDark = false,
}) => {
  const unitShort = unitSystem === 'imperial' ? 'lbs' : 'kg';

  const topItems = useMemo(() => {
    const sorted = [...result.streamList].sort((a, b) => b.kgCO2e - a.kgCO2e);
    const nonZero = sorted.filter((s) => s.kgCO2e > 0);
    const picked = (nonZero.length > 0 ? nonZero : sorted).slice(0, 5);
    const pickedSum = picked.reduce((acc, item) => acc + item.kgCO2e, 0);

    return picked.map((item, idx) => ({
      name: item.shortLabel,
      value: Number(item.displayValue.toFixed(1)),
      pct: pickedSum > 0 ? Math.round((item.kgCO2e / pickedSum) * 100) : 0,
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
    }));
  }, [result.streamList]);

  return (
    <section
      style={shimmerDelayStyle(200)}
      className="v22-card v22-shimmer rounded-[26px] p-6 flex flex-col justify-between gap-5 h-full"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-bold tracking-tight">Top Emissions</h2>
        <span className="text-[11px] v22-muted font-medium">Top 5 streams</span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6 my-auto">
        <div className="w-48 h-48 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={topItems}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={64}
                outerRadius={80}
                paddingAngle={5}
                cornerRadius={8}
                stroke="none"
                startAngle={90}
                endAngle={-270}
                animationDuration={800}
              >
                {topItems.map((entry) => (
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

        <ul className="flex-1 w-full space-y-3">
          {topItems.map((item) => (
            <li
              key={item.name}
              className="flex items-center justify-between gap-3 text-[13px]"
            >
              <div className="inline-flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="font-medium truncate">{item.name}</span>
              </div>
              <span className="font-mono font-bold tabular-nums shrink-0">{item.pct}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
