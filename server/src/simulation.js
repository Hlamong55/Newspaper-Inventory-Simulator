
/**
 * NewsLab - Newspaper Seller Simulation
 * Random Number Generation: LCG
 * Method: Linear Congruential Generator
 */

// ------------------------------------------
// 1. Day Type Probabilities
// ------------------------------------------
const DAY_TYPES = [
  { name: "Good", prob: 0.35 },
  { name: "Fair", prob: 0.45 },
  { name: "Poor", prob: 0.20 },
];

const DEMANDS = [40, 50, 60, 70, 80, 90, 100];

// ------------------------------------------
// 2. Demand Probability Distribution
// ------------------------------------------
const DEMAND_PROBS = {
  Good: [0.03, 0.05, 0.15, 0.20, 0.35, 0.15, 0.07],
  Fair: [0.10, 0.18, 0.40, 0.20, 0.08, 0.04, 0.00],
  Poor: [0.44, 0.22, 0.16, 0.12, 0.06, 0.00, 0.00],
};

// ------------------------------------------
// 3. Default Simulation Parameters
// ------------------------------------------
const DEFAULTS = {
  orderSize: 70,
  days: 20,
  cost: 0.33,
  price: 0.50,
  scrap: 0.05,
  seed: null,
};

// ------------------------------------------
// 4. LCG Parameters
// ------------------------------------------
const LCG = {
  a: 1103515245,
  c: 12345,
  m: 2147483648,
};

const round2 = (value) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

// ------------------------------------------
// 5. Linear Congruential Generator
// Formula: X(n+1) = (a*X(n) + c) mod m
// ------------------------------------------
function makeLcg(seed) {
  let state = Number(seed) % LCG.m;

  return function nextRandom() {
    // Exact integer multiplication modulo 2^31
    state =
      (Math.imul(LCG.a, state) + LCG.c) &
      (LCG.m - 1);

    return state / LCG.m;
  };
}

// ------------------------------------------
// 6. Generate Random Digits (00-99)
// ------------------------------------------
function drawRandomDigit(rng) {
  return Math.floor(rng() * 100);
}

// ------------------------------------------
// 7. Select Outcome Using Probability
// 00 is interpreted as 100 in the
// textbook random-digit assignment.
// ------------------------------------------
function pickDigit(digit, probabilities) {
  const tableDigit = digit === 0 ? 100 : digit;

  let end = 0;

  for (let i = 0; i < probabilities.length; i++) {
    end += Math.round(probabilities[i] * 100);

    if (tableDigit <= end) {
      return i;
    }
  }

  throw new Error(
    "Probability table does not cover digits 01-100"
  );
}

// ------------------------------------------
// 8. Daily Profit Calculation
// ------------------------------------------
function dailyProfit({
  demand,
  orderSize,
  cost,
  price,
  scrap,
}) {
  const sold = Math.min(demand, orderSize);

  const unsold = Math.max(orderSize - demand, 0);

  const shortage = Math.max(demand - orderSize, 0);

  const revenue = sold * price;

  const buyCost = orderSize * cost;

  const lostProfit = shortage * (price - cost);

  const salvage = unsold * scrap;

  const profit =
    revenue - buyCost - lostProfit + salvage;

  return {
    sold,
    unsold,
    shortage,
    revenue,
    buyCost,
    lostProfit,
    salvage,
    profit,
  };
}

// ------------------------------------------
// 9. Resolve Simulation Seed
// ------------------------------------------
function resolveSeed(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return Date.now() % LCG.m;
  }

  return Number(value) % LCG.m;
}

// ------------------------------------------
// 10. Main Newspaper Simulation
// ------------------------------------------
function simulate(input = {}) {
  const p = { ...DEFAULTS, ...input };

  const seed = resolveSeed(p.seed);

  const rng = makeLcg(seed);

  const dayProbs = DAY_TYPES.map((d) => d.prob);

  const rows = [];

  const totals = {
    revenue: 0,
    cost: 0,
    lost: 0,
    salvage: 0,
    profit: 0,
  };

  const dayCount = {
    Good: 0,
    Fair: 0,
    Poor: 0,
  };

  for (let day = 1; day <= p.days; day++) {

    // Generate random digit for day type
    const dayDigit = drawRandomDigit(rng);

    const dayType = DAY_TYPES[
      pickDigit(dayDigit, dayProbs)
    ].name;

    // Generate random digit for demand
    const demandDigit = drawRandomDigit(rng);

    const demand = DEMANDS[
      pickDigit(
        demandDigit,
        DEMAND_PROBS[dayType]
      )
    ];

    // Calculate daily profit
    const d = dailyProfit({
      demand,
      orderSize: p.orderSize,
      cost: p.cost,
      price: p.price,
      scrap: p.scrap,
    });

    // Update totals
    totals.revenue += d.revenue;
    totals.cost += d.buyCost;
    totals.lost += d.lostProfit;
    totals.salvage += d.salvage;
    totals.profit += d.profit;

    dayCount[dayType]++;

    // Store daily results
    rows.push({
      day,

      // Backward compatibility with existing UI
      rn1: dayDigit / 100,
      dayType,
      rn2: demandDigit / 100,

      // LCG random digits for textbook tables
      dayDigit,
      demandDigit,

      demand,
      orderSize: p.orderSize,

      sold: d.sold,
      unsold: d.unsold,
      shortage: d.shortage,

      revenue: round2(d.revenue),
      buyCost: round2(d.buyCost),
      lostProfit: round2(d.lostProfit),
      salvage: round2(d.salvage),
      profit: round2(d.profit),
    });
  }

  return {
    params: {
      ...p,
      seed,
    },

    rows,

    summary: {
      totalRevenue: round2(totals.revenue),
      totalCost: round2(totals.cost),
      totalLostProfit: round2(totals.lost),
      totalSalvage: round2(totals.salvage),
      totalProfit: round2(totals.profit),

      avgProfitPerDay: round2(
        totals.profit / p.days
      ),

      dayCount,
    },
  };
}

// ------------------------------------------
// 11. Compare Different Order Quantities
// Same LCG sequence for each order quantity
// ------------------------------------------
function compare(input = {}, orderSizes = DEMANDS) {
  const seed = resolveSeed(input.seed);

  const results = orderSizes.map((orderSize) => {
    const { summary } = simulate({
      ...input,
      orderSize,
      seed,
    });

    return {
      orderSize,
      totalProfit: summary.totalProfit,
      avgProfitPerDay: summary.avgProfitPerDay,
    };
  });

  const best = results.reduce((a, b) =>
    b.totalProfit > a.totalProfit ? b : a
  );

  return {
    seed,
    days: input.days ?? DEFAULTS.days,
    results,
    best,
  };
}

// ------------------------------------------
// 12. Export Simulation Functions
// ------------------------------------------
module.exports = {
  simulate,
  compare,
  dailyProfit,

  makeLcg,
  drawRandomDigit,
  pickDigit,
  LCG,

  DAY_TYPES,
  DEMANDS,
  DEMAND_PROBS,
  DEFAULTS,
};
