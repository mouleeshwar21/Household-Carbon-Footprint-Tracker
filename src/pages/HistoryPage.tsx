import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Eye, Pencil, Trash2, X, Check } from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import {
  ActivityInputsMetric,
  STREAM_KEYS,
  STREAM_METADATA,
  calculateHouseholdFootprint,
  formatEmissionMass,
} from '../utils/calculations';
import { MonthlyAuditRecord } from '../services/carbonApi';
import { CategoryBadge } from '../components/ui/CategoryBadge';
import {
  bentoCardVariants,
  bentoContainerVariants,
  bentoRowContainerVariants,
  bentoRowVariants,
  shimmerDelayStyle,
} from '../components/ui/bentoMotion';

export const HistoryPage: React.FC = () => {
  const {
    profile,
    records,
    upsertAuditRecord,
    deleteAuditRecord,
    t,
    locale,
  } = useCarbon();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [inspectRecord, setInspectRecord] = useState<MonthlyAuditRecord | null>(null);
  const [editingRecord, setEditingRecord] = useState<MonthlyAuditRecord | null>(null);
  const [editInputs, setEditInputs] = useState<ActivityInputsMetric | null>(null);
  const [editNotes, setEditNotes] = useState<string>('');

  const unitShort = profile.unitSystem === 'imperial' ? 'lbs CO₂e' : 'kg CO₂e';

  const years = Array.from(new Set(records.map((r) => r.month.slice(0, 4)))).sort();

  const filteredRecords = [...records]
    .reverse()
    .filter((rec) => {
      if (yearFilter !== 'all' && !rec.month.startsWith(yearFilter)) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchLabel = rec.label.toLowerCase().includes(q);
        const matchMonth = rec.month.toLowerCase().includes(q);
        const matchNotes = (rec.notes || '').toLowerCase().includes(q);
        const matchPeak = rec.result.peakStream.label.toLowerCase().includes(q);
        return matchLabel || matchMonth || matchNotes || matchPeak;
      }
      return true;
    });

  const openEditModal = (rec: MonthlyAuditRecord) => {
    setEditingRecord(rec);
    setEditInputs({ ...rec.inputs });
    setEditNotes(rec.notes || '');
  };

  const liveEditPreview = editInputs
    ? calculateHouseholdFootprint(editInputs, profile.unitSystem)
    : null;

  const handleSaveInlineEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord || !editInputs || !liveEditPreview) return;
    upsertAuditRecord({
      ...editingRecord,
      inputs: editInputs,
      result: liveEditPreview,
      notes: editNotes,
    });
    setEditingRecord(null);
    setEditInputs(null);
  };

  const handleExportCSV = () => {
    const headers = [
      'Month',
      'Label',
      `Total (${unitShort})`,
      `PerCapita (${unitShort})`,
      ...STREAM_KEYS.map((k) => `${STREAM_METADATA[k].label} (kg CO2e)`),
      'Peak_Stream',
      'Paris_Ratio',
      'Notes',
    ];
    const rows = filteredRecords.map((r) => [
      r.month,
      `"${r.label}"`,
      r.result.totalDisplay,
      r.result.perCapitaDisplay,
      ...STREAM_KEYS.map((k) => r.result.streams[k].kgCO2e),
      `"${r.result.peakStream.label}"`,
      r.result.parisAlignmentRatio,
      `"${(r.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecotrack_household_audits_${profile.country}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      variants={bentoContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-12"
    >
      <motion.div
        variants={bentoCardVariants}
        className="v22-card v22-shimmer rounded-[24px] p-6 sm:p-7"
        style={shimmerDelayStyle(40)}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b v22-divider">
          <div>
            <p className="text-xs v22-muted mb-1">
              Monthly emission records and CSV exports
            </p>
            <h1 className="text-2xl font-bold tracking-tight">{t.historyTitle}</h1>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold v22-btn-primary rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        {/* Search & Year Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
          <div className="flex-1 min-w-[240px]">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by month, notes, or top source..."
              aria-label="Search historical monthly audits"
              className="w-full px-3.5 py-2.5 text-xs v22-input rounded-xl"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium v22-muted">Year:</span>
            <select
              aria-label="Filter by Year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="px-3 py-2 text-xs font-mono font-semibold v22-input rounded-xl"
            >
              <option value="all">All ({records.length})</option>
              {years.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Audit Table */}
        <div className="overflow-x-auto pt-5">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b v22-divider text-[11px] v22-muted">
                <th className="py-3 px-3 font-medium">Month</th>
                <th className="py-3 px-3 text-right font-medium">Total ({unitShort})</th>
                <th className="py-3 px-3 text-right font-medium">Per person</th>
                <th className="py-3 px-3 font-medium">Top source</th>
                <th className="py-3 px-3 font-medium">Paris 1.5°C</th>
                <th className="py-3 px-3 font-medium">Notes</th>
                <th className="py-3 px-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <motion.tbody
              variants={bentoRowContainerVariants}
              initial="hidden"
              animate="visible"
              className="divide-y v22-divider text-xs"
            >
              {filteredRecords.map((rec) => {
                const isRecentlyRestored =
                  typeof rec.restoredAt === 'number' && Date.now() - rec.restoredAt < 15000;
                return (
                  <motion.tr
                    key={rec.id}
                    variants={bentoRowVariants}
                    className={`transition-colors ${
                      isRecentlyRestored
                        ? 'bg-emerald-500/10'
                        : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.03]'
                    }`}
                  >
                    <td className="py-3.5 px-3 font-semibold whitespace-nowrap">
                      <span>{rec.label}</span>
                      {isRecentlyRestored && (
                        <span className="ml-2 text-[11px] font-medium v22-accent-text">
                          Restored
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold">
                      {formatEmissionMass(rec.result.totalKgCO2e, profile.unitSystem, locale)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums v22-muted">
                      {formatEmissionMass(rec.result.perCapitaKgCO2e, profile.unitSystem, locale)}
                    </td>
                    <td className="py-3.5 px-3">
                      <CategoryBadge
                        streamKey={rec.result.peakStream.key}
                        sharePercent={rec.result.peakStream.sharePercent}
                      />
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`font-mono tabular-nums font-semibold ${
                          rec.result.isParisAligned
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : rec.result.parisScoreStatus === 'moderate'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {rec.result.isParisAligned
                          ? 'Aligned'
                          : `${rec.result.parisAlignmentRatio}× cap`}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 v22-muted max-w-xs truncate">
                      {rec.notes || '—'}
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setInspectRecord(rec)}
                          title="View breakdown"
                          aria-label={`Inspect breakdown for ${rec.label}`}
                          className="p-1.5 v22-subcard hover:opacity-80 rounded-lg"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(rec)}
                          title="Edit record"
                          aria-label={`Edit ${rec.label}`}
                          className="p-1.5 v22-subcard hover:opacity-80 rounded-lg"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteAuditRecord(rec.id)}
                          title="Delete record"
                          aria-label={`Delete ${rec.label}`}
                          className="p-1.5 text-rose-500 hover:bg-rose-500/15 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </motion.tbody>
          </table>
        </div>
      </motion.div>

      {/* Breakdown Modal */}
      <AnimatePresence>
        {inspectRecord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="v22-card rounded-[28px] max-w-xl w-full p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-center justify-between pb-4 border-b v22-divider">
                <div>
                  <p className="text-xs v22-accent-text font-medium">8-stream breakdown</p>
                  <h2 className="text-xl font-bold tracking-tight">{inspectRecord.label}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectRecord(null)}
                  aria-label="Close modal"
                  className="p-1.5 rounded-xl v22-subcard hover:opacity-80"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl v22-subcard">
                  <div className="text-[10px] v22-muted">Total Monthly</div>
                  <div className="font-mono tabular-nums text-base font-bold mt-0.5">
                    {inspectRecord.result.totalDisplay} {unitShort}
                  </div>
                </div>
                <div className="p-3 rounded-2xl v22-subcard">
                  <div className="text-[10px] v22-muted">Per person</div>
                  <div className="font-mono tabular-nums text-base font-bold mt-0.5">
                    {inspectRecord.result.perCapitaDisplay} {unitShort}
                  </div>
                </div>
                <div className="p-3 rounded-2xl v22-subcard">
                  <div className="text-[10px] v22-muted">Top source</div>
                  <div className="text-xs font-bold mt-1 truncate">
                    {inspectRecord.result.peakStream.label}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {inspectRecord.result.streamList.map((st, idx) => (
                  <div
                    key={st.key}
                    className="p-3 rounded-2xl v22-subcard space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: st.color }}
                        />
                        <span>{st.label}</span>
                      </span>
                      <span className="font-mono tabular-nums font-semibold">
                        {st.displayValue} {unitShort} ({st.sharePercent}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(3, st.sharePercent)}%` }}
                        transition={{ duration: 0.45, delay: idx * 0.03, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: st.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 text-xs v22-muted">
                <strong className="text-[var(--text-primary)]">Notes:</strong>{' '}
                {inspectRecord.notes || 'No notes recorded.'}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit & Recalculate Modal */}
      <AnimatePresence>
        {editingRecord && editInputs && liveEditPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              onSubmit={handleSaveInlineEdit}
              className="v22-card rounded-[28px] max-w-2xl w-full p-6 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto"
            >
            <div className="flex items-center justify-between pb-3 border-b v22-divider">
              <div>
                <p className="text-xs v22-accent-text font-medium">Edit audit (metric inputs)</p>
                <h2 className="text-xl font-bold tracking-tight">{editingRecord.label}</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-xl v22-subcard hover:opacity-80"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Recalculation Banner */}
            <div className="p-3.5 rounded-2xl bg-[#132a26] text-white flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs">
                <span className="text-emerald-300/80">Recalculated Total:</span>{' '}
                <strong className="font-mono text-base text-[#fcd34d]">
                  {liveEditPreview.totalKgCO2e} kg CO₂e
                </strong>{' '}
                <span className="opacity-75 font-mono">
                  ({liveEditPreview.perCapitaKgCO2e} kg/person)
                </span>
              </div>
              <span className="text-xs font-mono text-emerald-300">
                Largest source: {liveEditPreview.peakStream.label}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5 text-xs">
              <div>
                <label className="block font-semibold mb-1">Electricity (kWh)</label>
                <input
                  type="number"
                  min={0}
                  value={editInputs.electricityKwh}
                  onChange={(e) =>
                    setEditInputs({
                      ...editInputs,
                      electricityKwh: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full px-3 py-2 font-mono v22-input rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Cooking LPG (kg)</label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={editInputs.lpgKg}
                  onChange={(e) =>
                    setEditInputs({
                      ...editInputs,
                      lpgKg: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full px-3 py-2 font-mono v22-input rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Petrol (Litres)</label>
                <input
                  type="number"
                  min={0}
                  value={editInputs.petrolLitres}
                  onChange={(e) =>
                    setEditInputs({
                      ...editInputs,
                      petrolLitres: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full px-3 py-2 font-mono v22-input rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Diesel (Litres)</label>
                <input
                  type="number"
                  min={0}
                  value={editInputs.dieselLitres}
                  onChange={(e) =>
                    setEditInputs({
                      ...editInputs,
                      dieselLitres: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full px-3 py-2 font-mono v22-input rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Air Travel (km)</label>
                <input
                  type="number"
                  min={0}
                  step="50"
                  value={editInputs.aviationKm}
                  onChange={(e) =>
                    setEditInputs({
                      ...editInputs,
                      aviationKm: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full px-3 py-2 font-mono v22-input rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Natural Gas (SCM)</label>
                <input
                  type="number"
                  min={0}
                  value={editInputs.naturalGasM3}
                  onChange={(e) =>
                    setEditInputs({
                      ...editInputs,
                      naturalGasM3: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full px-3 py-2 font-mono v22-input rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Water (kL / m³)</label>
                <input
                  type="number"
                  min={0}
                  value={editInputs.waterM3}
                  onChange={(e) =>
                    setEditInputs({
                      ...editInputs,
                      waterM3: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full px-3 py-2 font-mono v22-input rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Solid Waste (kg)</label>
                <input
                  type="number"
                  min={0}
                  value={editInputs.solidWasteKg}
                  onChange={(e) =>
                    setEditInputs({
                      ...editInputs,
                      solidWasteKg: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full px-3 py-2 font-mono v22-input rounded-xl"
                />
              </div>

              <div className="sm:col-span-2 md:col-span-4">
                <label className="block font-bold mb-1">Audit Verification Notes</label>
                <input
                  type="text"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3.5 py-2 v22-input rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t v22-divider">
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="px-4 py-2 text-xs font-bold v22-subcard rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold v22-btn-primary rounded-xl"
              >
                <Check className="w-3.5 h-3.5" />
                Save & Recalculate
              </button>
            </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
