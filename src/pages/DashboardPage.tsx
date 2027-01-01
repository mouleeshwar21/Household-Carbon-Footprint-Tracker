import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useCarbon } from '../context/CarbonContext';
import { ScopeSummaryRow } from '../components/dashboard/ScopeSummaryRow';
import { MonthlyStackedBarChart } from '../components/dashboard/MonthlyStackedBarChart';
import { TopEmissionsCard } from '../components/dashboard/TopEmissionsCard';
import { EmissionsOffsetCard } from '../components/dashboard/EmissionsOffsetCard';
import { ReductionInitiativesStrip } from '../components/dashboard/ReductionInitiativesStrip';
import { bentoContainerVariants, bentoCardVariants } from '../components/ui/bentoMotion';

export const DashboardPage: React.FC = () => {
  const {
    profile,
    theme,
    curtainPhase,
    records,
    adoptedQuickWins,
    adoptedSavings,
    toggleQuickWin,
    locale,
  } = useCarbon();

  const [animKey, setAnimKey] = useState<number>(1);

  useEffect(() => {
    if (curtainPhase === 'peeling') {
      setAnimKey((k) => k + 1);
    }
  }, [curtainPhase]);

  const latestRecord = records[records.length - 1];
  const prevRecord = records.length > 1 ? records[records.length - 2] : latestRecord;

  return (
    <motion.div
      key={`dashboard-${animKey}`}
      variants={bentoContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-5 pt-1"
    >
      {/* Row 1: Total Emissions Hero (Forest Green) + Scope 1/2/3 Breakdown */}
      <motion.section variants={bentoCardVariants}>
        <ScopeSummaryRow
          result={latestRecord.result}
          previousTotalKg={prevRecord.result.totalKgCO2e}
          unitSystem={profile.unitSystem}
          periodLabel={latestRecord.label}
        />
      </motion.section>

      {/* Row 2: Wide Monthly Emissions Stacked Bar Chart */}
      <motion.section variants={bentoCardVariants}>
        <MonthlyStackedBarChart
          records={records}
          unitSystem={profile.unitSystem}
          isDark={theme.isDark}
        />
      </motion.section>

      {/* Row 3: Dual Thick Donut Analytics Split */}
      <motion.section
        variants={bentoCardVariants}
        className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch"
      >
        <TopEmissionsCard
          result={latestRecord.result}
          unitSystem={profile.unitSystem}
          isDark={theme.isDark}
        />
        <EmissionsOffsetCard
          result={latestRecord.result}
          adoptedMonthlyKgSaved={adoptedSavings.totalMonthlyKgSaved}
          unitSystem={profile.unitSystem}
          isDark={theme.isDark}
        />
      </motion.section>

      {/* Row 4: Horizontal Reduction Initiatives Carousel */}
      <motion.section variants={bentoCardVariants}>
        <ReductionInitiativesStrip
          adoptedQuickWins={adoptedQuickWins}
          onToggleQuickWin={toggleQuickWin}
          unitSystem={profile.unitSystem}
          locale={locale}
        />
      </motion.section>
    </motion.div>
  );
};
