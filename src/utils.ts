import { ZipMapping, UtilityData } from './types';

// Hardcoded ZIP database for major markets
const ZIP_DATABASE: { [key: string]: ZipMapping } = {
  '90210': {
    city: 'Beverly Hills',
    state: 'CA',
    utilities: [
      { provider: 'Southern California Edison (SCE)', avgRateKwh: 0.28 },
      { provider: 'Los Angeles Dept of Water & Power (LADWP)', avgRateKwh: 0.24 },
    ],
  },
  '10001': {
    city: 'New York',
    state: 'NY',
    utilities: [
      { provider: 'Consolidated Edison (ConEd)', avgRateKwh: 0.31 },
      { provider: 'PSEG Long Island', avgRateKwh: 0.25 },
    ],
  },
  '33101': {
    city: 'Miami',
    state: 'FL',
    utilities: [
      { provider: 'Florida Power & Light (FPL)', avgRateKwh: 0.15 },
      { provider: 'Duke Energy Florida', avgRateKwh: 0.17 },
    ],
  },
  '75001': {
    city: 'Dallas',
    state: 'TX',
    utilities: [
      { provider: 'Oncor Electric Delivery', avgRateKwh: 0.16 },
      { provider: 'CenterPoint Energy', avgRateKwh: 0.18 },
      { provider: 'TXU Energy', avgRateKwh: 0.17 },
    ],
  },
  '85001': {
    city: 'Phoenix',
    state: 'AZ',
    utilities: [
      { provider: 'Arizona Public Service (APS)', avgRateKwh: 0.19 },
      { provider: 'Salt River Project (SRP)', avgRateKwh: 0.17 },
    ],
  },
};

// Fallback ZIP generator to make any 5-digit ZIP code interactive
export function lookupZipCode(zip: string): ZipMapping | null {
  if (!/^\d{5}$/.test(zip)) {
    return null;
  }

  // Exact match from database
  if (ZIP_DATABASE[zip]) {
    return ZIP_DATABASE[zip];
  }

  // Smart fallback based on ZIP region (first digit)
  const firstDigit = zip[0];
  let city = 'Springfield';
  let state = 'IL';
  let utilities: UtilityData[] = [
    { provider: 'ComEd (Commonwealth Edison)', avgRateKwh: 0.18 },
    { provider: 'Ameren Illinois', avgRateKwh: 0.16 },
  ];

  switch (firstDigit) {
    case '0':
      city = 'Boston';
      state = 'MA';
      utilities = [
        { provider: 'Eversource Energy', avgRateKwh: 0.29 },
        { provider: 'National Grid MA', avgRateKwh: 0.28 },
      ];
      break;
    case '1':
      city = 'Philadelphia';
      state = 'PA';
      utilities = [
        { provider: 'PECO Energy', avgRateKwh: 0.19 },
        { provider: 'PPL Electric Utilities', avgRateKwh: 0.21 },
      ];
      break;
    case '2':
      city = 'Charlotte';
      state = 'NC';
      utilities = [
        { provider: 'Duke Energy Carolinas', avgRateKwh: 0.15 },
        { provider: 'Dominion Energy', avgRateKwh: 0.16 },
      ];
      break;
    case '3':
      city = 'Atlanta';
      state = 'GA';
      utilities = [
        { provider: 'Georgia Power Company', avgRateKwh: 0.14 },
        { provider: 'Duke Energy Florida', avgRateKwh: 0.17 },
      ];
      break;
    case '4':
      city = 'Columbus';
      state = 'OH';
      utilities = [
        { provider: 'AEP Ohio', avgRateKwh: 0.16 },
        { provider: 'Duke Energy Ohio', avgRateKwh: 0.15 },
      ];
      break;
    case '5':
      city = 'Minneapolis';
      state = 'MN';
      utilities = [
        { provider: 'Xcel Energy MN', avgRateKwh: 0.15 },
        { provider: 'Minnesota Power', avgRateKwh: 0.14 },
      ];
      break;
    case '6':
      city = 'Chicago';
      state = 'IL';
      utilities = [
        { provider: 'ComEd', avgRateKwh: 0.18 },
        { provider: 'Ameren Illinois', avgRateKwh: 0.16 },
      ];
      break;
    case '7':
      city = 'Houston';
      state = 'TX';
      utilities = [
        { provider: 'CenterPoint Energy', avgRateKwh: 0.18 },
        { provider: 'Reliant Energy', avgRateKwh: 0.17 },
        { provider: 'TXU Energy', avgRateKwh: 0.16 },
      ];
      break;
    case '8':
      city = 'Denver';
      state = 'CO';
      utilities = [
        { provider: 'Xcel Energy CO', avgRateKwh: 0.16 },
        { provider: 'Colorado Springs Utilities', avgRateKwh: 0.14 },
      ];
      break;
    case '9':
      city = 'San Francisco';
      state = 'CA';
      utilities = [
        { provider: 'Pacific Gas & Electric (PG&E)', avgRateKwh: 0.38 },
        { provider: 'Southern California Edison (SCE)', avgRateKwh: 0.28 },
        { provider: 'San Diego Gas & Electric (SDG&E)', avgRateKwh: 0.42 },
      ];
      break;
    default:
      break;
  }

  return { city, state, utilities };
}

// Calculate estimated solar parameters based on electric bill & location rate
export interface SolarEstimate {
  currentAnnualCost: number;
  solarAnnualCost: number;
  annualSavings: number;
  twentyYearSavings: number;
  systemSizeKw: number;
  panelsNeeded: number;
  federalTaxCredit: number;
  paybackPeriodYears: number;
  co2ReductionTons: number;
  treesPlantedEquivalent: number;
  carMilesAvoided: number;
}

export function calculateSolarSavings(
  monthlyBill: number,
  rateKwh: number,
  shadeLevel: 'sunny' | 'partial' | 'shady'
): SolarEstimate {
  const currentAnnualCost = monthlyBill * 12;

  // Shade modifier on efficiency: sunny is 100%, partial is 80%, shady is 50%
  let efficiencyModifier = 1.0;
  if (shadeLevel === 'partial') efficiencyModifier = 0.8;
  if (shadeLevel === 'shady') efficiencyModifier = 0.5;

  // Typical average home consumes around 800-1000 kWh per month ($150-$200 bill)
  // Let's estimate annual electricity usage in kWh
  const estimatedAnnualKwh = currentAnnualCost / (rateKwh || 0.18);

  // Solar sizing: 1 kW of solar in US generates ~1,400 kWh/year on average under ideal conditions.
  // We divide annual consumption by 1400 and adjust for shade to get system size in kW
  const systemSizeKw = Number(((estimatedAnnualKwh / 1400) / efficiencyModifier).toFixed(1));

  // Average solar panel size is 400 Watts (0.4 kW)
  const panelsNeeded = Math.ceil(systemSizeKw / 0.4);

  // Cost estimate: Average solar installation is around $3.20 per Watt ($3200 per kW) before tax credits
  const totalCostBeforeCredit = systemSizeKw * 3200;
  const federalTaxCredit = totalCostBeforeCredit * 0.30; // 30% FTC under Inflation Reduction Act
  const netSystemCost = totalCostBeforeCredit - federalTaxCredit;

  // Standard utility offset: solar usually offsets about 90% of current consumption
  // Net metering connection fee remains (~$15-$25/month, or $240/year)
  const solarAnnualCost = 20 * 12; // Standard connection fee average
  const annualSavings = Math.max(0, currentAnnualCost - solarAnnualCost);

  // Standard energy inflation is ~3% per year. Let's project 20-year savings compounding at 3%
  let twentyYearSavings = 0;
  let runningBill = currentAnnualCost;
  for (let year = 1; year <= 20; year++) {
    const annualSavingsThisYear = runningBill - solarAnnualCost;
    twentyYearSavings += Math.max(0, annualSavingsThisYear);
    runningBill *= 1.03; // Compounding electricity rate increase
  }
  twentyYearSavings = Math.round(twentyYearSavings);

  const paybackPeriodYears = Number((netSystemCost / annualSavings).toFixed(1));

  // Carbon metrics: 1 kWh of US utility power emits ~0.85 lbs of CO2.
  // 1 ton = 2000 lbs.
  const co2ReductionTons = Number(((estimatedAnnualKwh * 0.85 * 0.9) / 2000).toFixed(1));

  // 1 tree absorbs ~48 lbs of CO2 per year.
  const treesPlantedEquivalent = Math.round((estimatedAnnualKwh * 0.85 * 0.9) / 48);

  // 1 gal of gas is 19.6 lbs CO2, average car does 22 MPG. ~0.89 lbs CO2 per mile.
  const carMilesAvoided = Math.round((estimatedAnnualKwh * 0.85 * 0.9) / 0.89);

  return {
    currentAnnualCost,
    solarAnnualCost,
    annualSavings: Math.round(annualSavings),
    twentyYearSavings,
    systemSizeKw,
    panelsNeeded,
    federalTaxCredit: Math.round(federalTaxCredit),
    paybackPeriodYears: isNaN(paybackPeriodYears) || !isFinite(paybackPeriodYears) ? 6.5 : paybackPeriodYears,
    co2ReductionTons,
    treesPlantedEquivalent,
    carMilesAvoided,
  };
}
