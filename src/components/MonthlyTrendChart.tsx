import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { CONVERSIONS, EMISSION_FACTORS, UnitSystem } from '../utils/calculations';
import { MonthlyAuditRecord } from '../services/carbonApi';
import { useCarbon } from '../context/CarbonContext';

interface MonthlyTrendChartProps {
  records: MonthlyAuditRecord[];
  unitSystem: UnitSystem;
}

export const MonthlyTrendChart: React.FC<MonthlyTrendChartProps> = ({
  records,
  unitSystem,
}) => {
  const { theme } = useCarbon();
  const mult = unitSystem === 'imperial' ? CONVERSIONS.KG_TO_LBS : 1;
  const unitShort = unitSystem === 'imperial' ? 'lbs' : 'kg';

  const chartData = records.map((rec) => ({
    month: rec.label.split(' ')[0].slice(0, 3) + " '" + rec.month.slice(2, 4),
    total: Number((rec.result.totalKgCO2e * mult).toFixed(1)),
    perCapita: Number((rec.result.perCapitaKgCO2e * mult).toFixed(1)),
  }));

  const parisPerCapita = Number(
    (EMISSION_FACTORS.benchmarks.parisMonthlyPerCapitaKg * mult).toFixed(1)
  );

  return (
    <div
      className="v22-card v22-shimmer rounded-[24px] p-6 flex flex-col justify-between h-full"
      style={{ '--reveal-delay': '180ms' } as React.CSSProperties}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-xs v22-muted">Trend · {records.length} cycles</p>
          <h3 className="text-base font-bold tracking-tight mt-0.5">
            Monthly emissions over time
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs v22-muted">
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: theme.chartPrimary }}
            />
            Total ({unitShort})
          </span>
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: theme.chartSecondary }}
            />
            Per person ({unitShort})
          </span>
        </div>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={theme.chartPrimary} stopOpacity={0.26} />
                <stop offset="95%" stopColor={theme.chartPrimary} stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="colorPerCapita" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={theme.chartSecondary} stopOpacity={0.22} />
                <stop offset="95%" stopColor={theme.chartSecondary} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={theme.chartGrid} vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 12, fill: theme.chartText }}
              axisLine={false}
              tickLine={false}
              dy={8}
            />
            <YAxis
              tick={{ fontSize: 12, fill: theme.chartText }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: theme.tooltipBg,
                borderColor: theme.tooltipBorder,
                borderRadius: '0.75rem',
                fontSize: '12px',
                color: theme.isDark ? '#f8fafc' : '#111827',
                boxShadow: '0 10px 25px -8px rgba(0,0,0,0.18)',
              }}
            />
            <ReferenceLine
              y={parisPerCapita}
              stroke={theme.chartPrimary}
              strokeDasharray="4 4"
              strokeOpacity={0.65}
              label={{
                value: `1.5°C target (${parisPerCapita})`,
                position: 'insideTopRight',
                fill: theme.chartPrimary,
                fontSize: 11,
              }}
            />
            <Area
              type="monotone"
              dataKey="total"
              name={`Household total (${unitShort})`}
              stroke={theme.chartPrimary}
              strokeWidth={2.25}
              fillOpacity={1}
              fill="url(#colorTotal)"
              activeDot={{ r: 5 }}
              isAnimationActive={true}
              animationBegin={180}
              animationDuration={850}
              animationEasing="ease-out"
            />
            <Area
              type="monotone"
              dataKey="perCapita"
              name={`Per person (${unitShort})`}
              stroke={theme.chartSecondary}
              strokeWidth={2.25}
              fillOpacity={1}
              fill="url(#colorPerCapita)"
              activeDot={{ r: 5 }}
              isAnimationActive={true}
              animationBegin={280}
              animationDuration={850}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
