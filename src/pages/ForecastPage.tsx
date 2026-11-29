import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, BrainCircuit, Check, GitBranch, Sliders, Table2 } from 'lucide-react';
import { useEcoTrack } from '../context/EcoTrackContext';
import { ActivityInputs } from '../types/carbon';
import {
  PARIS_TARGET_PER_PERSON_KG,
  QUICK_WINS_CATALOG,
  STREAM_META,
  formatCurrencyFromUsd,
  formatMass,
} from '../utils/calculations';
import { MLModelId, ML_FEATURES, runHouseholdMLPipeline } from '../utils/mlModels';
import { AnimatedCounter } from '../components/AnimatedCounter';

const MODEL_COLORS: Record<MLModelId, string> = {
  randomForest: '#10b981',
  decisionTree: '#f59e0b',
  linearRegression: '#3b82f6',
};

const FEATURE_TO_CATEGORY: Record<string, Array<string>> = {
  electricityKwh: ['electricity'],
  lpgPngThermal: ['lpg', 'png'],
  transportFuelL: ['petrol', 'diesel'],
  airTravelKm: ['airTravel'],
  waterWasteIdx: ['water', 'waste'],
  cleanOffsetScore: ['electricity', 'waste'],
};

export const ForecastPage: React.FC = () => {
  const { profile, audits, activeAudit } = useEcoTrack();
  const [horizonMonths, setHorizonMonths] = useState<1 | 3 | 6>(3);
  const [selectedModel, setSelectedModel] = useState<MLModelId>('randomForest');
  const [visibleModels, setVisibleModels] = useState<Record<MLModelId, boolean>>({
    randomForest: true,
    decisionTree: true,
    linearRegression: true,
  });
  const [scalingView, setScalingView] = useState<'minMax' | 'zScore'>('minMax');

  const mlResult = useMemo(
    () =>
      runHouseholdMLPipeline(
        audits,
        profile.regionId,
        profile.members,
        profile.solarOffsetPct,
        horizonMonths
      ),
    [audits, horizonMonths, profile.members, profile.regionId, profile.solarOffsetPct]
  );

  // Sync selected model initially to the best model when dataset changes meaningfully
  useEffect(() => {
    setSelectedModel(mlResult.bestModelId);
  }, [mlResult.bestModelId]);

  // Interactive What-If Scenario state initialized from activeAudit
  const [scenarioInputs, setScenarioInputs] = useState<ActivityInputs>({
    electricityKwh: activeAudit.electricityKwh,
    lpgKg: activeAudit.lpgKg,
    petrolL: activeAudit.petrolL,
    dieselL: activeAudit.dieselL,
    airTravelKm: activeAudit.airTravelKm,
    pngM3: activeAudit.pngM3,
    waterM3: activeAudit.waterM3,
    wasteKg: activeAudit.wasteKg,
    compostKg: activeAudit.compostKg,
    evKm: activeAudit.evKm,
    motorcycleKm: activeAudit.motorcycleKm,
    transitKm: activeAudit.transitKm,
    biomassKg: activeAudit.biomassKg,
    heatPumpKwh: activeAudit.heatPumpKwh || 0,
  });
  const [scenarioSolarPct, setScenarioSolarPct] = useState<number>(activeAudit.solarOffsetPct);

  useEffect(() => {
    setScenarioInputs({
      electricityKwh: activeAudit.electricityKwh,
      lpgKg: activeAudit.lpgKg,
      petrolL: activeAudit.petrolL,
      dieselL: activeAudit.dieselL,
      airTravelKm: activeAudit.airTravelKm,
      pngM3: activeAudit.pngM3,
      waterM3: activeAudit.waterM3,
      wasteKg: activeAudit.wasteKg,
      compostKg: activeAudit.compostKg,
      evKm: activeAudit.evKm,
      motorcycleKm: activeAudit.motorcycleKm,
      transitKm: activeAudit.transitKm,
      biomassKg: activeAudit.biomassKg,
      heatPumpKwh: activeAudit.heatPumpKwh || 0,
    });
    setScenarioSolarPct(activeAudit.solarOffsetPct);
  }, [activeAudit]);

  const scenarioPredictions = useMemo(
    () => mlResult.predictCustomScenario(scenarioInputs, scenarioSolarPct),
    [mlResult, scenarioInputs, scenarioSolarPct]
  );

  const activeModel = mlResult.models[selectedModel];
  const bestModel = mlResult.models[mlResult.bestModelId];
  const displayFactor = profile.unitSystem === 'metric' ? 1 : 2.20462262;
  const massUnit = profile.unitSystem === 'metric' ? 'kg' : 'lbs';
  const parisHouseholdCeiling = PARIS_TARGET_PER_PERSON_KG * Math.max(1, profile.members);

  const scenarioSelectedKg = scenarioPredictions[selectedModel];
  const scenarioPerPersonKg = scenarioSelectedKg / Math.max(1, profile.members);
  const scenarioTier =
    scenarioPerPersonKg <= 150
      ? { label: 'Minimal Consumption', cls: 'text-emerald-600 dark:text-emerald-400' }
      : scenarioPerPersonKg <= 320
      ? { label: 'Moderate Consumption', cls: 'text-amber-600 dark:text-amber-400' }
      : { label: 'High Consumption', cls: 'text-rose-600 dark:text-rose-400' };

  // Rank quick wins by top Random Forest feature drivers
  const prioritizedRecommendations = useMemo(() => {
    const driverOrder = mlResult.featureImportances.flatMap(
      (f) => FEATURE_TO_CATEGORY[f.key] || []
    );
    return [...QUICK_WINS_CATALOG]
      .sort((a, b) => {
        const idxA = driverOrder.indexOf(a.category);
        const idxB = driverOrder.indexOf(b.category);
        const rankA = idxA === -1 ? 99 : idxA;
        const rankB = idxB === -1 ? 99 : idxB;
        if (rankA !== rankB) return rankA - rankB;
        return b.annualSavingsKg - a.annualSavingsKg;
      })
      .slice(0, 4);
  }, [mlResult.featureImportances]);

  const toggleModelVisibility = (id: MLModelId) => {
    setVisibleModels((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (!next.randomForest && !next.decisionTree && !next.linearRegression) {
        return prev;
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Horizon Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Supervised Regression Pipeline · Random Forest · Decision Tree · Linear Regression
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5 text-balance">
            ML Carbon Forecasting Studio
          </h1>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] self-start">
          {([1, 3, 6] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setHorizonMonths(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 btn-press ${
                horizonMonths === m
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {m}-Month Forecast
            </button>
          ))}
        </div>
      </div>

      {/* Baseline Calibration Notice when fewer than 4 user audits exist */}
      {mlResult.preprocessing.isCalibratedBaseline && (
        <div className="bento-card rounded-2xl px-5 py-3.5 bg-[var(--bg-surface-alt)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <p className="text-[var(--text-secondary)]">
            Showing baseline-calibrated training across{' '}
            <strong className="font-mono text-[var(--text-primary)]">
              {mlResult.preprocessing.totalRecords}
            </strong>{' '}
            monthly vectors ({mlResult.preprocessing.userRecords} personal +{' '}
            {mlResult.preprocessing.calibrationRecords} regional seasonal priors). Log 4+ monthly
            audits to train exclusively on your household ledger.
          </p>
          <Link
            to="/calculator"
            className="font-semibold text-[var(--accent-secondary)] hover:underline whitespace-nowrap shrink-0 flex items-center gap-1"
          >
            <span>Log Monthly Audit</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 4 ML KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bento-card rounded-2xl p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Next-Month Prediction ({activeModel.shortName})
          </p>
          <div className="mt-2">
            <AnimatedCounter
              value={activeModel.nextMonthKg * displayFactor}
              decimals={1}
              suffix={` ${massUnit}`}
              className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]"
            />
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-2">
            {activeModel.consumptionLevel} Consumption ·{' '}
            <span className="font-mono">
              {formatMass(activeModel.nextMonthPerPersonKg, profile.unitSystem)}/person
            </span>
          </p>
        </div>

        <div className="bento-card rounded-2xl p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Best Performing Algorithm</p>
          <p className="text-xl font-bold tracking-tight mt-2 truncate">{bestModel.shortName}</p>
          <p className="text-xs text-[var(--text-secondary)] mt-2 font-mono tabular-nums">
            Accuracy {bestModel.accuracyPct}% · R² {bestModel.r2.toFixed(3)}
          </p>
        </div>

        <div className="bento-card rounded-2xl p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Historical Trend Slope</p>
          <p
            className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums mt-2 ${
              mlResult.monthlySlopeKg <= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {mlResult.monthlySlopeKg <= 0 ? '' : '+'}
            {(mlResult.monthlySlopeKg * displayFactor).toFixed(1)} {massUnit}/mo
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-2">
            Linear trend velocity across {mlResult.preprocessing.totalRecords} cycles
          </p>
        </div>

        <div className="bento-card rounded-2xl p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Data Preprocessing Pipeline</p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums mt-2">
            {mlResult.preprocessing.totalRecords} × {mlResult.preprocessing.featureCount}
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-2">
            Samples × Features · {mlResult.preprocessing.outliersFlagged} IQR outliers flagged
          </p>
        </div>
      </section>

      {/* Forecast Trajectory Chart */}
      <section className="bento-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Historical Fit &amp; {horizonMonths}-Month Out-of-Sample Trajectory (* Forecast)
            </p>
            <h2 className="text-lg font-bold tracking-tight">
              Actual vs. Multi-Model Predicted Emissions
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['randomForest', 'Random Forest'],
                ['decisionTree', 'Decision Tree'],
                ['linearRegression', 'Linear Regression'],
              ] as const
            ).map(([id, label]) => {
              const visible = visibleModels[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleModelVisibility(id)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-2 whitespace-nowrap btn-press ${
                    visible
                      ? 'bg-[var(--bg-surface-alt)] border-[var(--border-strong)] text-[var(--text-primary)]'
                      : 'bg-transparent border-[var(--border-subtle)] text-[var(--text-muted)] opacity-60'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: MODEL_COLORS[id] }}
                  />
                  <span>{label}</span>
                  {visible && <Check className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={mlResult.forecastSeries}
              margin={{ top: 12, right: 16, left: -6, bottom: 4 }}
            >
              <defs>
                <linearGradient id="mlActualFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#132a26" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#132a26" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: 'var(--text-primary)',
                }}
                formatter={(val: any, name: any) => [
                  formatMass(Number(val), profile.unitSystem),
                  String(name ?? ''),
                ]}
              />
              <ReferenceLine
                y={parisHouseholdCeiling}
                stroke="#d97706"
                strokeDasharray="4 4"
                label={{
                  value: 'Paris 1.5°C Limit',
                  position: 'insideTopRight',
                  fill: '#d97706',
                  fontSize: 10,
                }}
              />
              <Area
                type="monotone"
                dataKey="actualKg"
                name="Actual Footprint"
                stroke="var(--text-primary)"
                strokeWidth={2.5}
                fill="url(#mlActualFill)"
                connectNulls={false}
              />
              {visibleModels.randomForest && (
                <Line
                  type="monotone"
                  dataKey="randomForestKg"
                  name="Random Forest"
                  stroke={MODEL_COLORS.randomForest}
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              )}
              {visibleModels.decisionTree && (
                <Line
                  type="stepAfter"
                  dataKey="decisionTreeKg"
                  name="Decision Tree"
                  stroke={MODEL_COLORS.decisionTree}
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  dot={{ r: 2.5 }}
                />
              )}
              {visibleModels.linearRegression && (
                <Line
                  type="monotone"
                  dataKey="linearRegressionKg"
                  name="Linear Regression"
                  stroke={MODEL_COLORS.linearRegression}
                  strokeWidth={2}
                  strokeDasharray="6 3"
                  dot={{ r: 2.5 }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Model Comparison Matrix + Interactive What-If Scenario Simulator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bento-card rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Leave-One-Out Cross-Validation Benchmarks
              </p>
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 mt-0.5">
                <BrainCircuit className="w-4 h-4 text-[var(--accent-secondary)]" />
                <span>Algorithm Performance Comparison</span>
              </h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                  <th className="py-2.5 pr-3 font-medium">Algorithm</th>
                  <th className="py-2.5 px-3 font-medium text-right">R²</th>
                  <th className="py-2.5 px-3 font-medium text-right">RMSE</th>
                  <th className="py-2.5 px-3 font-medium text-right">MAE</th>
                  <th className="py-2.5 px-3 font-medium text-right">Accuracy</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Next Mo</th>
                </tr>
              </thead>
              <tbody>
                {(['randomForest', 'decisionTree', 'linearRegression'] as const).map((id) => {
                  const m = mlResult.models[id];
                  const isSelected = selectedModel === id;
                  const isBest = mlResult.bestModelId === id;
                  return (
                    <tr
                      key={id}
                      onClick={() => setSelectedModel(id)}
                      className={`border-b border-[var(--border-subtle)] last:border-b-0 cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[var(--accent-soft)]'
                          : 'hover:bg-[var(--bg-surface-alt)]'
                      }`}
                    >
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: MODEL_COLORS[id] }}
                          />
                          <div>
                            <p className="font-semibold text-xs sm:text-sm">
                              {m.shortName}
                              {isBest && (
                                <span className="ml-1.5 text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                                  (Best Fit)
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)]">
                              {m.consumptionLevel} Consumption
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs">
                        {m.r2.toFixed(3)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs">
                        {formatMass(m.rmseKg, profile.unitSystem)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs">
                        {formatMass(m.maeKg, profile.unitSystem)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {m.accuracyPct}%
                      </td>
                      <td className="py-3 pl-3 text-right font-mono tabular-nums text-xs font-bold">
                        {formatMass(m.nextMonthKg, profile.unitSystem)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
            Click any algorithm row to focus it as the primary model. {activeModel.description}
          </p>
        </div>

        {/* Interactive What-If ML Inference Simulator */}
        <div className="lg:col-span-5 bento-card rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">Real-Time Model Inference</p>
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 mt-0.5">
                <Sliders className="w-4 h-4 text-[var(--accent-secondary)]" />
                <span>What-If Habit Simulator</span>
              </h2>
            </div>
            <div className="text-right">
              <p className="font-mono tabular-nums text-lg font-extrabold">
                {formatMass(scenarioSelectedKg, profile.unitSystem)}
              </p>
              <p className={`text-[11px] font-semibold ${scenarioTier.cls}`}>
                {scenarioTier.label}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-xs">
              <div className="flex justify-between mb-1">
                <span className="font-medium text-[var(--text-secondary)]">Electricity Usage</span>
                <span className="font-mono tabular-nums font-semibold">
                  {Math.round(scenarioInputs.electricityKwh)} kWh
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1000}
                step={10}
                value={scenarioInputs.electricityKwh}
                onChange={(e) =>
                  setScenarioInputs((p) => ({ ...p, electricityKwh: Number(e.target.value) }))
                }
                className="w-full cursor-pointer accent-amber-500"
              />
            </label>

            <label className="block text-xs">
              <div className="flex justify-between mb-1">
                <span className="font-medium text-[var(--text-secondary)]">Petrol Fuel</span>
                <span className="font-mono tabular-nums font-semibold">
                  {Math.round(scenarioInputs.petrolL)} L
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={200}
                step={2}
                value={scenarioInputs.petrolL}
                onChange={(e) =>
                  setScenarioInputs((p) => ({ ...p, petrolL: Number(e.target.value) }))
                }
                className="w-full cursor-pointer accent-violet-500"
              />
            </label>

            <label className="block text-xs">
              <div className="flex justify-between mb-1">
                <span className="font-medium text-[var(--text-secondary)]">Air Travel</span>
                <span className="font-mono tabular-nums font-semibold">
                  {Math.round(scenarioInputs.airTravelKm)} km
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={4000}
                step={50}
                value={scenarioInputs.airTravelKm}
                onChange={(e) =>
                  setScenarioInputs((p) => ({ ...p, airTravelKm: Number(e.target.value) }))
                }
                className="w-full cursor-pointer accent-cyan-500"
              />
            </label>

            <label className="block text-xs">
              <div className="flex justify-between mb-1">
                <span className="font-medium text-[var(--text-secondary)]">Rooftop Solar Offset</span>
                <span className="font-mono tabular-nums font-semibold">{scenarioSolarPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={scenarioSolarPct}
                onChange={(e) => setScenarioSolarPct(Number(e.target.value))}
                className="w-full cursor-pointer accent-emerald-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--border-subtle)] text-center">
            {(['randomForest', 'decisionTree', 'linearRegression'] as const).map((id) => (
              <div key={id} className="p-2.5 rounded-xl bg-[var(--bg-surface-alt)]">
                <p className="text-[10px] text-[var(--text-muted)] truncate">
                  {mlResult.models[id].shortName}
                </p>
                <p className="font-mono tabular-nums text-xs font-bold mt-0.5">
                  {formatMass(scenarioPredictions[id], profile.unitSystem, 0)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Importance & Decision Tree Split Rules */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bento-card rounded-2xl p-6 space-y-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Random Forest Impurity Reduction
            </p>
            <h2 className="text-lg font-bold tracking-tight">Feature Importance Drivers</h2>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={mlResult.featureImportances.slice(0, 6)}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" horizontal={false} />
                <XAxis
                  type="number"
                  unit="%"
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={130}
                  tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: 'var(--text-primary)',
                  }}
                  formatter={(val: any) => [`${val}%`, 'Importance']}
                />
                <Bar dataKey="importancePct" fill="#10b981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 bento-card rounded-2xl p-6 space-y-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Extracted CART Classification Paths
            </p>
            <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 mt-0.5">
              <GitBranch className="w-4 h-4 text-amber-500" />
              <span>Decision Tree Leaf Rules</span>
            </h2>
          </div>

          <div className="space-y-2.5">
            {mlResult.decisionRules.map((rule, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-mono text-[var(--text-primary)] leading-snug">
                    IF {rule.condition}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    Matched {rule.samples} {rule.samples === 1 ? 'cycle' : 'cycles'}
                  </p>
                </div>
                <span className="font-mono tabular-nums text-xs font-bold shrink-0">
                  {formatMass(rule.predictedKg, profile.unitSystem, 0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Data Preprocessing Matrix + ML-Driven Recommendations */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bento-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Feature Engineering &amp; Scaling Matrix
              </p>
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 mt-0.5">
                <Table2 className="w-4 h-4 text-[var(--accent-secondary)]" />
                <span>Preprocessed Training Dataset</span>
              </h2>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setScalingView('minMax')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold btn-press ${
                  scalingView === 'minMax'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Min-Max [0–1]
              </button>
              <button
                type="button"
                onClick={() => setScalingView('zScore')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold btn-press ${
                  scalingView === 'zScore'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Z-Score (σ)
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-2 pr-2 font-medium">Cycle</th>
                  {ML_FEATURES.slice(0, 5).map((f) => (
                    <th key={f.key} className="py-2 px-2 font-medium text-right whitespace-nowrap">
                      {f.label.split(' ')[0]}
                    </th>
                  ))}
                  <th className="py-2 pl-2 font-medium text-right">Target CO₂e</th>
                </tr>
              </thead>
              <tbody>
                {mlResult.preprocessing.records.slice(-6).map((rec) => {
                  const vec = scalingView === 'minMax' ? rec.minMaxFeatures : rec.zScoreFeatures;
                  return (
                    <tr
                      key={rec.month}
                      className="border-b border-[var(--border-subtle)] last:border-b-0"
                    >
                      <td className="py-2.5 pr-2 font-mono font-semibold whitespace-nowrap">
                        {rec.label}
                        {rec.isSyntheticCalibration && (
                          <span className="ml-1 text-[10px] text-[var(--text-muted)]">(prior)</span>
                        )}
                      </td>
                      {vec.slice(0, 5).map((val, idx) => (
                        <td
                          key={idx}
                          className="py-2.5 px-2 text-right font-mono tabular-nums text-[var(--text-secondary)]"
                        >
                          {val.toFixed(2)}
                        </td>
                      ))}
                      <td className="py-2.5 pl-2 text-right font-mono tabular-nums font-bold">
                        {formatMass(rec.targetKg, profile.unitSystem, 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bento-card rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Targeted by Top ML Drivers
              </p>
              <h2 className="text-lg font-bold tracking-tight">ML-Prioritized Actions</h2>
            </div>
            <Link
              to="/recommendations"
              className="text-xs font-semibold text-[var(--accent-secondary)] hover:underline whitespace-nowrap"
            >
              View All Guides
            </Link>
          </div>

          <div className="space-y-2.5">
            {prioritizedRecommendations.map((act) => {
              const meta = act.category !== 'all' ? STREAM_META[act.category] : null;
              return (
                <div
                  key={act.id}
                  className="p-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold leading-snug">{act.title}</p>
                    <span className="font-mono tabular-nums text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                      -{formatMass(act.annualSavingsKg, profile.unitSystem, 0)}/yr
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1">
                    {meta ? `${meta.emoji} ${meta.label}` : 'Multi-Stream'} · {act.difficulty} ·{' '}
                    {formatCurrencyFromUsd(act.annualSavingsUsd, profile.currency)}/yr
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
