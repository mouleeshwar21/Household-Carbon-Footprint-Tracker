import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Calendar, ChevronDown } from 'lucide-react';
import { MonthlyAuditRecord } from '../../services/carbonApi';
import { CONVERSIONS, UnitSystem } from '../../utils/calculations';
import { AnimatedCounter } from '../ui/AnimatedCounter';
import { shimmerDelayStyle } from '../ui/bentoMotion';

interface MonthlyStackedBarChartProps {
  records: MonthlyAuditRecord[];
  unitSystem: UnitSystem;
  isDark?: boolean;
}

type RangeKey = 'all' | 'last6' | 'last3';

const RANGE_OPTIONS: Array<{ key: RangeKey; label: string }> = [
  { key: 'last6', label: 'Last 6 Months' },
  { key: 'last3', label: 'Last 3 Months' },
  { key: 'all', label: 'All Recorded' },
];

// 5-shade forest-to-lime stacked bar palette directly matching the reference screenshot
export const FOREST_LIME_PALETTE = {
  electricity: '#0b3d24',
  cookingHeating: '#1f6440',
  fuelMobility: '#468c48',
  airTravel: '#7bb63c',
  waterWaste: '#b8e841',
};

const SERIES_META = [
  { key: 'electricity', label: 'Electricity', color: FOREST_LIME_PALETTE.electricity },
  { key: 'cookingHeating', label: 'Cooking & Heat', color: FOREST_LIME_PALETTE.cookingHeating },
  { key: 'fuelMobility', label: 'Road Mobility', color: FOREST_LIME_PALETTE.fuelMobility },
  { key: 'airTravel', label: 'Air Travel', color: FOREST_LIME_PALETTE.airTravel },
  { key: 'waterWaste', label: 'Water & Waste', color: FOREST_LIME_PALETTE.waterWaste },
] as const;

export const MonthlyStackedBarChart: React.FC<MonthlyStackedBarChartProps> = ({
  records,
  unitSystem,
  isDark = false,
}) => {
  const [range, setRange] = useState<RangeKey>('last6');
  const [menuOpen, setMenuOpen] = useState(false);

  const mult = unitSystem === 'imperial' ? CONVERSIONS.KG_TO_LBS : 1;
  const unitShort = unitSystem === 'imperial' ? 'lbs' : 'kg';

  const filteredRecords = useMemo(() => {
    if (range === 'last3') return records.slice(-3);
    if (range === 'last6') return records.slice(-6);
    return records;
  }, [records, range]);

  const chartData = useMemo(
    () =>
      filteredRecords.map((rec) => {
        const shortMonth = rec.label.split(' ')[0].slice(0, 3);
        const elec = rec.result.streams.electricity.kgCO2e * mult;
        const cooking =
          (rec.result.streams.cookingGas.kgCO2e + rec.result.streams.naturalGas.kgCO2e) * mult;
        const road =
          (rec.result.streams.petrol.kgCO2e + rec.result.streams.diesel.kgCO2e) * mult;
        const air = rec.result.streams.airTravel.kgCO2e * mult;
        const waterWaste =
          (rec.result.streams.water.kgCO2e + rec.result.streams.waste.kgCO2e) * mult;

        return {
          month: shortMonth,
          fullLabel: rec.label,
          electricity: Number(elec.toFixed(1)),
          cookingHeating: Number(cooking.toFixed(1)),
          fuelMobility: Number(road.toFixed(1)),
          airTravel: Number(air.toFixed(1)),
          waterWaste: Number(waterWaste.toFixed(1)),
          total: Number((rec.result.totalKgCO2e * mult).toFixed(1)),
        };
      }),
    [filteredRecords, mult]
  );

  const periodTotal = useMemo(
    () => Number(chartData.reduce((acc, row) => acc + row.total, 0).toFixed(1)),
    [chartData]
  );

  const dateRangeText = useMemo(() => {
    if (filteredRecords.length === 0) return 'No data';
    if (filteredRecords.length === 1) return filteredRecords[0].label;
    return `${filteredRecords[0].label} - ${filteredRecords[filteredRecords.length - 1].label}`;
  }, [filteredRecords]);

  return (
    <section
      style={shimmerDelayStyle(140)}
      className="v22-card v22-shimmer rounded-[26px] p-6 space-y-6"
    >
      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11.5px] font-medium v22-muted">Monthly Emissions</div>
          <h2 className="text-[19px] font-bold tracking-tight leading-tight">
            Carbon Footprint
          </h2>
          <div className="pt-1 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight tabular-nums leading-none">
              <AnimatedCounter value={periodTotal} decimals={1} />
            </span>
            <span className="text-lg font-medium v22-muted">{unitShort} CO₂e</span>
          </div>
        </div>

        {/* Date Range Selector Pill */}
        <div className="relative self-start">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#0e1c16] border border-[#e7e4dc] dark:border-white/15 text-xs font-medium hover:bg-[#f6f4ee] dark:hover:bg-white/10 transition-colors"
          >
            <Calendar className="w-4 h-4 v22-muted shrink-0" />
            <span className="whitespace-nowrap">{dateRangeText}</span>
            <ChevronDown className="w-3.5 h-3.5 v22-muted shrink-0" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1.5 w-44 rounded-xl v22-card p-1 shadow-lg z-30">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setRange(opt.key);
                    setMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    range === opt.key
                      ? 'bg-[#c4f153] text-[#113b25] font-semibold'
                      : 'hover:bg-[#f6f4ee] dark:hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Stacked Vertical Bar Chart */}
      <div className="h-[290px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
            barSize={chartData.length <= 4 ? 26 : 16}
          >
            <CartesianGrid
              vertical={false}
              strokeDasharray="0"
              stroke={isDark ? 'rgba(255,255,255,0.08)' : '#efece5'}
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: isDark ? '#9fb0a4' : '#5d6b62', fontSize: 12 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: isDark ? '#9fb0a4' : '#5d6b62', fontSize: 11.5 }}
              width={52}
            />
            <Tooltip
              cursor={{ fill: isDark ? 'rgba(196,241,83,0.06)' : 'rgba(27,94,60,0.04)' }}
              contentStyle={{
                backgroundColor: isDark ? '#12231b' : '#ffffff',
                borderColor: isDark ? 'rgba(196,241,83,0.22)' : '#e7e4dc',
                borderRadius: 14,
                fontSize: 12,
                boxShadow: '0 10px 30px -12px rgba(0,0,0,0.18)',
              }}
              labelFormatter={(_, payload) => payload?.[0]?.payload?.fullLabel || ''}
              formatter={(value: unknown, name: unknown) => [
                `${Number(value || 0).toFixed(1)} ${unitShort} CO₂e`,
                String(name || ''),
              ]}
            />
            {SERIES_META.map((s, idx) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.label}
                stackId="footprint"
                fill={s.color}
                stroke={isDark ? '#12231b' : '#ffffff'}
                strokeWidth={1.5}
                radius={idx === SERIES_META.length - 1 ? [6, 6, 0, 0] : [2, 2, 2, 2]}
                animationDuration={750}
                animationBegin={idx * 60}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Centered Horizontal Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-1">
        {SERIES_META.map((s) => (
          <div key={s.key} className="inline-flex items-center gap-2 text-xs font-medium v22-muted">
            <span
              className="w-3 h-3 rounded-[4px] shrink-0"
              style={{ backgroundColor: s.color }}
              aria-hidden="true"
            />
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
};
