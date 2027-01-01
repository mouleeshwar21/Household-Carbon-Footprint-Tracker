import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Calculator, FileCheck } from 'lucide-react';
import { REGION_GRID_PRESETS, STREAM_KEYS, STREAM_METADATA } from '../utils/calculations';
import {
  bentoContainerVariants,
  bentoCardVariants,
  shimmerDelayStyle,
} from '../components/ui/bentoMotion';

export const AboutMethodologyPage: React.FC = () => {
  const navigate = useNavigate();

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
        className="v22-card v22-shimmer rounded-[24px] p-6 sm:p-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs v22-muted">
              IPCC 2006 · GHG Protocol · IEA · DEFRA · EPA eGRID
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Methodology &amp; emission factors
            </h1>
            <p className="text-sm v22-muted leading-relaxed">
              Every figure uses transparent, deterministic physical conversion factors stored in
              metric units and converted losslessly to imperial units on demand.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/calculator')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold v22-btn-primary rounded-xl transition-colors whitespace-nowrap"
            >
              <Calculator className="w-4 h-4" />
              Open calculator
            </button>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold v22-subcard hover:opacity-85 rounded-xl transition-opacity whitespace-nowrap"
            >
              <FileCheck className="w-4 h-4" />
              View report
            </button>
          </div>
        </div>
      </motion.section>

      <motion.section
        variants={bentoCardVariants}
        className="grid grid-cols-1 lg:grid-cols-2 gap-5"
      >
        <div
          style={shimmerDelayStyle(120)}
          className="v22-card v22-shimmer rounded-[24px] p-6 space-y-4"
        >
          <p className="text-xs v22-muted">Core equation</p>
          <h2 className="text-base font-bold tracking-tight">
            Monthly household carbon footprint
          </h2>
          <div className="v22-subcard rounded-2xl p-4 font-mono text-xs space-y-2 overflow-x-auto">
            <div>E_total = Σ (Activity_i × EmissionFactor_i)</div>
            <div>E_per_capita = E_total / N_members</div>
            <div>E_grid = max(0, kWh_grid − kWh_solar) × EF_region × (1 − SolarOffset)</div>
          </div>
          <p className="text-xs v22-muted leading-relaxed">
            Rooftop solar exports are credited at 0.00 kg CO₂e/kWh, and composting diverts methane
            with a −0.40 kg CO₂e/kg credit.
          </p>
        </div>

        <div
          style={shimmerDelayStyle(180)}
          className="v22-card v22-shimmer rounded-[24px] p-6 space-y-4"
        >
          <p className="text-xs v22-muted">Paris 1.5°C benchmark</p>
          <h2 className="text-base font-bold tracking-tight">
            Per-capita monthly budget
          </h2>
          <p className="text-xs v22-muted leading-relaxed">
            Limiting warming to 1.5°C corresponds to roughly{' '}
            <strong className="text-[var(--text-primary)]">2.0 tonnes CO₂e/person/year</strong> (
            <strong className="font-mono v22-accent-text">167 kg CO₂e/person/month</strong>).
          </p>
          <div className="grid grid-cols-2 gap-3 pt-1">
            {[
              { label: 'Electricity & grid (28%)', val: '46.8 kg/mo' },
              { label: 'Cooking & heating (24%)', val: '40.1 kg/mo' },
              { label: 'Transport & mobility (36%)', val: '60.1 kg/mo' },
              { label: 'Water & waste (12%)', val: '20.0 kg/mo' },
            ].map((item) => (
              <div key={item.label} className="p-3 v22-subcard rounded-xl">
                <div className="text-[11px] v22-muted">{item.label}</div>
                <div className="font-mono tabular-nums text-sm font-bold mt-0.5">{item.val}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      <motion.section
        variants={bentoCardVariants}
        style={shimmerDelayStyle(240)}
        className="v22-card v22-shimmer rounded-[24px] p-6"
      >
        <div className="pb-4 border-b v22-divider">
          <p className="text-xs v22-muted mb-1">8 core household activity streams</p>
          <h2 className="text-base font-bold tracking-tight">Emission factor reference</h2>
        </div>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b v22-divider v22-muted text-[11px]">
                <th className="py-3 px-3 font-medium">Stream</th>
                <th className="py-3 px-3 font-medium">Covers</th>
                <th className="py-3 px-3 font-medium text-right">Factor (metric)</th>
                <th className="py-3 px-3 font-medium">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y v22-divider">
              {STREAM_KEYS.map((key) => {
                const m = STREAM_METADATA[key];
                return (
                  <tr key={key}>
                    <td className="py-3 px-3 font-medium whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: m.color }}
                        />
                        {m.label}
                      </span>
                    </td>
                    <td className="py-3 px-3 v22-muted max-w-md">{m.whatItCovers}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {m.factorKgPerUnit} kg/{m.unitMetric.replace('/mo', '')}
                    </td>
                    <td className="py-3 px-3 v22-muted whitespace-nowrap">{m.source}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.section>

      <motion.section
        variants={bentoCardVariants}
        style={shimmerDelayStyle(300)}
        className="v22-card v22-shimmer rounded-[24px] p-6"
      >
        <h2 className="text-base font-bold tracking-tight mb-4">Regional grid factors</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {REGION_GRID_PRESETS.map((r) => (
            <div key={r.id} className="p-4 rounded-2xl v22-subcard">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold">{r.name}</span>
                <span className="font-mono tabular-nums text-xs font-bold v22-accent-text whitespace-nowrap">
                  {r.factorKgPerKwh} kg/kWh
                </span>
              </div>
              <div className="text-[11px] v22-muted mt-1">{r.authority}</div>
              <div className="text-[11px] v22-muted mt-2 font-mono tabular-nums">
                Baseline: {r.nationalMonthlyPerCapitaKg} kg/person/mo
              </div>
            </div>
          ))}
        </div>
      </motion.section>
    </motion.div>
  );
};
