export type UnitSystem = 'metric' | 'imperial';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR' | 'JPY' | 'BRL' | 'KES' | 'NGN';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  rateFromUSD: number;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', rateFromUSD: 1, locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', rateFromUSD: 0.92, locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', rateFromUSD: 0.79, locale: 'en-GB' },
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', rateFromUSD: 83.5, locale: 'en-IN' },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', rateFromUSD: 154.0, locale: 'ja-JP' },
  BRL: { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', rateFromUSD: 5.15, locale: 'pt-BR' },
  KES: { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling', rateFromUSD: 131.0, locale: 'en-KE' },
  NGN: { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', rateFromUSD: 1480.0, locale: 'en-NG' },
};

export interface RegionGridPreset {
  id: string;
  name: string;
  authority: string;
  factorKgPerKwh: number;
  nationalMonthlyPerCapitaKg: number;
  defaultCurrency: CurrencyCode;
  defaultUnit: UnitSystem;
  climateZone: 'tropical' | 'temperate' | 'continental' | 'arid';
}

export const REGION_GRID_PRESETS: RegionGridPreset[] = [
  {
    id: 'IN',
    name: 'India',
    authority: 'CEA India / IEA',
    factorKgPerKwh: 0.82,
    nationalMonthlyPerCapitaKg: 175,
    defaultCurrency: 'INR',
    defaultUnit: 'metric',
    climateZone: 'tropical',
  },
  {
    id: 'global',
    name: 'Global Average',
    authority: 'IEA Global Grid Average',
    factorKgPerKwh: 0.44,
    nationalMonthlyPerCapitaKg: 390,
    defaultCurrency: 'USD',
    defaultUnit: 'metric',
    climateZone: 'temperate',
  },
  {
    id: 'US',
    name: 'United States',
    authority: 'EPA eGRID Average',
    factorKgPerKwh: 0.37,
    nationalMonthlyPerCapitaKg: 1180,
    defaultCurrency: 'USD',
    defaultUnit: 'imperial',
    climateZone: 'continental',
  },
  {
    id: 'EU',
    name: 'European Union',
    authority: 'EEA Average',
    factorKgPerKwh: 0.23,
    nationalMonthlyPerCapitaKg: 540,
    defaultCurrency: 'EUR',
    defaultUnit: 'metric',
    climateZone: 'temperate',
  },
  {
    id: 'GB',
    name: 'United Kingdom',
    authority: 'DEFRA UK Grid',
    factorKgPerKwh: 0.19,
    nationalMonthlyPerCapitaKg: 450,
    defaultCurrency: 'GBP',
    defaultUnit: 'metric',
    climateZone: 'temperate',
  },
  {
    id: 'FR',
    name: 'France',
    authority: 'Low-Carbon Nuclear/Hydro (RTE)',
    factorKgPerKwh: 0.05,
    nationalMonthlyPerCapitaKg: 360,
    defaultCurrency: 'EUR',
    defaultUnit: 'metric',
    climateZone: 'temperate',
  },
  {
    id: 'BR_NO',
    name: 'Brazil / Norway',
    authority: 'High-Renewable / Hydro Grid',
    factorKgPerKwh: 0.08,
    nationalMonthlyPerCapitaKg: 220,
    defaultCurrency: 'BRL',
    defaultUnit: 'metric',
    climateZone: 'tropical',
  },
  {
    id: 'AU',
    name: 'Australia',
    authority: 'NGA National Grid Average',
    factorKgPerKwh: 0.65,
    nationalMonthlyPerCapitaKg: 1210,
    defaultCurrency: 'USD',
    defaultUnit: 'metric',
    climateZone: 'arid',
  },
  {
    id: 'AF',
    name: 'East & West Africa Regional Grids',
    authority: 'UNFCCC / Regional Power Pools',
    factorKgPerKwh: 0.48,
    nationalMonthlyPerCapitaKg: 110,
    defaultCurrency: 'KES',
    defaultUnit: 'metric',
    climateZone: 'tropical',
  },
];

// The 8 Fixed Household Carbon Activity Streams (Consistent Color System across ALL charts, badges, icons)
export type ActivityStreamKey =
  | 'electricity'
  | 'cookingGas'
  | 'petrol'
  | 'diesel'
  | 'airTravel'
  | 'naturalGas'
  | 'water'
  | 'waste';

export type EmissionCategoryKey = 'electricity' | 'cookingHeating' | 'mobility' | 'waterWaste';

export interface StreamMeta {
  key: ActivityStreamKey;
  groupKey: EmissionCategoryKey;
  label: string;
  shortLabel: string;
  emoji: string;
  color: string; // Hex color from Section 0.C
  factorKgPerUnit: number;
  unitMetric: string;
  unitImperial: string;
  source: string;
  whatItCovers: string;
  contextHint: string;
  sliderMax: number;
  sliderStep: number;
  budgetWeight: number;
  inputField: keyof ActivityInputsMetric;
  conversionType: 'kwh' | 'mass' | 'liquidFuel' | 'distance' | 'naturalGas' | 'waterVolume';
}

export const STREAM_KEYS: ActivityStreamKey[] = [
  'electricity',
  'cookingGas',
  'petrol',
  'diesel',
  'airTravel',
  'naturalGas',
  'water',
  'waste',
];

export const STREAM_METADATA: Record<ActivityStreamKey, StreamMeta> = {
  electricity: {
    key: 'electricity',
    groupKey: 'electricity',
    label: 'Electricity',
    shortLabel: 'Electricity',
    emoji: '⚡',
    color: '#F59E0B', // amber-500
    factorKgPerUnit: 0.82,
    unitMetric: 'kWh/mo',
    unitImperial: 'kWh/mo',
    source: 'CEA India / IEA',
    whatItCovers: 'Lights, fans, AC, fridge, washing machine, TV, charging devices',
    contextHint: 'Average Indian household: ~150–250 kWh/month · Summer AC home: ~450 kWh/month',
    sliderMax: 1500,
    sliderStep: 10,
    budgetWeight: 0.28,
    inputField: 'electricityKwh',
    conversionType: 'kwh',
  },
  cookingGas: {
    key: 'cookingGas',
    groupKey: 'cookingHeating',
    label: 'Cooking Gas (LPG)',
    shortLabel: 'Cooking Gas',
    emoji: '🔥',
    color: '#EF4444', // red-500
    factorKgPerUnit: 2.98,
    unitMetric: 'kg/mo',
    unitImperial: 'lbs/mo',
    source: 'IPCC 2006',
    whatItCovers: 'Daily cooking — stove burners, boiling, frying (1 cylinder ≈ 14.2 kg)',
    contextHint: '1 standard domestic LPG cylinder = 14.2 kg (~42.3 kg CO₂e)',
    sliderMax: 50,
    sliderStep: 0.5,
    budgetWeight: 0.14,
    inputField: 'lpgKg',
    conversionType: 'mass',
  },
  petrol: {
    key: 'petrol',
    groupKey: 'mobility',
    label: 'Petrol (Car/Bike)',
    shortLabel: 'Petrol',
    emoji: '⛽',
    color: '#8B5CF6', // violet-500
    factorKgPerUnit: 2.31,
    unitMetric: 'litres/mo',
    unitImperial: 'gallons/mo',
    source: 'DEFRA / EPA',
    whatItCovers: 'Daily commute, school runs, errands by petrol car or two-wheeler',
    contextHint: 'Typical urban commuter: ~40–75 litres/month (15 km/day commute)',
    sliderMax: 300,
    sliderStep: 2,
    budgetWeight: 0.18,
    inputField: 'petrolLitres',
    conversionType: 'liquidFuel',
  },
  diesel: {
    key: 'diesel',
    groupKey: 'mobility',
    label: 'Diesel (Car/Generator)',
    shortLabel: 'Diesel',
    emoji: '🚛',
    color: '#6366F1', // indigo-500
    factorKgPerUnit: 2.68,
    unitMetric: 'litres/mo',
    unitImperial: 'gallons/mo',
    source: 'DEFRA / EPA',
    whatItCovers: 'Diesel SUV/car commute and backup diesel generator usage',
    contextHint: 'Zero for non-diesel households · SUV highway commute: ~45–90 litres/month',
    sliderMax: 250,
    sliderStep: 2,
    budgetWeight: 0.08,
    inputField: 'dieselLitres',
    conversionType: 'liquidFuel',
  },
  airTravel: {
    key: 'airTravel',
    groupKey: 'mobility',
    label: 'Air Travel',
    shortLabel: 'Air Travel',
    emoji: '✈️',
    color: '#06B6D4', // cyan-500
    factorKgPerUnit: 0.115,
    unitMetric: 'p-km/mo',
    unitImperial: 'p-mi/mo',
    source: 'ICAO RFI',
    whatItCovers: 'Domestic and international passenger flights',
    contextHint: '1 short domestic flight (Delhi–Mumbai) ≈ 1,150 passenger-km (~132 kg CO₂e)',
    sliderMax: 5000,
    sliderStep: 50,
    budgetWeight: 0.10,
    inputField: 'aviationKm',
    conversionType: 'distance',
  },
  naturalGas: {
    key: 'naturalGas',
    groupKey: 'cookingHeating',
    label: 'Piped Natural Gas (PNG)',
    shortLabel: 'Natural Gas',
    emoji: '🔶',
    color: '#F97316', // orange-500
    factorKgPerUnit: 2.02,
    unitMetric: 'm³/mo',
    unitImperial: 'therms/mo',
    source: 'EPA',
    whatItCovers: 'Gas geysers, PNG cooking connections, room heaters',
    contextHint: 'Typical PNG kitchen + water heater household: ~15–30 m³/month',
    sliderMax: 150,
    sliderStep: 1,
    budgetWeight: 0.10,
    inputField: 'naturalGasM3',
    conversionType: 'naturalGas',
  },
  water: {
    key: 'water',
    groupKey: 'waterWaste',
    label: 'Water Consumption',
    shortLabel: 'Water',
    emoji: '💧',
    color: '#3B82F6', // blue-500
    factorKgPerUnit: 0.344,
    unitMetric: 'm³/mo',
    unitImperial: 'gal/mo',
    source: 'DEFRA / UK Water',
    whatItCovers: 'Drinking, bathing, cleaning, washing — municipal pumping & treatment',
    contextHint: '4-person household average: ~15–22 m³/month (135 L/person/day)',
    sliderMax: 80,
    sliderStep: 1,
    budgetWeight: 0.05,
    inputField: 'waterM3',
    conversionType: 'waterVolume',
  },
  waste: {
    key: 'waste',
    groupKey: 'waterWaste',
    label: 'Household Waste',
    shortLabel: 'Waste',
    emoji: '♻️',
    color: '#84CC16', // lime-500
    factorKgPerUnit: 0.52,
    unitMetric: 'kg/mo',
    unitImperial: 'lbs/mo',
    source: 'IPCC Landfill CH₄',
    whatItCovers: 'Kitchen waste, packaging, non-recyclables sent to landfill',
    contextHint: 'Typical urban family: ~35–55 kg/month · Home composting cuts 60%',
    sliderMax: 150,
    sliderStep: 1,
    budgetWeight: 0.07,
    inputField: 'solidWasteKg',
    conversionType: 'mass',
  },
};

export const STREAM_KEYS_ORDERED: ActivityStreamKey[] = [
  'electricity',
  'cookingGas',
  'petrol',
  'diesel',
  'airTravel',
  'naturalGas',
  'water',
  'waste',
];

// Scientific deterministic factors (stored internally in Metric base units)
export const EMISSION_FACTORS = {
  electricity: {
    defaultGridKgPerKwh: 0.82,
    rooftopSolarKgPerKwh: 0.0,
  },
  cookingHeating: {
    lpgKgPerKg: 2.98,
    pngKgPerM3: 2.02,
    pngKgPerTherm: 5.3,
    keroseneKgPerLitre: 2.54,
    biomassKgPerKg: 1.75,
  },
  mobility: {
    petrolKgPerLitre: 2.31,
    petrolKgPerGallon: 8.78,
    dieselKgPerLitre: 2.68,
    dieselKgPerGallon: 10.18,
    evKwhPerKm: 0.18,
    motorcycleKgPerKm: 0.075,
    publicTransitKgPerKm: 0.035,
    aviationKgPerKm: 0.115,
  },
  waterWaste: {
    waterKgPerM3: 0.344,
    solidWasteKgPerKg: 0.52,
    compostingCreditKgPerKg: -0.40,
  },
  benchmarks: {
    parisMonthlyPerCapitaKg: 167, // 2.0 tonnes CO2e / year = 167 kg/person/month
    treeAnnualAbsorptionKg: 22, // 1 mature tree absorbs ~22 kg CO2/year
  },
};

// Unit conversion constants (Zero-loss bidirectional conversion)
export const CONVERSIONS = {
  KG_TO_LBS: 2.20462262185,
  LITRE_TO_GAL: 0.26417205236,
  M3_TO_THERM: 0.38119,
  M3_WATER_TO_GAL: 264.17205236,
  KM_TO_MILES: 0.62137119224,
  M2_TO_SQFT: 10.7639104167,
};

export interface ActivityInputsMetric {
  regionId: string;
  customGridFactorKgPerKwh?: number | null;
  solarOffsetPercent: number;

  // 1. Electricity
  electricityKwh: number;
  solarNetMeteringKwh: number;

  // 2. Cooking & Heating
  lpgKg: number;
  naturalGasM3: number;
  heatingOilKeroseneLitres: number;
  biomassFirewoodKg: number;
  heatPumpInductionKwh: number;

  // 3. Transport & Mobility
  petrolLitres: number;
  dieselLitres: number;
  evKm: number;
  motorcycleKm: number;
  publicTransitKm: number;
  aviationKm: number;

  // 4. Water & Waste
  waterM3: number;
  solidWasteKg: number;
  compostedWasteKg: number;

  // Household context
  householdMembers: number;
}

export interface StreamBreakdownItem {
  key: ActivityStreamKey;
  label: string;
  shortLabel: string;
  emoji: string;
  color: string;
  rawInputMetric: number;
  unitLabel: string;
  factorLabel: string;
  source: string;
  kgCO2e: number;
  displayValue: number;
  sharePercent: number;
  fairShareBudgetKg: number;
}

export interface CategoryBreakdownItem {
  key: EmissionCategoryKey;
  label: string;
  kgCO2e: number;
  displayValue: number;
  sharePercent: number;
  fairShareBudgetKg: number;
}

export type ScopeKey = 'scope1' | 'scope2' | 'scope3';

export interface ScopeBreakdownItem {
  key: ScopeKey;
  title: string;
  subtitle: string;
  kgCO2e: number;
  displayValue: number;
  sharePercent: number;
}

export interface OffsetSummary {
  solarAvoidedKg: number;
  compostAvoidedKg: number;
  totalAvoidedKg: number;
  displayTotalAvoided: number;
}

export interface InputValidationResult {
  sanitized: ActivityInputsMetric;
  errors: string[];
  warnings: string[];
  isValid: boolean;
}

export interface CalculationResult {
  totalKgCO2e: number;
  totalDisplay: number;
  perCapitaKgCO2e: number;
  perCapitaDisplay: number;
  effectiveGridFactorKgPerKwh: number;
  streams: Record<ActivityStreamKey, StreamBreakdownItem>;
  streamList: StreamBreakdownItem[];
  peakStream: StreamBreakdownItem;
  categories: Record<EmissionCategoryKey, CategoryBreakdownItem>;
  categoryList: CategoryBreakdownItem[];
  peakCategory: CategoryBreakdownItem;
  scopes: Record<ScopeKey, ScopeBreakdownItem>;
  scopeList: ScopeBreakdownItem[];
  offsets: OffsetSummary;
  parisTargetPerCapitaKg: number;
  parisTargetTotalKg: number;
  parisAlignmentRatio: number;
  parisScoreStatus: 'aligned' | 'moderate' | 'high';
  isParisAligned: boolean;
  nationalAveragePerCapitaKg: number;
  vsNationalAveragePercent: number;
  unitLabel: 'kg CO₂e' | 'lbs CO₂e';
}

export function getRegionPreset(regionId: string): RegionGridPreset {
  return REGION_GRID_PRESETS.find((r) => r.id === regionId) || REGION_GRID_PRESETS[0];
}

export function getEffectiveGridFactor(
  inputs: Pick<ActivityInputsMetric, 'regionId' | 'customGridFactorKgPerKwh' | 'solarOffsetPercent'>
): number {
  const preset = getRegionPreset(inputs.regionId);
  const baseFactor =
    typeof inputs.customGridFactorKgPerKwh === 'number' && inputs.customGridFactorKgPerKwh >= 0
      ? inputs.customGridFactorKgPerKwh
      : preset.factorKgPerKwh;
  const solarRatio = Math.min(100, Math.max(0, inputs.solarOffsetPercent || 0)) / 100;
  return Number((baseFactor * (1 - solarRatio)).toFixed(4));
}

export function calculateHouseholdFootprint(
  inputs: ActivityInputsMetric,
  unitSystem: UnitSystem = 'metric'
): CalculationResult {
  const members = Math.max(1, Math.round(inputs.householdMembers || 1));
  const preset = getRegionPreset(inputs.regionId);
  const gridFactor = getEffectiveGridFactor(inputs);

  // 8 Primary Streams
  const netGridKwh = Math.max(0, (inputs.electricityKwh || 0) - (inputs.solarNetMeteringKwh || 0));
  const streamElecKg = netGridKwh * gridFactor + (inputs.heatPumpInductionKwh || 0) * gridFactor;
  const streamLpgKg =
    (inputs.lpgKg || 0) * EMISSION_FACTORS.cookingHeating.lpgKgPerKg +
    (inputs.heatingOilKeroseneLitres || 0) * EMISSION_FACTORS.cookingHeating.keroseneKgPerLitre +
    (inputs.biomassFirewoodKg || 0) * EMISSION_FACTORS.cookingHeating.biomassKgPerKg;
  const streamPetrolKg =
    (inputs.petrolLitres || 0) * EMISSION_FACTORS.mobility.petrolKgPerLitre +
    (inputs.motorcycleKm || 0) * EMISSION_FACTORS.mobility.motorcycleKgPerKm +
    (inputs.evKm || 0) * EMISSION_FACTORS.mobility.evKwhPerKm * gridFactor +
    (inputs.publicTransitKm || 0) * EMISSION_FACTORS.mobility.publicTransitKgPerKm;
  const streamDieselKg = (inputs.dieselLitres || 0) * EMISSION_FACTORS.mobility.dieselKgPerLitre;
  const streamAirKg = (inputs.aviationKm || 0) * EMISSION_FACTORS.mobility.aviationKgPerKm;
  const streamPngKg = (inputs.naturalGasM3 || 0) * EMISSION_FACTORS.cookingHeating.pngKgPerM3;
  const streamWaterKg = (inputs.waterM3 || 0) * EMISSION_FACTORS.waterWaste.waterKgPerM3;

  const grossWasteKgCO2 = (inputs.solidWasteKg || 0) * EMISSION_FACTORS.waterWaste.solidWasteKgPerKg;
  const compostCreditKgCO2 =
    Math.min(inputs.solidWasteKg || 0, inputs.compostedWasteKg || 0) *
    EMISSION_FACTORS.waterWaste.compostingCreditKgPerKg;
  const streamWasteKg = Math.max(0, grossWasteKgCO2 + compostCreditKgCO2);

  const totalKgCO2e = Math.max(
    0,
    streamElecKg +
      streamLpgKg +
      streamPetrolKg +
      streamDieselKg +
      streamAirKg +
      streamPngKg +
      streamWaterKg +
      streamWasteKg
  );
  const perCapitaKgCO2e = totalKgCO2e / members;

  const mult = unitSystem === 'imperial' ? CONVERSIONS.KG_TO_LBS : 1;
  const parisTargetPerCapitaKg = EMISSION_FACTORS.benchmarks.parisMonthlyPerCapitaKg; // 167
  const parisTargetTotalKg = parisTargetPerCapitaKg * members;

  const rawStreamValues: Record<ActivityStreamKey, { kg: number; rawInput: number }> = {
    electricity: { kg: streamElecKg, rawInput: inputs.electricityKwh || 0 },
    cookingGas: { kg: streamLpgKg, rawInput: inputs.lpgKg || 0 },
    petrol: { kg: streamPetrolKg, rawInput: inputs.petrolLitres || 0 },
    diesel: { kg: streamDieselKg, rawInput: inputs.dieselLitres || 0 },
    airTravel: { kg: streamAirKg, rawInput: inputs.aviationKm || 0 },
    naturalGas: { kg: streamPngKg, rawInput: inputs.naturalGasM3 || 0 },
    water: { kg: streamWaterKg, rawInput: inputs.waterM3 || 0 },
    waste: { kg: streamWasteKg, rawInput: inputs.solidWasteKg || 0 },
  };

  const streams = {} as Record<ActivityStreamKey, StreamBreakdownItem>;
  const streamList: StreamBreakdownItem[] = STREAM_KEYS_ORDERED.map((k) => {
    const meta = STREAM_METADATA[k];
    const { kg, rawInput } = rawStreamValues[k];
    const sharePercent = totalKgCO2e > 0 ? (kg / totalKgCO2e) * 100 : 0;
    const item: StreamBreakdownItem = {
      key: k,
      label: meta.label,
      shortLabel: meta.shortLabel,
      emoji: meta.emoji,
      color: meta.color,
      rawInputMetric: rawInput,
      unitLabel: unitSystem === 'imperial' ? meta.unitImperial : meta.unitMetric,
      factorLabel:
        k === 'electricity'
          ? `${gridFactor} kg CO₂e/kWh`
          : `${meta.factorKgPerUnit} kg CO₂e/${meta.unitMetric.replace('/mo', '')}`,
      source: meta.source,
      kgCO2e: Number(kg.toFixed(2)),
      displayValue: Number((kg * mult).toFixed(1)),
      sharePercent: Number(sharePercent.toFixed(1)),
      fairShareBudgetKg: Number((parisTargetTotalKg * meta.budgetWeight).toFixed(1)),
    };
    streams[k] = item;
    return item;
  });

  const sortedStreams = [...streamList].sort((a, b) => b.kgCO2e - a.kgCO2e);
  const peakStream = sortedStreams[0] || streamList[0];

  // 4 Macro Categories (for components using 4-pillar summary)
  const electricityKg = streamElecKg;
  const cookingHeatingKg = streamLpgKg + streamPngKg;
  const mobilityKg = streamPetrolKg + streamDieselKg + streamAirKg;
  const waterWasteKg = streamWaterKg + streamWasteKg;

  const rawCategories: Array<{
    key: EmissionCategoryKey;
    label: string;
    kg: number;
    budgetWeight: number;
  }> = [
    { key: 'electricity', label: 'Electricity & Grid', kg: electricityKg, budgetWeight: 0.28 },
    { key: 'cookingHeating', label: 'Cooking & Heating', kg: cookingHeatingKg, budgetWeight: 0.24 },
    { key: 'mobility', label: 'Transport & Mobility', kg: mobilityKg, budgetWeight: 0.36 },
    { key: 'waterWaste', label: 'Water & Waste', kg: waterWasteKg, budgetWeight: 0.12 },
  ];

  const categories = {} as Record<EmissionCategoryKey, CategoryBreakdownItem>;
  const categoryList: CategoryBreakdownItem[] = rawCategories.map((c) => {
    const sharePercent = totalKgCO2e > 0 ? (c.kg / totalKgCO2e) * 100 : 0;
    const item: CategoryBreakdownItem = {
      key: c.key,
      label: c.label,
      kgCO2e: Number(c.kg.toFixed(2)),
      displayValue: Number((c.kg * mult).toFixed(1)),
      sharePercent: Number(sharePercent.toFixed(1)),
      fairShareBudgetKg: Number((parisTargetTotalKg * c.budgetWeight).toFixed(1)),
    };
    categories[c.key] = item;
    return item;
  });

  const sortedByKg = [...categoryList].sort((a, b) => b.kgCO2e - a.kgCO2e);
  const peakCategory = sortedByKg[0] || categoryList[0];

  // GHG Protocol Scope 1 / Scope 2 / Scope 3 breakdown (sums exactly to totalKgCO2e)
  // Scope 1: Direct combustion from household-controlled stationary & mobile sources
  const scope1Kg =
    (inputs.lpgKg || 0) * EMISSION_FACTORS.cookingHeating.lpgKgPerKg +
    (inputs.heatingOilKeroseneLitres || 0) * EMISSION_FACTORS.cookingHeating.keroseneKgPerLitre +
    (inputs.biomassFirewoodKg || 0) * EMISSION_FACTORS.cookingHeating.biomassKgPerKg +
    (inputs.naturalGasM3 || 0) * EMISSION_FACTORS.cookingHeating.pngKgPerM3 +
    (inputs.petrolLitres || 0) * EMISSION_FACTORS.mobility.petrolKgPerLitre +
    (inputs.dieselLitres || 0) * EMISSION_FACTORS.mobility.dieselKgPerLitre;

  // Scope 2: Indirect emissions from purchased grid electricity (including electric heat pump & EV charging)
  const scope2Kg =
    netGridKwh * gridFactor +
    (inputs.heatPumpInductionKwh || 0) * gridFactor +
    (inputs.evKm || 0) * EMISSION_FACTORS.mobility.evKwhPerKm * gridFactor;

  // Scope 3: Other indirect value-chain emissions (aviation, transit, motorcycle, municipal water, net waste)
  const scope3Kg =
    (inputs.motorcycleKm || 0) * EMISSION_FACTORS.mobility.motorcycleKgPerKm +
    (inputs.publicTransitKm || 0) * EMISSION_FACTORS.mobility.publicTransitKgPerKm +
    (inputs.aviationKm || 0) * EMISSION_FACTORS.mobility.aviationKgPerKm +
    streamWaterKg +
    streamWasteKg;

  const rawScopes: Array<{ key: ScopeKey; title: string; subtitle: string; kg: number }> = [
    {
      key: 'scope1',
      title: 'Scope 1 – Direct Emissions',
      subtitle: 'LPG, PNG, petrol, diesel & biomass',
      kg: scope1Kg,
    },
    {
      key: 'scope2',
      title: 'Scope 2 – Indirect Emissions',
      subtitle: 'Purchased electricity, heat pump & EV',
      kg: scope2Kg,
    },
    {
      key: 'scope3',
      title: 'Scope 3 – Other Indirect Emissions',
      subtitle: 'Flights, transit, water & net waste',
      kg: scope3Kg,
    },
  ];

  const scopes = {} as Record<ScopeKey, ScopeBreakdownItem>;
  const scopeList: ScopeBreakdownItem[] = rawScopes.map((s) => {
    const sharePercent = totalKgCO2e > 0 ? (s.kg / totalKgCO2e) * 100 : 0;
    const item: ScopeBreakdownItem = {
      key: s.key,
      title: s.title,
      subtitle: s.subtitle,
      kgCO2e: Number(s.kg.toFixed(2)),
      displayValue: Number((s.kg * mult).toFixed(1)),
      sharePercent: Number(sharePercent.toFixed(1)),
    };
    scopes[s.key] = item;
    return item;
  });

  // Transparent Offset / Avoided Emissions calculation
  const baseGridFactor =
    typeof inputs.customGridFactorKgPerKwh === 'number' && inputs.customGridFactorKgPerKwh >= 0
      ? inputs.customGridFactorKgPerKwh
      : preset.factorKgPerKwh;
  const solarRatio = Math.min(100, Math.max(0, inputs.solarOffsetPercent || 0)) / 100;
  const grossKwhForSolar =
    Math.max(0, inputs.electricityKwh || 0) +
    Math.max(0, inputs.heatPumpInductionKwh || 0) +
    Math.max(0, inputs.evKm || 0) * EMISSION_FACTORS.mobility.evKwhPerKm;
  const solarNetMeteringAvoidedKg = Math.min(
    grossKwhForSolar,
    Math.max(0, inputs.solarNetMeteringKwh || 0)
  ) * gridFactor;
  const solarPercentAvoidedKg =
    Math.max(0, grossKwhForSolar - Math.max(0, inputs.solarNetMeteringKwh || 0)) *
    baseGridFactor *
    solarRatio;
  const solarAvoidedKg = Math.max(0, solarNetMeteringAvoidedKg + solarPercentAvoidedKg);
  const compostAvoidedKg = Math.max(0, Math.min(grossWasteKgCO2, Math.abs(compostCreditKgCO2)));
  const totalAvoidedKg = solarAvoidedKg + compostAvoidedKg;

  const offsets: OffsetSummary = {
    solarAvoidedKg: Number(solarAvoidedKg.toFixed(2)),
    compostAvoidedKg: Number(compostAvoidedKg.toFixed(2)),
    totalAvoidedKg: Number(totalAvoidedKg.toFixed(2)),
    displayTotalAvoided: Number((totalAvoidedKg * mult).toFixed(1)),
  };

  const nationalAveragePerCapitaKg = preset.nationalMonthlyPerCapitaKg;
  const vsNationalAveragePercent =
    nationalAveragePerCapitaKg > 0
      ? ((perCapitaKgCO2e - nationalAveragePerCapitaKg) / nationalAveragePerCapitaKg) * 100
      : 0;

  const parisRatio = Number((perCapitaKgCO2e / parisTargetPerCapitaKg).toFixed(2));
  const parisScoreStatus: 'aligned' | 'moderate' | 'high' =
    perCapitaKgCO2e <= parisTargetPerCapitaKg
      ? 'aligned'
      : perCapitaKgCO2e <= parisTargetPerCapitaKg * 1.4
      ? 'moderate'
      : 'high';

  return {
    totalKgCO2e: Number(totalKgCO2e.toFixed(2)),
    totalDisplay: Number((totalKgCO2e * mult).toFixed(1)),
    perCapitaKgCO2e: Number(perCapitaKgCO2e.toFixed(2)),
    perCapitaDisplay: Number((perCapitaKgCO2e * mult).toFixed(1)),
    effectiveGridFactorKgPerKwh: gridFactor,
    streams,
    streamList,
    peakStream,
    categories,
    categoryList,
    peakCategory,
    scopes,
    scopeList,
    offsets,
    parisTargetPerCapitaKg,
    parisTargetTotalKg,
    parisAlignmentRatio: parisRatio,
    parisScoreStatus,
    isParisAligned: perCapitaKgCO2e <= parisTargetPerCapitaKg,
    nationalAveragePerCapitaKg,
    vsNationalAveragePercent: Number(vsNationalAveragePercent.toFixed(1)),
    unitLabel: unitSystem === 'imperial' ? 'lbs CO₂e' : 'kg CO₂e',
  };
}

/**
 * Validates and clamps household activity inputs, surfacing clear errors for invalid values
 * and non-blocking warnings for unusually high monthly consumption readings.
 */
export function validateActivityInputs(inputs: ActivityInputsMetric): InputValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const clampNonNegative = (val: unknown, label: string, max?: number): number => {
    const num = typeof val === 'number' ? val : Number(val);
    if (!Number.isFinite(num)) {
      errors.push(`${label} must be a valid number.`);
      return 0;
    }
    if (num < 0) {
      errors.push(`${label} cannot be negative.`);
      return 0;
    }
    if (typeof max === 'number' && num > max) {
      warnings.push(`${label} (${num}) is unusually high; please double-check the unit.`);
    }
    return num;
  };

  const sanitized: ActivityInputsMetric = {
    ...inputs,
    electricityKwh: clampNonNegative(inputs.electricityKwh, 'Electricity (kWh)', 5000),
    solarNetMeteringKwh: clampNonNegative(inputs.solarNetMeteringKwh, 'Solar net metering (kWh)', 5000),
    lpgKg: clampNonNegative(inputs.lpgKg, 'Cooking gas LPG (kg)', 200),
    naturalGasM3: clampNonNegative(inputs.naturalGasM3, 'Natural gas (m³)', 1000),
    heatingOilKeroseneLitres: clampNonNegative(
      inputs.heatingOilKeroseneLitres,
      'Heating oil / kerosene (L)',
      1000
    ),
    biomassFirewoodKg: clampNonNegative(inputs.biomassFirewoodKg, 'Biomass / firewood (kg)', 1000),
    heatPumpInductionKwh: clampNonNegative(
      inputs.heatPumpInductionKwh,
      'Heat pump / induction (kWh)',
      3000
    ),
    petrolLitres: clampNonNegative(inputs.petrolLitres, 'Petrol (L)', 1500),
    dieselLitres: clampNonNegative(inputs.dieselLitres, 'Diesel (L)', 1500),
    evKm: clampNonNegative(inputs.evKm, 'EV distance (km)', 10000),
    motorcycleKm: clampNonNegative(inputs.motorcycleKm, 'Motorcycle distance (km)', 10000),
    publicTransitKm: clampNonNegative(inputs.publicTransitKm, 'Public transit distance (km)', 15000),
    aviationKm: clampNonNegative(inputs.aviationKm, 'Air travel (p-km)', 100000),
    waterM3: clampNonNegative(inputs.waterM3, 'Water consumption (m³)', 500),
    solidWasteKg: clampNonNegative(inputs.solidWasteKg, 'Solid waste (kg)', 1000),
    compostedWasteKg: clampNonNegative(inputs.compostedWasteKg, 'Composted waste (kg)', 1000),
    solarOffsetPercent: Math.min(
      100,
      clampNonNegative(inputs.solarOffsetPercent, 'Solar offset (%)', 100)
    ),
    householdMembers: Math.max(
      1,
      Math.round(clampNonNegative(inputs.householdMembers, 'Household members', 20) || 1)
    ),
  };

  if (sanitized.compostedWasteKg > sanitized.solidWasteKg) {
    warnings.push('Composted waste exceeds total waste; composting credit is capped at total waste.');
  }

  if (
    sanitized.solarNetMeteringKwh >
    sanitized.electricityKwh + sanitized.heatPumpInductionKwh
  ) {
    warnings.push('Solar net metering exceeds grid electricity; net grid draw is floored at 0 kWh.');
  }

  return {
    sanitized,
    errors,
    warnings,
    isValid: errors.length === 0,
  };
}

export function toDisplayUnit(
  metricVal: number,
  field:
    | 'mass'
    | 'liquidFuel'
    | 'naturalGas'
    | 'waterVolume'
    | 'distance'
    | 'area'
    | 'kwh',
  unitSystem: UnitSystem
): number {
  if (unitSystem === 'metric' || field === 'kwh') {
    return Number(metricVal.toFixed(1));
  }
  switch (field) {
    case 'mass':
      return Number((metricVal * CONVERSIONS.KG_TO_LBS).toFixed(1));
    case 'liquidFuel':
      return Number((metricVal * CONVERSIONS.LITRE_TO_GAL).toFixed(1));
    case 'naturalGas':
      return Number((metricVal * CONVERSIONS.M3_TO_THERM).toFixed(1));
    case 'waterVolume':
      return Number((metricVal * CONVERSIONS.M3_WATER_TO_GAL).toFixed(0));
    case 'distance':
      return Number((metricVal * CONVERSIONS.KM_TO_MILES).toFixed(1));
    case 'area':
      return Number((metricVal * CONVERSIONS.M2_TO_SQFT).toFixed(0));
    default:
      return metricVal;
  }
}

export function fromDisplayUnit(
  displayVal: number,
  field:
    | 'mass'
    | 'liquidFuel'
    | 'naturalGas'
    | 'waterVolume'
    | 'distance'
    | 'area'
    | 'kwh',
  unitSystem: UnitSystem
): number {
  if (unitSystem === 'metric' || field === 'kwh') {
    return displayVal;
  }
  switch (field) {
    case 'mass':
      return displayVal / CONVERSIONS.KG_TO_LBS;
    case 'liquidFuel':
      return displayVal / CONVERSIONS.LITRE_TO_GAL;
    case 'naturalGas':
      return displayVal / CONVERSIONS.M3_TO_THERM;
    case 'waterVolume':
      return displayVal / CONVERSIONS.M3_WATER_TO_GAL;
    case 'distance':
      return displayVal / CONVERSIONS.KM_TO_MILES;
    case 'area':
      return displayVal / CONVERSIONS.M2_TO_SQFT;
    default:
      return displayVal;
  }
}

export function formatEmissionMass(kgValue: number, unitSystem: UnitSystem, locale = 'en-US'): string {
  const val = unitSystem === 'imperial' ? kgValue * CONVERSIONS.KG_TO_LBS : kgValue;
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0,
  }).format(val);
}

export function formatCurrency(usdAmount: number, currencyCode: CurrencyCode): string {
  const cfg = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const converted = usdAmount * cfg.rateFromUSD;
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.code,
      maximumFractionDigits: cfg.rateFromUSD > 50 ? 0 : 2,
    }).format(converted);
  } catch {
    return `${cfg.symbol}${converted.toFixed(cfg.rateFromUSD > 50 ? 0 : 2)}`;
  }
}
