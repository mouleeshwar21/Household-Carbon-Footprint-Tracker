import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { formatEmissionMass } from '../utils/calculations';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import {
  bentoContainerVariants,
  bentoCardVariants,
  bentoRowContainerVariants,
  bentoRowVariants,
  shimmerDelayStyle,
} from '../components/ui/bentoMotion';

export const ComparePage: React.FC = () => {
  const { profile, records, theme, t, locale } = useCarbon();

  const [cycleAId, setCycleAId] = useState<string>(() => records[0]?.id || '');
  const [cycleBId, setCycleBId] = useState<string>(
    () => records[records.length - 1]?.id || ''
  );

  const recordA = records.find((r) => r.id === cycleAId) || records[0];
  const recordB =
    records.find((r) => r.id === cycleBId) || records[records.length - 1];

  const unitShort = profile.unitSystem === 'imperial' ? 'lbs CO₂e' : 'kg CO₂e';

  const totalDeltaKg = recordB.result.totalKgCO2e - recordA.result.totalKgCO2e;
  const totalDeltaPct =
    recordA.result.totalKgCO2e > 0
      ? (totalDeltaKg / recordA.result.totalKgCO2e) * 100
      : 0;

  const streamComparison = recordA.result.streamList.map((stA) => {
    const stB = recordB.result.streams[stA.key];
    const diffDisplay = Number((stB.displayValue - stA.displayValue).toFixed(1));
    const pctChange =
      stA.kgCO2e > 0
        ? Number((((stB.kgCO2e - stA.kgCO2e) / stA.kgCO2e) * 100).toFixed(1))
        : 0;
    return {
      key: stA.key,
      label: stA.shortLabel,
      color: stA.color,
      cycleA: stA.displayValue,
      cycleB: stB.displayValue,
      diffDisplay,
      pctChange,
    };
  });

  return (
    <motion.div
      variants={bentoContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-10"
    >
      <motion.section
        variants={bentoCardVariants}
        style={shimmerDelayStyle(40)}
        className="v22-card v22-shimmer rounded-[24px] p-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b v22-divider">
          <div>
            <p className="text-xs v22-muted mb-1">Month-over-month variance across 8 streams</p>
            <h1 className="text-2xl font-bold tracking-tight">{t.compareTitle}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[11px] v22-muted mb-1">Baseline cycle</label>
              <select
                value={recordA.id}
                onChange={(e) => setCycleAId(e.target.value)}
                className="px-3 py-2 text-xs font-medium v22-input rounded-xl"
              >
                {records.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label} ({r.result.totalDisplay} {unitShort})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] v22-muted mb-1">Comparison cycle</label>
              <select
                value={recordB.id}
                onChange={(e) => setCycleBId(e.target.value)}
                className="px-3 py-2 text-xs font-medium v22-input rounded-xl"
              >
                {records.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label} ({r.result.totalDisplay} {unitShort})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
          <div className="p-4 v22-subcard rounded-2xl">
            <div className="text-xs v22-muted">Baseline: {recordA.label}</div>
            <div className="font-mono tabular-nums text-2xl font-bold mt-1">
              <AnimatedCounter value={recordA.result.totalDisplay} decimals={1} />{' '}
              <span className="text-xs font-normal v22-muted">{unitShort}</span>
            </div>
            <div className="text-xs v22-muted mt-1 font-mono tabular-nums">
              Per person: {formatEmissionMass(recordA.result.perCapitaKgCO2e, profile.unitSystem, locale)} {unitShort}
            </div>
          </div>

          <div className="p-4 v22-subcard rounded-2xl">
            <div className="text-xs v22-muted">Comparison: {recordB.label}</div>
            <div className="font-mono tabular-nums text-2xl font-bold mt-1">
              <AnimatedCounter value={recordB.result.totalDisplay} decimals={1} />{' '}
              <span className="text-xs font-normal v22-muted">{unitShort}</span>
            </div>
            <div className="text-xs v22-muted mt-1 font-mono tabular-nums">
              Per person: {formatEmissionMass(recordB.result.perCapitaKgCO2e, profile.unitSystem, locale)} {unitShort}
            </div>
          </div>

          <div className="p-4 v22-subcard rounded-2xl">
            <div className="text-xs v22-muted">Net variance</div>
            <div
              className={`font-mono tabular-nums text-2xl font-bold mt-1 flex items-center gap-1.5 ${
                totalDeltaKg <= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {totalDeltaKg <= 0 ? (
                <ArrowDownRight className="w-5 h-5" />
              ) : (
                <ArrowUpRight className="w-5 h-5" />
              )}
              <AnimatedCounter
                value={Math.abs(recordB.result.totalDisplay - recordA.result.totalDisplay)}
                decimals={1}
                prefix={totalDeltaKg > 0 ? '+' : '−'}
                suffix={` ${unitShort}`}
              />
            </div>
            <div className="text-xs v22-muted mt-1 font-mono tabular-nums">
              {totalDeltaPct > 0 ? `+${totalDeltaPct.toFixed(1)}%` : `${totalDeltaPct.toFixed(1)}%`} change
            </div>
          </div>
        </div>
      </motion.section>

      <motion.div
        variants={bentoCardVariants}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
      >
        <div
          style={shimmerDelayStyle(140)}
          className="lg:col-span-6 v22-card v22-shimmer rounded-[24px] p-6"
        >
          <h2 className="text-base font-bold tracking-tight mb-4">
            Stream-by-stream delta
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b v22-divider text-[11px] v22-muted">
                  <th className="py-2 pr-2 font-medium">Stream</th>
                  <th className="py-2 px-2 text-right font-medium">{recordA.label.slice(0, 3)}</th>
                  <th className="py-2 px-2 text-right font-medium">{recordB.label.slice(0, 3)}</th>
                  <th className="py-2 pl-2 text-right font-medium">Change</th>
                </tr>
              </thead>
              <motion.tbody
                variants={bentoRowContainerVariants}
                initial="hidden"
                animate="visible"
                className="divide-y v22-divider"
              >
                {streamComparison.map((st) => {
                  const isLower = st.diffDisplay <= 0;
                  return (
                    <motion.tr key={st.key} variants={bentoRowVariants}>
                      <td className="py-2.5 pr-2 font-medium">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: st.color }}
                          />
                          {st.label}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums v22-muted">
                        {st.cycleA}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums font-semibold">
                        {st.cycleB}
                      </td>
                      <td
                        className={`py-2.5 pl-2 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                          isLower
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {st.diffDisplay > 0 ? `+${st.diffDisplay}` : st.diffDisplay} (
                        {st.pctChange > 0 ? `+${st.pctChange}%` : `${st.pctChange}%`})
                      </td>
                    </motion.tr>
                  );
                })}
              </motion.tbody>
            </table>
          </div>
        </div>

        <div
          style={shimmerDelayStyle(220)}
          className="lg:col-span-6 v22-card v22-shimmer rounded-[24px] p-6 flex flex-col justify-between"
        >
          <div>
            <h2 className="text-base font-bold tracking-tight mb-1">
              {recordA.label} vs {recordB.label}
            </h2>
            <p className="text-xs v22-muted mb-4">
              Direct comparison across all 8 household streams ({unitShort})
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={streamComparison}
                margin={{ top: 10, right: 12, left: -12, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={theme.chartGrid} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: theme.chartText }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: theme.chartText }}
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
                  }}
                />
                <Bar
                  dataKey="cycleA"
                  name={`${recordA.label} (${unitShort})`}
                  fill={theme.chartText}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={true}
                  animationBegin={180}
                  animationDuration={720}
                  animationEasing="ease-out"
                />
                <Bar
                  dataKey="cycleB"
                  name={`${recordB.label} (${unitShort})`}
                  fill={theme.chartPrimary}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={true}
                  animationBegin={280}
                  animationDuration={720}
                  animationEasing="ease-out"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
