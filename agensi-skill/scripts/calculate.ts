/**
 * Standalone Household Carbon Footprint Calculator CLI
 * Zero external dependencies — run with:
 *   npx tsx scripts/calculate.ts '{"regionId":"IN","electricityKwh":300,"lpgKg":14.2,"petrolLitres":40,"householdMembers":4}'
 */

export interface HouseholdInputs {
  regionId?: string;
  customGridFactorKgPerKwh?: number | null;
  solarOffsetPercent?: number;
  electricityKwh?: number;
  solarNetMeteringKwh?: number;
  lpgKg?: number;
  naturalGasM3?: number;
  heatingOilKeroseneLitres?: number;
  biomassFirewoodKg?: number;
  heatPumpInductionKwh?: number;
  petrolLitres?: number;
  dieselLitres?: number;
  evKm?: number;
  motorcycleKm?: number;
  publicTransitKm?: number;
  aviationKm?: number;
  waterM3?: number;
  solidWasteKg?: number;
  compostedWasteKg?: number;
  householdMembers?: number;
}

const REGION_GRIDS: Record<string, { name: string; factor: number; nationalAvgKg: number }> = {
  IN: { name: 'India', factor: 0.82, nationalAvgKg: 175 },
  global: { name: 'Global Average', factor: 0.44, nationalAvgKg: 390 },
  US: { name: 'United States', factor: 0.37, nationalAvgKg: 1180 },
  EU: { name: 'European Union', factor: 0.23, nationalAvgKg: 540 },
  GB: { name: 'United Kingdom', factor: 0.19, nationalAvgKg: 450 },
  FR: { name: 'France', factor: 0.05, nationalAvgKg: 360 },
  BR_NO: { name: 'Brazil / Norway', factor: 0.08, nationalAvgKg: 220 },
  AU: { name: 'Australia', factor: 0.65, nationalAvgKg: 1210 },
  AF: { name: 'East & West Africa', factor: 0.48, nationalAvgKg: 110 },
};

const PARIS_TARGET_PER_CAPITA_KG = 167;

const nonNeg = (v: unknown, label: string, warnings: string[], max?: number): number => {
  if (v === undefined || v === null) return 0;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) {
    warnings.push(`${label} was invalid or negative (${String(v)}); clamped to 0.`);
    return 0;
  }
  if (max !== undefined && n > max) {
    warnings.push(`${label} (${n}) is unusually high; please verify units.`);
  }
  return n;
};

const round2 = (n: number) => Number(n.toFixed(2));

export function runCalculation(raw: HouseholdInputs) {
  const warnings: string[] = [];
  const regionId = raw.regionId && REGION_GRIDS[raw.regionId] ? raw.regionId : 'global';
  const region = REGION_GRIDS[regionId];

  const baseGridFactor =
    typeof raw.customGridFactorKgPerKwh === 'number' &&
    Number.isFinite(raw.customGridFactorKgPerKwh) &&
    raw.customGridFactorKgPerKwh >= 0
      ? raw.customGridFactorKgPerKwh
      : region.factor;

  const solarOffsetPercent = Math.min(
    100,
    nonNeg(raw.solarOffsetPercent, 'solarOffsetPercent', warnings, 100)
  );
  const solarRatio = solarOffsetPercent / 100;
  const effectiveGridFactor = Number((baseGridFactor * (1 - solarRatio)).toFixed(4));

  const members = Math.max(1, Math.round(nonNeg(raw.householdMembers ?? 1, 'householdMembers', warnings, 20) || 1));
  const electricityKwh = nonNeg(raw.electricityKwh, 'electricityKwh', warnings, 5000);
  const solarNetMeteringKwh = nonNeg(raw.solarNetMeteringKwh, 'solarNetMeteringKwh', warnings, 5000);
  const lpgKg = nonNeg(raw.lpgKg, 'lpgKg', warnings, 200);
  const naturalGasM3 = nonNeg(raw.naturalGasM3, 'naturalGasM3', warnings, 1000);
  const heatingOilKeroseneLitres = nonNeg(raw.heatingOilKeroseneLitres, 'heatingOilKeroseneLitres', warnings, 1000);
  const biomassFirewoodKg = nonNeg(raw.biomassFirewoodKg, 'biomassFirewoodKg', warnings, 1000);
  const heatPumpInductionKwh = nonNeg(raw.heatPumpInductionKwh, 'heatPumpInductionKwh', warnings, 3000);
  const petrolLitres = nonNeg(raw.petrolLitres, 'petrolLitres', warnings, 1500);
  const dieselLitres = nonNeg(raw.dieselLitres, 'dieselLitres', warnings, 1500);
  const evKm = nonNeg(raw.evKm, 'evKm', warnings, 10000);
  const motorcycleKm = nonNeg(raw.motorcycleKm, 'motorcycleKm', warnings, 10000);
  const publicTransitKm = nonNeg(raw.publicTransitKm, 'publicTransitKm', warnings, 15000);
  const aviationKm = nonNeg(raw.aviationKm, 'aviationKm', warnings, 100000);
  const waterM3 = nonNeg(raw.waterM3, 'waterM3', warnings, 500);
  const solidWasteKg = nonNeg(raw.solidWasteKg, 'solidWasteKg', warnings, 1000);
  const compostedWasteKg = nonNeg(raw.compostedWasteKg, 'compostedWasteKg', warnings, 1000);

  if (compostedWasteKg > solidWasteKg) {
    warnings.push('compostedWasteKg exceeds solidWasteKg; composting credit capped at total waste.');
  }
  if (solarNetMeteringKwh > electricityKwh + heatPumpInductionKwh) {
    warnings.push('solarNetMeteringKwh exceeds grid electricity; net grid draw floored at 0 kWh.');
  }

  const netGridKwh = Math.max(0, electricityKwh - solarNetMeteringKwh);
  const grossWasteKgCO2 = solidWasteKg * 0.52;
  const compostAvoidedKg = Math.min(grossWasteKgCO2, Math.min(solidWasteKg, compostedWasteKg) * 0.4);
  const waterKgCO2 = waterM3 * 0.344;
  const wasteKgCO2 = Math.max(0, grossWasteKgCO2 - compostAvoidedKg);

  const scope1Kg =
    lpgKg * 2.98 +
    naturalGasM3 * 2.02 +
    heatingOilKeroseneLitres * 2.54 +
    biomassFirewoodKg * 1.75 +
    petrolLitres * 2.31 +
    dieselLitres * 2.68;

  const scope2Kg =
    netGridKwh * effectiveGridFactor +
    heatPumpInductionKwh * effectiveGridFactor +
    evKm * 0.18 * effectiveGridFactor;

  const scope3Kg =
    motorcycleKm * 0.075 +
    publicTransitKm * 0.035 +
    aviationKm * 0.115 +
    waterKgCO2 +
    wasteKgCO2;

  const totalKgCO2e = Math.max(0, scope1Kg + scope2Kg + scope3Kg);
  const perCapitaKgCO2e = totalKgCO2e / members;

  const grossKwhForSolar = electricityKwh + heatPumpInductionKwh + evKm * 0.18;
  const solarAvoidedKg =
    Math.min(grossKwhForSolar, solarNetMeteringKwh) * effectiveGridFactor +
    Math.max(0, grossKwhForSolar - solarNetMeteringKwh) * baseGridFactor * solarRatio;

  const parisStatus =
    perCapitaKgCO2e <= PARIS_TARGET_PER_CAPITA_KG
      ? 'aligned'
      : perCapitaKgCO2e <= PARIS_TARGET_PER_CAPITA_KG * 1.4
      ? 'moderate'
      : 'high';

  const share = (kg: number) => (totalKgCO2e > 0 ? Number(((kg / totalKgCO2e) * 100).toFixed(1)) : 0);

  return {
    region: { id: regionId, name: region.name, effectiveGridFactorKgPerKwh: effectiveGridFactor },
    householdMembers: members,
    totalKgCO2e: round2(totalKgCO2e),
    perCapitaKgCO2e: round2(perCapitaKgCO2e),
    scopes: {
      scope1Direct: { kgCO2e: round2(scope1Kg), sharePercent: share(scope1Kg) },
      scope2IndirectEnergy: { kgCO2e: round2(scope2Kg), sharePercent: share(scope2Kg) },
      scope3OtherIndirect: { kgCO2e: round2(scope3Kg), sharePercent: share(scope3Kg) },
    },
    offsets: {
      solarAvoidedKg: round2(solarAvoidedKg),
      compostAvoidedKg: round2(compostAvoidedKg),
      totalAvoidedKg: round2(solarAvoidedKg + compostAvoidedKg),
    },
    benchmarks: {
      parisTargetPerCapitaKg: PARIS_TARGET_PER_CAPITA_KG,
      parisAlignmentRatio: round2(perCapitaKgCO2e / PARIS_TARGET_PER_CAPITA_KG),
      parisStatus,
      nationalAvgPerCapitaKg: region.nationalAvgKg,
    },
    warnings,
  };
}

// CLI execution when run directly
const arg = process.argv[2];
if (arg) {
  try {
    const parsed = JSON.parse(arg) as HouseholdInputs;
    console.log(JSON.stringify(runCalculation(parsed), null, 2));
  } catch (err) {
    console.error('Invalid JSON input:', err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
