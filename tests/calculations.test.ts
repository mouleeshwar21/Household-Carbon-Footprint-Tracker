import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ActivityInputsMetric,
  CONVERSIONS,
  calculateHouseholdFootprint,
  fromDisplayUnit,
  getEffectiveGridFactor,
  toDisplayUnit,
  validateActivityInputs,
} from '../src/utils/calculations';
import { createSeededRecords } from '../src/services/carbonApi';

const BASE_INPUTS: ActivityInputsMetric = {
  regionId: 'IN',
  solarOffsetPercent: 0,
  electricityKwh: 300,
  solarNetMeteringKwh: 0,
  lpgKg: 14.2,
  naturalGasM3: 10,
  heatingOilKeroseneLitres: 0,
  biomassFirewoodKg: 0,
  heatPumpInductionKwh: 0,
  petrolLitres: 40,
  dieselLitres: 10,
  evKm: 0,
  motorcycleKm: 100,
  publicTransitKm: 150,
  aviationKm: 500,
  waterM3: 18,
  solidWasteKg: 40,
  compostedWasteKg: 10,
  householdMembers: 4,
};

function approxEqual(actual: number, expected: number, tolerance = 0.05, msg?: string) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${msg ? `${msg}: ` : ''}expected ${expected} ± ${tolerance}, got ${actual}`
  );
}

describe('EcoTrack Calculation Engine', () => {
  it('computes all 8 emission streams accurately using India default grid factor (0.82)', () => {
    const res = calculateHouseholdFootprint(BASE_INPUTS, 'metric');

    approxEqual(res.streams.electricity.kgCO2e, 300 * 0.82); // 246.0
    approxEqual(res.streams.cookingGas.kgCO2e, 14.2 * 2.98); // 42.32
    approxEqual(res.streams.naturalGas.kgCO2e, 10 * 2.02); // 20.2
    approxEqual(res.streams.petrol.kgCO2e, 40 * 2.31 + 100 * 0.075 + 150 * 0.035); // 105.15
    approxEqual(res.streams.diesel.kgCO2e, 10 * 2.68); // 26.8
    approxEqual(res.streams.airTravel.kgCO2e, 500 * 0.115); // 57.5
    approxEqual(res.streams.water.kgCO2e, 18 * 0.344); // 6.19
    approxEqual(res.streams.waste.kgCO2e, 40 * 0.52 - 10 * 0.4); // 16.8

    const sumStreams = res.streamList.reduce((acc, s) => acc + s.kgCO2e, 0);
    approxEqual(res.totalKgCO2e, sumStreams, 0.05, 'total equals sum of 8 streams');
    approxEqual(res.perCapitaKgCO2e, res.totalKgCO2e / 4, 0.02, 'per capita division');
  });

  it('ensures Scope 1 + Scope 2 + Scope 3 sum exactly to totalKgCO2e', () => {
    const res = calculateHouseholdFootprint(
      {
        ...BASE_INPUTS,
        solarOffsetPercent: 15,
        solarNetMeteringKwh: 45,
        heatPumpInductionKwh: 30,
        evKm: 120,
        heatingOilKeroseneLitres: 5,
        biomassFirewoodKg: 8,
      },
      'metric'
    );

    const scopeSum =
      res.scopes.scope1.kgCO2e + res.scopes.scope2.kgCO2e + res.scopes.scope3.kgCO2e;
    approxEqual(scopeSum, res.totalKgCO2e, 0.05, 'Scope 1+2+3 must equal total emissions');

    const shareSum = res.scopeList.reduce((acc, s) => acc + s.sharePercent, 0);
    approxEqual(shareSum, 100, 0.3, 'Scope share percentages sum to ~100%');
  });

  it('supports regional grid presets and custom grid factor overrides', () => {
    assert.equal(getEffectiveGridFactor({ regionId: 'IN', solarOffsetPercent: 0 }), 0.82);
    assert.equal(getEffectiveGridFactor({ regionId: 'FR', solarOffsetPercent: 0 }), 0.05);
    assert.equal(
      getEffectiveGridFactor({
        regionId: 'IN',
        customGridFactorKgPerKwh: 0.3,
        solarOffsetPercent: 50,
      }),
      0.15
    );
  });

  it('clamps solar offset percentage and floors net grid draw at zero', () => {
    assert.equal(getEffectiveGridFactor({ regionId: 'IN', solarOffsetPercent: 150 }), 0);
    assert.equal(getEffectiveGridFactor({ regionId: 'IN', solarOffsetPercent: -20 }), 0.82);

    const res = calculateHouseholdFootprint(
      {
        ...BASE_INPUTS,
        electricityKwh: 100,
        solarNetMeteringKwh: 250,
      },
      'metric'
    );
    assert.equal(res.streams.electricity.kgCO2e, 0);
    assert.ok(res.offsets.solarAvoidedKg >= 0);
  });

  it('caps composting credit at solid waste mass and prevents negative waste emissions', () => {
    const res = calculateHouseholdFootprint(
      {
        ...BASE_INPUTS,
        solidWasteKg: 20,
        compostedWasteKg: 100,
      },
      'metric'
    );
    // gross = 20 * 0.52 = 10.4; credit = 20 * -0.40 = -8.0 -> net = 2.4
    approxEqual(res.streams.waste.kgCO2e, 2.4);
    approxEqual(res.offsets.compostAvoidedKg, 8.0);
  });

  it('guards against zero or negative household members', () => {
    const res = calculateHouseholdFootprint({ ...BASE_INPUTS, householdMembers: 0 }, 'metric');
    assert.ok(Number.isFinite(res.perCapitaKgCO2e));
    approxEqual(res.perCapitaKgCO2e, res.totalKgCO2e);
  });

  it('computes accurate metric <-> imperial conversions round-trip', () => {
    const resImperial = calculateHouseholdFootprint(BASE_INPUTS, 'imperial');
    const resMetric = calculateHouseholdFootprint(BASE_INPUTS, 'metric');
    approxEqual(
      resImperial.totalDisplay,
      resMetric.totalKgCO2e * CONVERSIONS.KG_TO_LBS,
      0.5
    );
    assert.equal(resImperial.unitLabel, 'lbs CO₂e');

    approxEqual(fromDisplayUnit(toDisplayUnit(50, 'mass', 'imperial'), 'mass', 'imperial'), 50, 0.2);
    approxEqual(
      fromDisplayUnit(toDisplayUnit(40, 'liquidFuel', 'imperial'), 'liquidFuel', 'imperial'),
      40,
      0.2
    );
    approxEqual(
      fromDisplayUnit(toDisplayUnit(100, 'distance', 'imperial'), 'distance', 'imperial'),
      100,
      0.2
    );
    assert.equal(toDisplayUnit(250, 'kwh', 'imperial'), 250);
  });

  it('validates invalid, negative, and extreme activity inputs', () => {
    const validation = validateActivityInputs({
      ...BASE_INPUTS,
      electricityKwh: -10,
      lpgKg: Number.NaN,
      aviationKm: 150000,
      compostedWasteKg: 90,
      solidWasteKg: 40,
      solarNetMeteringKwh: 500,
      householdMembers: 0,
    });

    assert.equal(validation.isValid, false);
    assert.ok(validation.errors.length >= 2);
    assert.equal(validation.sanitized.electricityKwh, 0);
    assert.equal(validation.sanitized.lpgKg, 0);
    assert.equal(validation.sanitized.householdMembers, 1);
    assert.ok(validation.warnings.length >= 3);
  });

  it('verifies seeded 6-month household trajectory and consistent Scope totals', () => {
    const records = createSeededRecords('IN', 4, 'metric');
    assert.ok(records.length >= 6);

    for (const rec of records) {
      const scopeSum =
        rec.result.scopes.scope1.kgCO2e +
        rec.result.scopes.scope2.kgCO2e +
        rec.result.scopes.scope3.kgCO2e;
      approxEqual(scopeSum, rec.result.totalKgCO2e, 0.05, `${rec.label} scope sum`);
      assert.ok(rec.result.offsets.totalAvoidedKg >= 0);
    }

    const first = records[0];
    const last = records[records.length - 1];
    assert.ok(last.result.totalKgCO2e < first.result.totalKgCO2e, 'emissions trend decreases');
  });
});
