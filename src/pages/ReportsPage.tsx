import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Printer, ShieldCheck } from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import {
  formatEmissionMass,
  getRegionPreset,
  toDisplayUnit,
} from '../utils/calculations';
import {
  bentoContainerVariants,
  bentoCardVariants,
  shimmerDelayStyle,
} from '../components/ui/bentoMotion';

export const ReportsPage: React.FC = () => {
  const { profile, records, adoptedSavings, t, locale } = useCarbon();
  const [selectedRecordId, setSelectedRecordId] = useState<string>(
    () => records[records.length - 1]?.id || ''
  );

  const activeRecord =
    records.find((r) => r.id === selectedRecordId) || records[records.length - 1];
  const res = activeRecord.result;
  const regionPreset = getRegionPreset(profile.country);
  const unitShort = profile.unitSystem === 'imperial' ? 'lbs CO₂e' : 'kg CO₂e';
  const areaVal = toDisplayUnit(profile.sizeM2, 'area', profile.unitSystem);
  const areaUnit = profile.unitSystem === 'imperial' ? 'sqft' : 'm²';

  const handlePrintCertificate = () => {
    window.print();
  };

  const certificateSerial = `TL-${profile.country}-${activeRecord.month.replace('-', '')}-${
    profile.members
  }P`;

  return (
    <motion.div
      variants={bentoContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-10"
    >
      {/* Controls Bar (Hidden in Print) */}
      <motion.div
        variants={bentoCardVariants}
        style={shimmerDelayStyle(40)}
        className="v22-card v22-shimmer rounded-[24px] p-6 flex flex-wrap items-center justify-between gap-4 no-print"
      >
        <div>
          <p className="text-xs v22-muted mb-1">
            Household carbon disclosure · ISO 14064 / GHG Protocol format
          </p>
          <h1 className="text-xl font-bold tracking-tight">{t.reportsTitle}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select Audit Period for Certificate"
            value={activeRecord.id}
            onChange={(e) => setSelectedRecordId(e.target.value)}
            className="px-3 py-2 text-xs font-medium v22-input rounded-xl"
          >
            {records.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handlePrintCertificate}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold v22-btn-primary rounded-xl transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>
      </motion.div>

      {/* Formal Certificate Sheet (Themed on screen, crisp white on print) */}
      <motion.article
        variants={bentoCardVariants}
        style={shimmerDelayStyle(140)}
        className="v22-card v22-shimmer print:bg-white print:text-gray-900 print:border-gray-300 rounded-[24px] p-8 sm:p-10 space-y-8 max-w-5xl mx-auto"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b v22-divider print:border-gray-300">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium v22-accent-text print:text-emerald-800">
              <ShieldCheck className="w-4 h-4" />
              <span>Household Carbon Audit Certificate</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">{profile.householdName}</h2>
            <div className="text-xs v22-muted print:text-gray-600">
              {profile.homeType} ({areaVal} {areaUnit}) · {regionPreset.name} ({profile.stateRegion}
              ) · {profile.members} occupants
            </div>
          </div>

          <div className="text-left sm:text-right font-mono tabular-nums text-xs space-y-1 v22-muted print:text-gray-600">
            <div>
              ID: <strong className="text-[var(--text-primary)] print:text-gray-900">{certificateSerial}</strong>
            </div>
            <div>
              Period: <strong className="text-[var(--text-primary)] print:text-gray-900">{activeRecord.label}</strong>
            </div>
            <div>
              Issued: <strong className="text-[var(--text-primary)] print:text-gray-900">{new Date().toISOString().slice(0, 10)}</strong>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 v22-subcard print:bg-gray-50 print:border-gray-200 rounded-2xl">
            <div className="text-xs v22-muted print:text-gray-500">Monthly total</div>
            <div className="font-mono tabular-nums text-lg font-bold mt-1">
              {formatEmissionMass(res.totalKgCO2e, profile.unitSystem, locale)} {unitShort}
            </div>
          </div>

          <div className="p-4 v22-subcard print:bg-gray-50 print:border-gray-200 rounded-2xl">
            <div className="text-xs v22-muted print:text-gray-500">Per person</div>
            <div className="font-mono tabular-nums text-lg font-bold mt-1">
              {formatEmissionMass(res.perCapitaKgCO2e, profile.unitSystem, locale)} {unitShort}
            </div>
          </div>

          <div className="p-4 v22-subcard print:bg-gray-50 print:border-gray-200 rounded-2xl">
            <div className="text-xs v22-muted print:text-gray-500">Paris 1.5°C ratio</div>
            <div
              className={`font-mono tabular-nums text-lg font-bold mt-1 ${
                res.isParisAligned
                  ? 'text-emerald-600 dark:text-emerald-400 print:text-emerald-700'
                  : 'text-amber-600 dark:text-amber-400 print:text-amber-700'
              }`}
            >
              {res.parisAlignmentRatio}×{' '}
              <span className="text-xs font-normal">
                ({res.isParisAligned ? 'Aligned' : 'Above target'})
              </span>
            </div>
          </div>

          <div className="p-4 v22-subcard print:bg-gray-50 print:border-gray-200 rounded-2xl">
            <div className="text-xs v22-muted print:text-gray-500">Adopted savings</div>
            <div className="font-mono tabular-nums text-lg font-bold v22-accent-text print:text-emerald-700 mt-1">
              −{formatEmissionMass(adoptedSavings.totalMonthlyKgSaved, profile.unitSystem, locale)}{' '}
              {unitShort}
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold mb-3">
            1. Emission inventory by stream
          </h3>
          <div className="overflow-x-auto rounded-2xl border v22-divider print:border-gray-200">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="v22-subcard print:bg-gray-50 border-b v22-divider print:border-gray-200 v22-muted">
                  <th className="py-2.5 px-3 font-medium">Activity stream</th>
                  <th className="py-2.5 px-3 font-medium text-right">Emissions ({unitShort})</th>
                  <th className="py-2.5 px-3 font-medium text-right">Share</th>
                  <th className="py-2.5 px-3 font-medium text-right">Paris budget (kg)</th>
                </tr>
              </thead>
              <tbody className="divide-y v22-divider print:divide-gray-200">
                {res.streamList.map((st) => (
                  <tr key={st.key}>
                    <td className="py-2.5 px-3 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: st.color }}
                        />
                        {st.label}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold">
                      {st.displayValue}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums v22-muted">
                      {st.sharePercent}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums v22-muted">
                      {st.fairShareBudgetKg} kg
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          <div className="p-4 v22-subcard print:bg-gray-50 print:border-gray-200 rounded-2xl space-y-2 text-xs">
            <div className="font-bold">2. Applied emission factors</div>
            <div className="font-mono tabular-nums v22-muted print:text-gray-700 space-y-1">
              <div>
                Grid: {regionPreset.name} ({regionPreset.authority})
              </div>
              <div>Effective grid factor: {res.effectiveGridFactorKgPerKwh} kg CO₂e / kWh</div>
              <div>LPG: 2.98 kg/kg · PNG: 2.02 kg/m³ · Petrol: 2.31 kg/L</div>
              <div>Diesel: 2.68 kg/L · Aviation: 0.115 kg/pkm</div>
              <div>Water: 0.344 kg/m³ · Waste: 0.52 kg/kg (Compost: −0.40 kg/kg)</div>
            </div>
          </div>

          <div className="p-4 v22-subcard print:bg-gray-50 print:border-gray-200 rounded-2xl space-y-2 text-xs">
            <div className="font-bold">3. Methodology &amp; notes</div>
            <p className="v22-muted print:text-gray-600 leading-relaxed">
              Computed deterministically following IPCC 2006 Guidelines and the GHG Protocol
              Household Standard against the Paris 1.5°C per-capita benchmark (167 kg CO₂e/month,
              2.0 t/year).
            </p>
            <div className="pt-1 font-mono">
              Notes: {activeRecord.notes || 'Standard monthly household verification.'}
            </div>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
};
