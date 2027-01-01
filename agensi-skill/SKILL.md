---
name: household-carbon-calculator
description: Calculate, validate, and analyze household carbon footprints using GHG Protocol Scope 1, 2, and 3 accounting across 8 activity streams, 9 regional electricity grids, solar/compost offsets, and prioritized reduction recommendations. Use when a user wants to estimate monthly CO2e emissions, compare against the Paris 1.5°C target (167 kg CO2e/person/month), convert metric/imperial energy inputs, or generate actionable carbon-reduction plans.
---

# Household Carbon Footprint Calculator (EcoTrack Skill)

Deterministic, science-backed household greenhouse gas (GHG) accounting skill based on **IPCC 2006**, **IEA**, **CEA India**, **EPA eGRID**, **EEA**, **DEFRA**, and **ICAO** emission factors.

> **Important**: Never fabricate emission factors. Use the exact deterministic factors and clamping rules below so `Scope 1 + Scope 2 + Scope 3 = Total Emissions`.

---

## Workflow

When the user provides monthly household utility bills, fuel use, travel distances, or waste figures:

1. **Normalize & Convert Units** — Convert any imperial inputs to metric base units using the table in [Unit Conversions](#unit-conversions).
2. **Validate Inputs** — Reject negative/non-finite numbers (clamp to `0` and warn). Flag unusually high monthly outliers (e.g., electricity > `5,000 kWh`, petrol > `1,500 L`, members > `20`). Ensure `householdMembers >= 1`.
3. **Select Regional Grid Factor** — Match the user's country/region to a preset below (default: `global` `0.44 kg CO₂e/kWh` if unspecified, or user-provided custom factor). Apply solar offset percentage:
   ```text
   effectiveGridFactor = baseGridFactor × (1 - clamp(solarOffsetPercent, 0, 100) / 100)
   ```
4. **Compute 8 Activity Streams & Scope 1 / 2 / 3 Totals** — Use the exact formulas in [Emission Factors & Scope Mapping](#emission-factors--scope-mapping).
   *(Optional: If Node.js is available, run `npx tsx scripts/calculate.ts '<json>'` for exact JSON output.)*
5. **Compute Offsets & Benchmarks** — Calculate avoided CO₂e from solar net metering, solar offset %, and home composting. Compare per-capita monthly emissions against the **Paris 1.5°C target (`167 kg CO₂e/person/month`, i.e., `2.0 t/yr`)** and the regional national average.
6. **Recommend Prioritized Reductions** — Identify the highest-emitting stream (`peakStream`) and present the top 3 matching actions from [Reduction Initiatives](#reduction-initiatives), showing estimated monthly `kg CO₂e` savings and implementation steps.

---

## Regional Electricity Grid Presets

| ID | Region | Authority | Factor (`kg CO₂e/kWh`) | National Avg (`kg/person/mo`) |
| --- | --- | --- | ---: | ---: |
| `IN` | India | CEA India / IEA | `0.82` | `175` |
| `global` | Global Average | IEA Global Grid Average | `0.44` | `390` |
| `US` | United States | EPA eGRID Average | `0.37` | `1180` |
| `EU` | European Union | EEA Average | `0.23` | `540` |
| `GB` | United Kingdom | DEFRA UK Grid | `0.19` | `450` |
| `FR` | France | RTE (Nuclear/Hydro) | `0.05` | `360` |
| `BR_NO` | Brazil / Norway | High-Renewable / Hydro | `0.08` | `220` |
| `AU` | Australia | NGA National Grid | `0.65` | `1210` |
| `AF` | East & West Africa | UNFCCC Regional Pools | `0.48` | `110` |

---

## Emission Factors & Scope Mapping

### Scope 1 — Direct Emissions
Household-controlled fuel combustion:
- **LPG (Cooking Gas)**: `lpgKg × 2.98` kg CO₂e *(1 standard 14.2 kg cylinder ≈ 42.3 kg CO₂e)*
- **Piped Natural Gas (PNG)**: `naturalGasM3 × 2.02` kg CO₂e
- **Heating Oil / Kerosene**: `heatingOilKeroseneLitres × 2.54` kg CO₂e
- **Biomass / Firewood**: `biomassFirewoodKg × 1.75` kg CO₂e
- **Petrol**: `petrolLitres × 2.31` kg CO₂e
- **Diesel**: `dieselLitres × 2.68` kg CO₂e

### Scope 2 — Indirect Energy Emissions
Purchased electricity (using `effectiveGridFactor`):
- **Net Grid Electricity**: `max(0, electricityKwh - solarNetMeteringKwh) × effectiveGridFactor`
- **Heat Pump / Induction**: `heatPumpInductionKwh × effectiveGridFactor`
- **EV Charging**: `evKm × 0.18 × effectiveGridFactor`

### Scope 3 — Other Indirect Emissions
Value-chain transport, municipal water, and waste:
- **Motorcycle**: `motorcycleKm × 0.075` kg CO₂e
- **Public Transit**: `publicTransitKm × 0.035` kg CO₂e
- **Air Travel**: `aviationKm × 0.115` kg CO₂e *(passenger-km)*
- **Water Consumption**: `waterM3 × 0.344` kg CO₂e
- **Net Solid Waste**: `max(0, solidWasteKg × 0.52 - min(solidWasteKg, compostedWasteKg) × 0.40)` kg CO₂e

### Offsets & Avoided Emissions
- **Solar Avoided CO₂e**:
  ```text
  grossKwh = electricityKwh + heatPumpInductionKwh + (evKm × 0.18)
  solarAvoidedKg = min(grossKwh, solarNetMeteringKwh) × effectiveGridFactor
                 + max(0, grossKwh - solarNetMeteringKwh) × baseGridFactor × solarRatio
  ```
- **Compost Avoided CO₂e**: `min(solidWasteKg, compostedWasteKg) × 0.40` (capped at `solidWasteKg × 0.52`)

### Benchmarks
- **Paris 1.5°C Alignment**:
  - `<= 167 kg CO₂e/person/mo` → **Aligned**
  - `167 – 233.8 kg CO₂e/person/mo` → **Moderate** (≤ 1.4× target)
  - `> 233.8 kg CO₂e/person/mo` → **High**
- **Tree Equivalent (Annual)**: `(monthlyKgSaved × 12) / 22` mature trees/year

---

## Unit Conversions

| Quantity | Conversion to Metric Base |
| --- | --- |
| Mass (`lbs` → `kg`) | `lbs / 2.20462262185` |
| Liquid Fuel (`US gal` → `L`) | `gal / 0.26417205236` |
| Natural Gas (`therms` → `m³`) | `therms / 0.38119` |
| Water (`US gal` → `m³`) | `gal / 264.17205236` |
| Distance (`miles` → `km`) | `miles / 0.62137119224` |
| Display Mass (`kg CO₂e` → `lbs CO₂e`) | `kg × 2.20462262185` |

---

## Reduction Initiatives

| Stream | Action | Cost / Effort | Est. Savings (`kg CO₂e/mo`) |
| --- | --- | --- | ---: |
| Electricity | Set AC to 24°C + pair with ceiling fan | Zero Cost / Instant | `42.5` |
| Electricity | Switch bulbs to LED + use natural daylight | Low Cost / Instant | `26.4` |
| Electricity | Eliminate phantom standby loads at plug | Zero Cost / Habit | `19.8` |
| Cooking Gas | Pressure cooker + always cook with lids on | Zero Cost / Habit | `16.5` |
| Cooking Gas | Clean burners for crisp blue flame | Zero Cost / Instant | `11.2` |
| Natural Gas | Set gas geyser to 45°C + cold laundry wash | Zero Cost / Habit | `28.4` |
| Petrol | Replace 2 car trips/week with transit/bike | Zero Cost / Habit | `64.0` |
| Petrol | Maintain 32–35 PSI tire pressure + eco-driving | Zero Cost / Instant | `24.5` |
| Diesel | Shift backup generator to battery/solar inverter | Low Cost / Instant | `32.0` |
| Air Travel | Replace 1 short flight/yr with rail; fly direct | Low Cost / Habit | `52.0` |
| Water | Low-flow tap aerators + 5-min shower timer | Low Cost / Instant | `14.2` |
| Waste | Home composting of wet kitchen scraps | Low Cost / Habit | `22.8` |

---

## Output Format

Return a concise, structured summary containing:
1. **Total Monthly Emissions** (`kg CO₂e` and `lbs CO₂e` if requested) and **Per-Capita Emissions**
2. **Scope 1 / Scope 2 / Scope 3 Breakdown** (absolute value + `%` share)
3. **Top Emission Sources** (ranked descending)
4. **Offsets & Avoided Emissions** (solar + composting)
5. **Paris 1.5°C & Regional Comparison** (`aligned` / `moderate` / `high`)
6. **Top 3 Actionable Reductions** tailored to the user's highest-emitting stream
7. **Validation Warnings** (if any input was clamped, capped, or unusually high)
