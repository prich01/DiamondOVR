import React, { useState, useMemo } from 'react';
import {
  Trophy,
  UserCheck,
  Calculator,
  TrendingUp,
  CheckCircle2,
  Clock,
  ChevronRight,
  Dumbbell,
  Zap,
  Timer,
  Target,
  Plus,
  Filter,
  ArrowUpDown,
  Award,
  AlertCircle,
  Scale,
  Printer,
  RotateCcw,
  ShieldCheck,
  UserPlus,
  Sparkles,
  BarChart3,
} from 'lucide-react';

/**
 * ============================================================================
 * 1. EXACT COACH BENCHMARK RUBRIC & METRIC DEFINITIONS (18 METRICS)
 * ============================================================================
 * Tiers mapped to 0-100 OVR Scale:
 * - Below Average: 50 - 64
 * - Average:       65 - 74
 * - Above Average: 75 - 84
 * - Elite:         85 - 99 (capped at 99)
 */

const METRIC_DEFINITIONS = [
  // --- CATEGORY 1: STRENGTH (Bodyweight Multiples) ---
  {
    id: 'frontSquat',
    label: 'Front Squat (1RM)',
    category: 'strength',
    unit: 'lbs',
    isBwRatio: true,
    isPullUpPct: false,
    lowerIsBetter: false,
    step: 5,
    placeholder: '235',
    // Cutoffs in BW ratio: [belowFloor, avgStart, aboveAvgStart, eliteStart, eliteCeiling]
    cutoffs: [0.75, 1.0, 1.25, 1.5, 1.85],
    tierLabels: ['< 1.00x BW', '1.00–1.24x BW', '1.25–1.49x BW', '1.50x+ BW'],
  },
  {
    id: 'hangPowerClean',
    label: 'Hang Power Clean (1RM)',
    category: 'strength',
    unit: 'lbs',
    isBwRatio: true,
    isPullUpPct: false,
    lowerIsBetter: false,
    step: 5,
    placeholder: '175',
    cutoffs: [0.5, 0.7, 0.9, 1.1, 1.35],
    tierLabels: ['< 0.70x BW', '0.70–0.89x BW', '0.90–1.09x BW', '1.10x+ BW'],
  },
  {
    id: 'lowInclineBench',
    label: 'Low Incline Bench (1RM)',
    category: 'strength',
    unit: 'lbs',
    isBwRatio: true,
    isPullUpPct: false,
    lowerIsBetter: false,
    step: 5,
    placeholder: '165',
    cutoffs: [0.45, 0.65, 0.85, 1.05, 1.3],
    tierLabels: ['< 0.65x BW', '0.65–0.84x BW', '0.85–1.04x BW', '1.05x+ BW'],
  },
  {
    id: 'benchPress',
    label: 'Bench Press (1RM)',
    category: 'strength',
    unit: 'lbs',
    isBwRatio: true,
    isPullUpPct: false,
    lowerIsBetter: false,
    step: 5,
    placeholder: '195',
    cutoffs: [0.55, 0.8, 1.0, 1.25, 1.55],
    tierLabels: ['< 0.80x BW', '0.80–0.99x BW', '1.00–1.24x BW', '1.25x+ BW'],
  },
  {
    id: 'deadlift',
    label: 'Deadlift (1RM)',
    category: 'strength',
    unit: 'lbs',
    isBwRatio: true,
    isPullUpPct: false,
    lowerIsBetter: false,
    step: 5,
    placeholder: '295',
    cutoffs: [0.95, 1.25, 1.5, 1.75, 2.15],
    tierLabels: ['< 1.25x BW', '1.25–1.49x BW', '1.50–1.74x BW', '1.75x+ BW'],
  },
  {
    id: 'pushPress',
    label: 'Push Press (1RM)',
    category: 'strength',
    unit: 'lbs',
    isBwRatio: true,
    isPullUpPct: false,
    lowerIsBetter: false,
    step: 5,
    placeholder: '155',
    cutoffs: [0.4, 0.6, 0.8, 1.0, 1.25],
    tierLabels: ['< 0.60x BW', '0.60–0.79x BW', '0.80–0.99x BW', '1.00x+ BW'],
  },
  {
    id: 'hangPowerSnatch',
    label: 'Hang Power Snatch (1RM)',
    category: 'strength',
    unit: 'lbs',
    isBwRatio: true,
    isPullUpPct: false,
    lowerIsBetter: false,
    step: 5,
    placeholder: '110',
    cutoffs: [0.25, 0.4, 0.55, 0.7, 0.9],
    tierLabels: ['< 0.40x BW', '0.40–0.54x BW', '0.55–0.69x BW', '0.70x+ BW'],
  },
  {
    id: 'weightedPullUp',
    label: 'Weighted Pull-Up (+Added)',
    category: 'strength',
    unit: 'lbs',
    isBwRatio: true,
    isPullUpPct: true,
    lowerIsBetter: false,
    step: 2.5,
    placeholder: '30',
    // Cutoffs in added weight ratio: +5% = 0.05, +15% = 0.15, +25% = 0.25
    cutoffs: [-0.05, 0.05, 0.15, 0.25, 0.4],
    tierLabels: ['< +5% BW', '+5–14% BW', '+15–24% BW', '+25% BW+'],
  },

  // --- CATEGORY 2: JUMPING & REACTIVE STRENGTH ---
  {
    id: 'verticalJump',
    label: 'Vertical Jump',
    category: 'jumping',
    unit: 'in',
    isBwRatio: false,
    lowerIsBetter: false,
    step: 0.5,
    placeholder: '26.5',
    cutoffs: [15, 20, 24, 28, 34],
    tierLabels: ['< 20"', '20–23"', '24–27"', '28"+'],
  },
  {
    id: 'rsi',
    label: 'Reactive Strength Index (RSI)',
    category: 'jumping',
    unit: 'm/s',
    isBwRatio: false,
    lowerIsBetter: false,
    step: 0.05,
    placeholder: '2.15',
    cutoffs: [1.0, 1.5, 2.0, 2.5, 3.1],
    tierLabels: ['< 1.50', '1.50–1.99', '2.00–2.49', '2.50+'],
  },
  {
    id: 'broadJump',
    label: 'Broad Jump (Total Inches)',
    category: 'jumping',
    unit: 'in',
    isBwRatio: false,
    isBroadJump: true,
    lowerIsBetter: false,
    step: 1,
    placeholder: '95',
    // 7'0" = 84", 7'8" = 92", 8'4" = 100"
    cutoffs: [74, 84, 92, 100, 112],
    tierLabels: ['< 7\'0"', '7\'0"–7\'7"', '7\'8"–8\'3"', '8\'4"+'],
  },

  // --- CATEGORY 3: SPEED & AGILITY (Lower is Better) ---
  {
    id: 'sprint30',
    label: '30-Yard Sprint',
    category: 'speed',
    unit: 'sec',
    isBwRatio: false,
    lowerIsBetter: true,
    step: 0.01,
    placeholder: '4.02',
    // Lower is better: [slowFloor, avgThreshold (4.30), aboveAvgThreshold (4.10), eliteThreshold (3.90), eliteCap]
    cutoffs: [4.55, 4.3, 4.1, 3.9, 3.65],
    tierLabels: ['4.30+ sec', '4.10–4.29s', '3.90–4.09s', '< 3.90 sec'],
  },
  {
    id: 'shuttle5105',
    label: '5-10-5 Pro Agility Shuttle',
    category: 'speed',
    unit: 'sec',
    isBwRatio: false,
    lowerIsBetter: true,
    step: 0.01,
    placeholder: '4.42',
    cutoffs: [5.1, 4.8, 4.55, 4.3, 4.0],
    tierLabels: ['4.80+ sec', '4.55–4.79s', '4.30–4.54s', '< 4.30 sec'],
  },
  {
    id: 'sprint60Standstill',
    label: '60-Yard Sprint (Standstill)',
    category: 'speed',
    unit: 'sec',
    isBwRatio: false,
    lowerIsBetter: true,
    step: 0.01,
    placeholder: '6.88',
    // Below Avg 7.30+, Avg 7.01-7.29, Above Avg 6.71-7.00, Elite <= 6.70
    cutoffs: [7.65, 7.3, 7.01, 6.7, 6.35],
    tierLabels: ['7.30+ sec', '7.01–7.29s', '6.71–7.00s', '≤ 6.70 sec'],
  },
  {
    id: 'sprint60Moving',
    label: '60-Yard Sprint (Moving Start)',
    category: 'speed',
    unit: 'sec',
    isBwRatio: false,
    lowerIsBetter: true,
    step: 0.01,
    placeholder: '6.62',
    // Below Avg 6.90+, Avg 6.71-6.89, Above Avg 6.51-6.70, Elite <= 6.50
    cutoffs: [7.2, 6.9, 6.71, 6.5, 6.15],
    tierLabels: ['6.90+ sec', '6.71–6.89s', '6.51–6.70s', '≤ 6.50 sec'],
  },

  // --- CATEGORY 4: BASEBALL-SPECIFIC PERFORMANCE ---
  {
    id: 'exitVelo',
    label: 'Exit Velocity (Max)',
    category: 'baseball',
    unit: 'mph',
    isBwRatio: false,
    lowerIsBetter: false,
    step: 0.5,
    placeholder: '89',
    cutoffs: [65, 75, 85, 95, 105],
    tierLabels: ['< 75 MPH', '75–84 MPH', '85–94 MPH', '95+ MPH'],
  },
  {
    id: 'pitchingVelo',
    label: 'Pitching Fastball Velo',
    category: 'baseball',
    unit: 'mph',
    isBwRatio: false,
    lowerIsBetter: false,
    step: 0.5,
    placeholder: '84',
    cutoffs: [67, 75, 82, 89, 96],
    tierLabels: ['< 75 MPH', '75–81 MPH', '82–88 MPH', '89+ MPH'],
  },
  {
    id: 'positionalVelo',
    label: 'Positional Throwing Velo',
    category: 'baseball',
    unit: 'mph',
    isBwRatio: false,
    isPositional: true,
    lowerIsBetter: false,
    step: 0.5,
    placeholder: '83',
    // Default Infield cutoffs; dynamically overridden by position group
    cutoffs: [67, 75, 80, 88, 95],
    tierLabels: ['< 75 MPH', '75–79 MPH', '80–87 MPH', '88+ MPH'],
  },
];

const POSITIONAL_VELO_RUBRIC = {
  Infield: {
    cutoffs: [67, 75, 80, 88, 95],
    tierLabels: ['< 75 MPH', '75–79 MPH', '80–87 MPH', '88+ MPH'],
  },
  Outfield: {
    cutoffs: [70, 78, 83, 90, 97],
    tierLabels: ['< 78 MPH', '78–82 MPH', '83–89 MPH', '90+ MPH'],
  },
  Catcher: {
    cutoffs: [62, 70, 75, 82, 89],
    tierLabels: ['< 70 MPH', '70–74 MPH', '75–81 MPH', '82+ MPH'],
  },
  Pitcher: {
    cutoffs: [67, 75, 80, 88, 95],
    tierLabels: ['< 75 MPH', '75–79 MPH', '80–87 MPH', '88+ MPH'],
  },
};

const CATEGORIES = [
  {
    id: 'strength',
    label: 'Strength & Power',
    shortLabel: 'STR',
    icon: Dumbbell,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
  },
  {
    id: 'jumping',
    label: 'Jumping & RSI',
    shortLabel: 'JMP',
    icon: Zap,
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
  },
  {
    id: 'speed',
    label: 'Speed & Agility',
    shortLabel: 'SPD',
    icon: Timer,
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/30',
  },
  {
    id: 'baseball',
    label: 'Baseball Tools',
    shortLabel: 'BSB',
    icon: Target,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
  },
];

/**
 * ============================================================================
 * 2. HELPER FORMATTING & EXACT 0-100 OVR GRADING ENGINE
 * ============================================================================
 */

function formatInchesToFeet(inches) {
  if (!inches || isNaN(inches)) return '';
  const total = Math.round(Number(inches));
  const ft = Math.floor(total / 12);
  const rem = total % 12;
  return `${ft}'${rem}"`;
}

function getPositionGroup(pos) {
  if (['C'].includes(pos)) return 'Catcher';
  if (['LF', 'CF', 'RF', 'OF'].includes(pos)) return 'Outfield';
  if (['RHP', 'LHP', 'P', 'PO'].includes(pos)) return 'Pitcher';
  return 'Infield'; // SS, 2B, 3B, 1B, IF
}

function getTierStyling(ovr) {
  if (ovr === null || ovr === undefined || isNaN(ovr)) {
    return {
      tier: 'Unrated',
      badgeBg: 'bg-slate-800 text-slate-400 border-slate-700',
      ovrGradient:
        'from-slate-700 to-slate-800 text-slate-300 border-slate-600',
      barColor: 'bg-slate-600',
      textColor: 'text-slate-400',
    };
  }
  if (ovr >= 85) {
    return {
      tier: 'Elite',
      badgeBg: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/40',
      ovrGradient:
        'from-cyan-400 via-sky-500 to-indigo-600 text-white border-cyan-300 shadow-lg shadow-cyan-500/25',
      barColor: 'bg-gradient-to-r from-cyan-400 to-sky-400',
      textColor: 'text-cyan-300',
    };
  }
  if (ovr >= 75) {
    return {
      tier: 'Above Average',
      badgeBg: 'bg-purple-500/15 text-purple-300 border-purple-400/40',
      ovrGradient:
        'from-purple-500 via-indigo-600 to-violet-700 text-white border-purple-300/70 shadow-lg shadow-purple-500/20',
      barColor: 'bg-gradient-to-r from-purple-400 to-indigo-400',
      textColor: 'text-purple-300',
    };
  }
  if (ovr >= 65) {
    return {
      tier: 'Average',
      badgeBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40',
      ovrGradient:
        'from-emerald-500 to-teal-700 text-white border-emerald-300/60 shadow-md shadow-emerald-500/15',
      barColor: 'bg-gradient-to-r from-emerald-400 to-teal-400',
      textColor: 'text-emerald-300',
    };
  }
  return {
    tier: 'Below Average',
    badgeBg: 'bg-amber-500/15 text-amber-300 border-amber-400/40',
    ovrGradient: 'from-amber-600 to-orange-800 text-white border-amber-400/50',
    barColor: 'bg-gradient-to-r from-amber-500 to-orange-500',
    textColor: 'text-amber-300',
  };
}

/**
 * Evaluates a single metric and computes:
 * - OVR score (50 to 99)
 * - Tier label ("Below Average", "Average", "Above Average", "Elite")
 * - BW ratio (if strength lift)
 * - Exact Next-Tier Target & Real-World Delta ("Add +14 lbs to reach Above Average")
 */
function evaluateSingleMetric(metricDef, rawVal, bodyWeight, positionGroup) {
  if (
    rawVal === '' ||
    rawVal === null ||
    rawVal === undefined ||
    isNaN(Number(rawVal))
  ) {
    return null;
  }
  const numVal = Number(rawVal);
  if (metricDef.isBwRatio && (!bodyWeight || Number(bodyWeight) <= 0)) {
    return null;
  }

  const bw = Number(bodyWeight);
  const effectiveVal = metricDef.isBwRatio ? numVal / bw : numVal;

  const rubric = metricDef.isPositional
    ? POSITIONAL_VELO_RUBRIC[positionGroup] || POSITIONAL_VELO_RUBRIC.Infield
    : { cutoffs: metricDef.cutoffs, tierLabels: metricDef.tierLabels };

  const [cFloor, cAvg, cAbove, cElite, cCeiling] = rubric.cutoffs;

  let ovr = 50;
  let tier = 'Below Average';
  let nextTierName = 'Average';
  let nextThresholdEffective = cAvg;
  let progressToNext = 0;

  if (!metricDef.lowerIsBetter) {
    // Higher is better (Lifts, Jumps, RSI, Velos)
    if (effectiveVal < cAvg) {
      tier = 'Below Average';
      nextTierName = 'Average';
      nextThresholdEffective = cAvg;
      const ratio = Math.max(
        0,
        Math.min(1, (effectiveVal - cFloor) / (cAvg - cFloor))
      );
      ovr = 50 + ratio * 14.9;
      progressToNext = ratio * 100;
    } else if (effectiveVal < cAbove) {
      tier = 'Average';
      nextTierName = 'Above Average';
      nextThresholdEffective = cAbove;
      const ratio = (effectiveVal - cAvg) / (cAbove - cAvg);
      ovr = 65 + ratio * 9.9;
      progressToNext = ratio * 100;
    } else if (effectiveVal < cElite) {
      tier = 'Above Average';
      nextTierName = 'Elite';
      nextThresholdEffective = cElite;
      const ratio = (effectiveVal - cAbove) / (cElite - cAbove);
      ovr = 75 + ratio * 9.9;
      progressToNext = ratio * 100;
    } else {
      tier = 'Elite';
      nextTierName = 'Max 99 OVR';
      nextThresholdEffective = cCeiling;
      const ratio = Math.min(1, (effectiveVal - cElite) / (cCeiling - cElite));
      ovr = 85 + ratio * 14;
      progressToNext = 100;
    }
  } else {
    // Lower is better (30-Yd, 5-10-5, 60-Yd Standstill, 60-Yd Moving)
    if (effectiveVal >= cAvg) {
      tier = 'Below Average';
      nextTierName = 'Average';
      nextThresholdEffective = cAvg - 0.01;
      const ratio = Math.max(
        0,
        Math.min(1, (cFloor - effectiveVal) / (cFloor - cAvg))
      );
      ovr = 50 + ratio * 14.9;
      progressToNext = ratio * 100;
    } else if (effectiveVal >= cAbove) {
      tier = 'Average';
      nextTierName = 'Above Average';
      nextThresholdEffective = cAbove - 0.01;
      const ratio = (cAvg - effectiveVal) / (cAvg - cAbove);
      ovr = 65 + ratio * 9.9;
      progressToNext = ratio * 100;
    } else if (effectiveVal > cElite) {
      tier = 'Above Average';
      nextTierName = 'Elite';
      nextThresholdEffective = cElite;
      const ratio = (cAbove - effectiveVal) / (cAbove - cElite);
      ovr = 75 + ratio * 9.9;
      progressToNext = ratio * 100;
    } else {
      tier = 'Elite';
      nextTierName = 'Max 99 OVR';
      nextThresholdEffective = cCeiling;
      const ratio = Math.min(1, (cElite - effectiveVal) / (cElite - cCeiling));
      ovr = 85 + ratio * 14;
      progressToNext = 100;
    }
  }

  const roundedOvr = Math.min(99, Math.max(50, Math.round(ovr)));

  // Build human-readable next tier goal
  let targetMessage = '';
  if (tier === 'Elite') {
    targetMessage = 'Elite standard achieved';
  } else if (metricDef.isBwRatio) {
    const targetLbs = Math.ceil(nextThresholdEffective * bw);
    const diffLbs = Math.max(1, targetLbs - numVal);
    targetMessage = `Add +${diffLbs} lbs (${targetLbs} lb) for ${nextTierName}`;
  } else if (!metricDef.lowerIsBetter) {
    const diff = Number(
      (nextThresholdEffective - numVal).toFixed(metricDef.step < 1 ? 2 : 1)
    );
    const displayTarget = metricDef.isBroadJump
      ? `${nextThresholdEffective}" (${formatInchesToFeet(
          nextThresholdEffective
        )})`
      : `${nextThresholdEffective} ${metricDef.unit}`;
    targetMessage = `+${diff} ${metricDef.unit} (${displayTarget}) for ${nextTierName}`;
  } else {
    const diff = Number((numVal - nextThresholdEffective).toFixed(2));
    targetMessage = `Drop -${diff}s (${nextThresholdEffective.toFixed(
      2
    )}s) for ${nextTierName}`;
  }

  return {
    metricId: metricDef.id,
    label: metricDef.label,
    category: metricDef.category,
    rawVal: numVal,
    unit: metricDef.unit,
    isBwRatio: metricDef.isBwRatio,
    isPullUpPct: metricDef.isPullUpPct,
    isBroadJump: metricDef.isBroadJump,
    effectiveVal,
    ovr: roundedOvr,
    tier,
    tierLabels: rubric.tierLabels,
    progressToNext: Math.round(progressToNext),
    targetMessage,
  };
}

/**
 * Evaluates a full testing session across all 4 categories and computes Overall OVR
 */
function evaluatePlayerSession(session, position) {
  const posGroup = getPositionGroup(position);
  const metricResults = {};
  const categoryBuckets = {
    strength: [],
    jumping: [],
    speed: [],
    baseball: [],
  };

  METRIC_DEFINITIONS.forEach((def) => {
    const rawVal = session.metrics?.[def.id];
    const res = evaluateSingleMetric(def, rawVal, session.bodyWeight, posGroup);
    if (res) {
      metricResults[def.id] = res;
      categoryBuckets[def.category].push(res.ovr);
    }
  });

  const categoryOvrs = {};
  const activeCategoryScores = [];

  Object.keys(categoryBuckets).forEach((catKey) => {
    const scores = categoryBuckets[catKey];
    if (scores.length > 0) {
      const avg = Math.round(
        scores.reduce((sum, s) => sum + s, 0) / scores.length
      );
      categoryOvrs[catKey] = avg;
      activeCategoryScores.push(avg);
    } else {
      categoryOvrs[catKey] = null;
    }
  });

  const overallOvr =
    activeCategoryScores.length > 0
      ? Math.round(
          activeCategoryScores.reduce((sum, s) => sum + s, 0) /
            activeCategoryScores.length
        )
      : null;

  return {
    overallOvr,
    categoryOvrs,
    metricResults,
    posGroup,
    metricsCount: Object.keys(metricResults).length,
  };
}

/**
 * ============================================================================
 * 3. PRE-POPULATED REALISTIC VARSITY ROSTER DATA (8 PLAYERS, MULTI-SESSION)
 * ============================================================================
 */

const INITIAL_ROSTER = [
  {
    id: 'p1',
    name: 'Jaxson Mercer',
    number: '4',
    position: 'SS',
    gradYear: '2026',
    batsThrows: 'R/R',
    sessions: [
      {
        id: 's1-fall',
        date: '2025-10-14',
        label: 'Fall Combine',
        bodyWeight: 176,
        verified: true,
        submittedBy: 'Coach',
        metrics: {
          frontSquat: 245,
          hangPowerClean: 185,
          lowInclineBench: 175,
          benchPress: 205,
          deadlift: 300,
          pushPress: 165,
          hangPowerSnatch: 115,
          weightedPullUp: 35,
          verticalJump: 27.5,
          rsi: 2.38,
          broadJump: 98,
          sprint30: 3.92,
          shuttle5105: 4.32,
          sprint60Standstill: 6.74,
          sprint60Moving: 6.52,
          exitVelo: 91,
          positionalVelo: 86,
        },
      },
      {
        id: 's1-spring',
        date: '2026-02-18',
        label: 'Pre-Season Official',
        bodyWeight: 182,
        verified: true,
        submittedBy: 'Coach',
        metrics: {
          frontSquat: 275,
          hangPowerClean: 205,
          lowInclineBench: 195,
          benchPress: 230,
          deadlift: 325,
          pushPress: 185,
          hangPowerSnatch: 130,
          weightedPullUp: 45,
          verticalJump: 29.0,
          rsi: 2.56,
          broadJump: 102,
          sprint30: 3.86,
          shuttle5105: 4.25,
          sprint60Standstill: 6.64,
          sprint60Moving: 6.44,
          exitVelo: 96,
          positionalVelo: 89,
        },
      },
    ],
  },
  {
    id: 'p2',
    name: 'Caleb Vance',
    number: '19',
    position: 'RHP',
    gradYear: '2026',
    batsThrows: 'R/R',
    sessions: [
      {
        id: 's2-fall',
        date: '2025-10-14',
        label: 'Fall Combine',
        bodyWeight: 195,
        verified: true,
        submittedBy: 'Coach',
        metrics: {
          frontSquat: 265,
          hangPowerClean: 195,
          deadlift: 320,
          pushPress: 175,
          weightedPullUp: 35,
          verticalJump: 26.0,
          rsi: 2.25,
          broadJump: 96,
          sprint30: 4.05,
          shuttle5105: 4.48,
          pitchingVelo: 87.5,
        },
      },
      {
        id: 's2-spring',
        date: '2026-02-18',
        label: 'Pre-Season Official',
        bodyWeight: 200,
        verified: true,
        submittedBy: 'Coach',
        metrics: {
          frontSquat: 295,
          hangPowerClean: 215,
          deadlift: 350,
          pushPress: 195,
          weightedPullUp: 45,
          verticalJump: 28.0,
          rsi: 2.48,
          broadJump: 100,
          sprint30: 3.98,
          shuttle5105: 4.4,
          pitchingVelo: 90.5,
        },
      },
    ],
  },
  {
    id: 'p3',
    name: 'Devin Brooks',
    number: '7',
    position: 'CF',
    gradYear: '2027',
    batsThrows: 'L/L',
    sessions: [
      {
        id: 's3-fall',
        date: '2025-10-14',
        label: 'Fall Combine',
        bodyWeight: 168,
        verified: true,
        submittedBy: 'Coach',
        metrics: {
          frontSquat: 205,
          hangPowerClean: 155,
          benchPress: 170,
          deadlift: 255,
          weightedPullUp: 25,
          verticalJump: 26.5,
          rsi: 2.22,
          broadJump: 95,
          sprint30: 3.88,
          shuttle5105: 4.34,
          sprint60Standstill: 6.68,
          sprint60Moving: 6.46,
          exitVelo: 85,
          positionalVelo: 84,
        },
      },
      {
        id: 's3-player',
        date: '2026-02-22',
        label: 'Player Self-Log',
        bodyWeight: 172,
        verified: false,
        submittedBy: 'Devin Brooks',
        metrics: {
          frontSquat: 225,
          hangPowerClean: 165,
          benchPress: 185,
          deadlift: 275,
          weightedPullUp: 35,
          verticalJump: 28.0,
          rsi: 2.35,
          broadJump: 98,
          sprint30: 3.84,
          shuttle5105: 4.28,
          sprint60Standstill: 6.61,
          sprint60Moving: 6.4,
          exitVelo: 89,
          positionalVelo: 87,
        },
      },
    ],
  },
  {
    id: 'p4',
    name: 'Mason Callahan',
    number: '24',
    position: 'C',
    gradYear: '2026',
    batsThrows: 'R/R',
    sessions: [
      {
        id: 's4-fall',
        date: '2025-10-14',
        label: 'Fall Combine',
        bodyWeight: 192,
        verified: true,
        submittedBy: 'Coach',
        metrics: {
          frontSquat: 250,
          hangPowerClean: 175,
          lowInclineBench: 175,
          benchPress: 215,
          deadlift: 305,
          pushPress: 165,
          weightedPullUp: 25,
          verticalJump: 23.0,
          rsi: 1.92,
          broadJump: 89,
          sprint30: 4.18,
          shuttle5105: 4.6,
          sprint60Standstill: 7.12,
          exitVelo: 88,
          positionalVelo: 78,
        },
      },
      {
        id: 's4-spring',
        date: '2026-02-18',
        label: 'Pre-Season Official',
        bodyWeight: 195,
        verified: true,
        submittedBy: 'Coach',
        metrics: {
          frontSquat: 275,
          hangPowerClean: 190,
          lowInclineBench: 190,
          benchPress: 235,
          deadlift: 330,
          pushPress: 180,
          weightedPullUp: 35,
          verticalJump: 24.5,
          rsi: 2.08,
          broadJump: 92,
          sprint30: 4.11,
          shuttle5105: 4.52,
          sprint60Standstill: 7.02,
          exitVelo: 91,
          positionalVelo: 80,
        },
      },
    ],
  },
  {
    id: 'p5',
    name: 'Tanner Holcomb',
    number: '15',
    position: '3B',
    gradYear: '2027',
    batsThrows: 'R/R',
    sessions: [
      {
        id: 's5-fall',
        date: '2025-10-14',
        label: 'Fall Combine',
        bodyWeight: 188,
        verified: true,
        submittedBy: 'Coach',
        metrics: {
          frontSquat: 220,
          hangPowerClean: 155,
          lowInclineBench: 155,
          benchPress: 185,
          deadlift: 275,
          pushPress: 145,
          hangPowerSnatch: 95,
          weightedPullUp: 20,
          verticalJump: 22.5,
          rsi: 1.85,
          broadJump: 88,
          sprint30: 4.16,
          shuttle5105: 4.58,
          sprint60Standstill: 7.08,
          sprint60Moving: 6.8,
          exitVelo: 86,
          positionalVelo: 82,
        },
      },
      {
        id: 's5-spring',
        date: '2026-02-18',
        label: 'Pre-Season Official',
        bodyWeight: 190,
        verified: true,
        submittedBy: 'Coach',
        metrics: {
          frontSquat: 240,
          hangPowerClean: 170,
          lowInclineBench: 170,
          benchPress: 205,
          deadlift: 295,
          pushPress: 160,
          hangPowerSnatch: 105,
          weightedPullUp: 25,
          verticalJump: 24.0,
          rsi: 1.98,
          broadJump: 91,
          sprint30: 4.09,
          shuttle5105: 4.49,
          sprint60Standstill: 6.96,
          sprint60Moving: 6.68,
          exitVelo: 89,
          positionalVelo: 84,
        },
      },
    ],
  },
  {
    id: 'p6',
    name: 'Landon Perez',
    number: '31',
    position: '1B',
    gradYear: '2026',
    batsThrows: 'L/L',
    sessions: [
      {
        id: 's6-spring',
        date: '2026-02-18',
        label: 'Pre-Season Official',
        bodyWeight: 215,
        verified: true,
        submittedBy: 'Coach',
        metrics: {
          frontSquat: 275,
          hangPowerClean: 185,
          benchPress: 240,
          deadlift: 345,
          pushPress: 175,
          weightedPullUp: 15,
          verticalJump: 21.5,
          rsi: 1.72,
          broadJump: 86,
          sprint30: 4.26,
          shuttle5105: 4.72,
          sprint60Standstill: 7.24,
          exitVelo: 94,
          positionalVelo: 78,
        },
      },
    ],
  },
  {
    id: 'p7',
    name: 'Garrett Boone',
    number: '11',
    position: 'LHP',
    gradYear: '2028',
    batsThrows: 'L/L',
    sessions: [
      {
        id: 's7-player',
        date: '2026-02-23',
        label: 'Player Self-Log',
        bodyWeight: 165,
        verified: false,
        submittedBy: 'Garrett Boone',
        metrics: {
          frontSquat: 185,
          hangPowerClean: 130,
          deadlift: 230,
          weightedPullUp: 15,
          verticalJump: 22.0,
          rsi: 1.82,
          broadJump: 87,
          sprint30: 4.19,
          shuttle5105: 4.62,
          pitchingVelo: 79.5,
        },
      },
    ],
  },
  {
    id: 'p8',
    name: 'Cole Whitaker',
    number: '2',
    position: '2B',
    gradYear: '2029',
    batsThrows: 'R/R',
    sessions: [
      {
        id: 's8-spring',
        date: '2026-02-18',
        label: 'Pre-Season Official',
        bodyWeight: 148,
        verified: true,
        submittedBy: 'Coach',
        metrics: {
          frontSquat: 145,
          hangPowerClean: 100,
          benchPress: 115,
          deadlift: 180,
          weightedPullUp: 5,
          verticalJump: 19.5,
          rsi: 1.48,
          broadJump: 81,
          sprint30: 4.32,
          shuttle5105: 4.78,
          sprint60Standstill: 7.34,
          exitVelo: 73,
          positionalVelo: 72,
        },
      },
    ],
  },
];

/**
 * ============================================================================
 * 4. MAIN APPLICATION COMPONENT
 * ============================================================================
 */

export default function App() {
  const [roster, setRoster] = useState(INITIAL_ROSTER);
  const [activeTab, setActiveTab] = useState('leaderboard'); // 'leaderboard' | 'reportCard' | 'entry'
  const [selectedPlayerId, setSelectedPlayerId] = useState('p1');
  const [selectedSessionIndex, setSelectedSessionIndex] = useState(null); // null = latest session

  // Leaderboard Filters & Sorting
  const [posFilter, setPosFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'VERIFIED' | 'UNVERIFIED'
  const [sortBy, setSortBy] = useState('overallOvr'); // 'overallOvr' | 'strength' | 'jumping' | 'speed' | 'baseball' | 'bodyWeight'
  const [toastMessage, setToastMessage] = useState(null);

  // Test Entry / Simulator Form State
  const [entryMode, setEntryMode] = useState('existing'); // 'existing' | 'new'
  const [targetPlayerId, setTargetPlayerId] = useState('p1');
  const [newPlayerInfo, setNewPlayerInfo] = useState({
    name: '',
    number: '',
    position: 'SS',
    gradYear: '2027',
    batsThrows: 'R/R',
  });
  const [sessionLabel, setSessionLabel] = useState('Spring Mid-Season');
  const [sessionDate, setSessionDate] = useState('2026-03-15');
  const [entryBodyWeight, setEntryBodyWeight] = useState('180');
  const [entryRole, setEntryRole] = useState('coach'); // 'coach' | 'player'
  const [entryMetrics, setEntryMetrics] = useState({
    frontSquat: '235',
    hangPowerClean: '175',
    lowInclineBench: '165',
    benchPress: '195',
    deadlift: '295',
    pushPress: '155',
    hangPowerSnatch: '110',
    weightedPullUp: '30',
    verticalJump: '25.5',
    rsi: '2.15',
    broadJump: '95',
    sprint30: '4.02',
    shuttle5105: '4.45',
    sprint60Standstill: '6.88',
    sprint60Moving: '6.64',
    exitVelo: '88',
    pitchingVelo: '',
    positionalVelo: '83',
  });

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Enrich roster with evaluated latest and previous session grades
  const evaluatedRoster = useMemo(() => {
    return roster.map((player) => {
      const latestIdx = player.sessions.length - 1;
      const latestSession = player.sessions[latestIdx];
      const latestEval = evaluatePlayerSession(latestSession, player.position);

      let deltaOvr = null;
      if (player.sessions.length >= 2) {
        const prevSession = player.sessions[latestIdx - 1];
        const prevEval = evaluatePlayerSession(prevSession, player.position);
        if (latestEval.overallOvr !== null && prevEval.overallOvr !== null) {
          deltaOvr = latestEval.overallOvr - prevEval.overallOvr;
        }
      }

      return {
        ...player,
        latestSession,
        latestEval,
        deltaOvr,
      };
    });
  }, [roster]);

  // Filtered & Sorted Leaderboard List
  const leaderboardRows = useMemo(() => {
    return evaluatedRoster
      .filter((p) => {
        if (posFilter !== 'ALL' && getPositionGroup(p.position) !== posFilter)
          return false;
        if (statusFilter === 'VERIFIED' && !p.latestSession.verified)
          return false;
        if (statusFilter === 'UNVERIFIED' && p.latestSession.verified)
          return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'bodyWeight') {
          return (
            (b.latestSession.bodyWeight || 0) -
            (a.latestSession.bodyWeight || 0)
          );
        }
        if (sortBy === 'overallOvr') {
          return (
            (b.latestEval.overallOvr || 0) - (a.latestEval.overallOvr || 0)
          );
        }
        return (
          (b.latestEval.categoryOvrs[sortBy] || 0) -
          (a.latestEval.categoryOvrs[sortBy] || 0)
        );
      });
  }, [evaluatedRoster, posFilter, statusFilter, sortBy]);

  const pendingApprovalsCount = useMemo(() => {
    return evaluatedRoster.filter((p) => !p.latestSession.verified).length;
  }, [evaluatedRoster]);

  // Active Player for Report Card Tab
  const activePlayer = useMemo(() => {
    return roster.find((p) => p.id === selectedPlayerId) || roster[0];
  }, [roster, selectedPlayerId]);

  const activeSessionIdx =
    selectedSessionIndex !== null && activePlayer.sessions[selectedSessionIndex]
      ? selectedSessionIndex
      : activePlayer.sessions.length - 1;

  const activeSession = activePlayer.sessions[activeSessionIdx];
  const activeEvaluation = useMemo(
    () => evaluatePlayerSession(activeSession, activePlayer.position),
    [activeSession, activePlayer.position]
  );

  // Live Simulator Evaluation
  const simulatorPosition =
    entryMode === 'new'
      ? newPlayerInfo.position
      : roster.find((p) => p.id === targetPlayerId)?.position || 'SS';

  const simulatorEval = useMemo(() => {
    return evaluatePlayerSession(
      {
        bodyWeight: Number(entryBodyWeight),
        metrics: entryMetrics,
      },
      simulatorPosition
    );
  }, [entryBodyWeight, entryMetrics, simulatorPosition]);

  // Actions
  const handleApproveSession = (e, playerId, sessionId) => {
    e.stopPropagation();
    setRoster((prev) =>
      prev.map((player) => {
        if (player.id !== playerId) return player;
        return {
          ...player,
          sessions: player.sessions.map((s) =>
            s.id === sessionId
              ? { ...s, verified: true, submittedBy: 'Coach Verified' }
              : s
          ),
        };
      })
    );
    triggerToast(
      'Player test session verified and locked onto official leaderboard.'
    );
  };

  const handleOpenPlayerCard = (playerId) => {
    setSelectedPlayerId(playerId);
    setSelectedSessionIndex(null);
    setActiveTab('reportCard');
  };

  const handleLoadPlayerIntoSimulator = (player) => {
    const latest = player.sessions[player.sessions.length - 1];
    setEntryMode('existing');
    setTargetPlayerId(player.id);
    setEntryBodyWeight(String(latest.bodyWeight || '180'));
    const filled = {};
    METRIC_DEFINITIONS.forEach((m) => {
      filled[m.id] =
        latest.metrics[m.id] !== undefined ? String(latest.metrics[m.id]) : '';
    });
    setEntryMetrics(filled);
    setActiveTab('entry');
  };

  const handleClearSimulator = () => {
    const cleared = {};
    METRIC_DEFINITIONS.forEach((m) => {
      cleared[m.id] = '';
    });
    setEntryMetrics(cleared);
  };

  const handleSaveSession = (e) => {
    e.preventDefault();
    const cleanedMetrics = {};
    METRIC_DEFINITIONS.forEach((m) => {
      const val = entryMetrics[m.id];
      if (val !== '' && val !== null && !isNaN(Number(val))) {
        cleanedMetrics[m.id] = Number(val);
      }
    });

    if (Object.keys(cleanedMetrics).length === 0) {
      triggerToast('Enter at least one metric before saving a session.');
      return;
    }

    const newSessionObj = {
      id: `sess-${Date.now()}`,
      date: sessionDate || '2026-03-15',
      label:
        sessionLabel ||
        (entryRole === 'coach' ? 'Coach Testing' : 'Player Self-Log'),
      bodyWeight: Number(entryBodyWeight) || 180,
      verified: entryRole === 'coach',
      submittedBy: entryRole === 'coach' ? 'Coach' : 'Player Self-Entry',
      metrics: cleanedMetrics,
    };

    if (entryMode === 'existing') {
      setRoster((prev) =>
        prev.map((p) =>
          p.id === targetPlayerId
            ? { ...p, sessions: [...p.sessions, newSessionObj] }
            : p
        )
      );
      setSelectedPlayerId(targetPlayerId);
      setSelectedSessionIndex(null);
      setActiveTab('reportCard');
      triggerToast(
        entryRole === 'coach'
          ? 'Official session saved and OVR updated!'
          : 'Player self-entry submitted (flagged for Coach approval).'
      );
    } else {
      if (!newPlayerInfo.name.trim()) {
        triggerToast('Please enter the new player’s name.');
        return;
      }
      const newId = `p-${Date.now()}`;
      const createdPlayer = {
        id: newId,
        name: newPlayerInfo.name.trim(),
        number: newPlayerInfo.number.trim() || '00',
        position: newPlayerInfo.position,
        gradYear: newPlayerInfo.gradYear,
        batsThrows: newPlayerInfo.batsThrows,
        sessions: [newSessionObj],
      };
      setRoster((prev) => [...prev, createdPlayer]);
      setSelectedPlayerId(newId);
      setSelectedSessionIndex(0);
      setActiveTab('reportCard');
      triggerToast(`${createdPlayer.name} added to roster!`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 font-sans selection:bg-cyan-500/30">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-slate-900 border border-cyan-500/50 text-cyan-200 px-4 py-3 rounded-xl shadow-2xl shadow-cyan-950/60 text-sm font-medium animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#0B0F19]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3.5 gap-3">
            {/* Brand Logo */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-700 flex items-center justify-center shadow-lg shadow-cyan-500/20 border border-cyan-300/30">
                  <Trophy className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-extrabold tracking-tight text-white">
                      DIAMOND<span className="text-cyan-400">OVR</span>
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                      Varsity Rubric
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    High School Baseball Athletic &amp; Performance Grading
                    System
                  </p>
                </div>
              </div>
            </div>

            {/* Primary 3-Tab Navigation */}
            <nav className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-800 overflow-x-auto">
              <button
                onClick={() => setActiveTab('leaderboard')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'leaderboard'
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Trophy className="w-4 h-4" />
                <span>Team Leaderboard</span>
                {pendingApprovalsCount > 0 && (
                  <span
                    className={`ml-1 px-1.5 py-0.2 text-[10px] font-bold rounded-full ${
                      activeTab === 'leaderboard'
                        ? 'bg-slate-950 text-cyan-300'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}
                  >
                    {pendingApprovalsCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('reportCard')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'reportCard'
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>Player OVR Card</span>
              </button>

              <button
                onClick={() => setActiveTab('entry')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'entry'
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Calculator className="w-4 h-4" />
                <span>Test Entry / OVR Sim</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* =================================================================== */}
        {/* TAB 1: RANKED TEAM LEADERBOARD (COACH PRIORITY #1)                  */}
        {/* =================================================================== */}
        {activeTab === 'leaderboard' && (
          <div className="space-y-6">
            {/* Top Program Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#111827] border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
                  <span>Active Roster</span>
                  <UserCheck className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="text-2xl font-extrabold text-white tabular-nums">
                  {evaluatedRoster.length}{' '}
                  <span className="text-xs font-normal text-slate-400">
                    players tested
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  4-Tier Universal Scale (50–99 OVR)
                </div>
              </div>

              <div className="bg-[#111827] border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
                  <span>Team Average OVR</span>
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-extrabold text-emerald-400 tabular-nums">
                  {Math.round(
                    evaluatedRoster.reduce(
                      (acc, p) => acc + (p.latestEval.overallOvr || 0),
                      0
                    ) / evaluatedRoster.length
                  )}{' '}
                  <span className="text-xs font-normal text-slate-400">
                    OVR
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  65–74 Avg • 75–84 Above Avg • 85+ Elite
                </div>
              </div>

              <div className="bg-[#111827] border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
                  <span>Team #1 OVR Leader</span>
                  <Trophy className="w-4 h-4 text-amber-400" />
                </div>
                {(() => {
                  const top = [...evaluatedRoster].sort(
                    (a, b) =>
                      (b.latestEval.overallOvr || 0) -
                      (a.latestEval.overallOvr || 0)
                  )[0];
                  return (
                    <>
                      <div className="text-lg font-extrabold text-white truncate">
                        {top.name}{' '}
                        <span className="text-cyan-400 tabular-nums">
                          ({top.latestEval.overallOvr})
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        {top.position} • Class of {top.gradYear} •{' '}
                        {top.latestSession.bodyWeight} lbs
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="bg-[#111827] border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
                  <span>Pending Player Logs</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-extrabold text-amber-400 tabular-nums">
                  {pendingApprovalsCount}{' '}
                  <span className="text-xs font-normal text-slate-400">
                    awaiting review
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Verify player self-entries with 1 tap
                </div>
              </div>
            </div>

            {/* Filter & Sort Controls Bar */}
            <div className="bg-[#111827] border border-slate-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              {/* Position Group Filter */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mr-1">
                  <Filter className="w-3.5 h-3.5" /> Position:
                </span>
                {['ALL', 'Infield', 'Outfield', 'Catcher', 'Pitcher'].map(
                  (group) => (
                    <button
                      key={group}
                      onClick={() => setPosFilter(group)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        posFilter === group
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                          : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {group === 'ALL' ? 'All Positions' : group}
                    </button>
                  )
                )}
              </div>

              {/* Status & Sort Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500"
                >
                  <option value="ALL">All Entries (Official + Self)</option>
                  <option value="VERIFIED">Coach Verified Only</option>
                  <option value="UNVERIFIED">
                    Needs Approval ({pendingApprovalsCount})
                  </option>
                </select>

                <div className="flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="overallOvr">Sort: Overall OVR</option>
                    <option value="strength">Sort: Strength OVR</option>
                    <option value="jumping">Sort: Jumping &amp; RSI OVR</option>
                    <option value="speed">Sort: Speed &amp; Agility OVR</option>
                    <option value="baseball">Sort: Baseball Tools OVR</option>
                    <option value="bodyWeight">Sort: Body Weight (lbs)</option>
                  </select>
                </div>

                <button
                  onClick={() => {
                    setEntryMode('new');
                    handleClearSimulator();
                    setActiveTab('entry');
                  }}
                  className="flex items-center gap-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Log Test</span>
                </button>
              </div>
            </div>

            {/* Ranked Leaderboard Table */}
            <div className="bg-[#111827] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-3.5 pl-4 pr-2 w-12">Rank</th>
                      <th className="py-3.5 px-3">Player</th>
                      <th className="py-3.5 px-3 text-center">OVR</th>
                      <th className="py-3.5 px-3 text-center">Tier</th>
                      <th className="py-3.5 px-2.5 text-center hidden sm:table-cell">
                        STR
                      </th>
                      <th className="py-3.5 px-2.5 text-center hidden sm:table-cell">
                        JMP
                      </th>
                      <th className="py-3.5 px-2.5 text-center hidden sm:table-cell">
                        SPD
                      </th>
                      <th className="py-3.5 px-2.5 text-center hidden sm:table-cell">
                        BSB
                      </th>
                      <th className="py-3.5 px-3 text-right hidden md:table-cell">
                        BW
                      </th>
                      <th className="py-3.5 px-3 text-right">Status</th>
                      <th className="py-3.5 pl-2 pr-4 text-right">Card</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-sm">
                    {leaderboardRows.map((player, index) => {
                      const { latestEval, latestSession, deltaOvr } = player;
                      const style = getTierStyling(latestEval.overallOvr);

                      return (
                        <tr
                          key={player.id}
                          onClick={() => handleOpenPlayerCard(player.id)}
                          className="group hover:bg-slate-800/50 transition-colors cursor-pointer"
                        >
                          {/* Rank */}
                          <td className="py-3.5 pl-4 pr-2 font-extrabold tabular-nums">
                            <span
                              className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs ${
                                index === 0
                                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                                  : index === 1
                                  ? 'bg-slate-300/15 text-slate-200 border border-slate-400/30'
                                  : index === 2
                                  ? 'bg-orange-400/15 text-orange-300 border border-orange-400/30'
                                  : 'text-slate-400'
                              }`}
                            >
                              {index + 1}
                            </span>
                          </td>

                          {/* Player Name & Meta */}
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-cyan-300 shrink-0">
                                #{player.number}
                              </div>
                              <div>
                                <div className="font-bold text-white group-hover:text-cyan-300 transition-colors">
                                  {player.name}
                                </div>
                                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                                  <span className="font-semibold text-slate-300">
                                    {player.position}
                                  </span>
                                  <span>•</span>
                                  <span>'{player.gradYear.slice(2)}</span>
                                  <span className="md:hidden">
                                    • {latestSession.bodyWeight} lb
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Overall OVR Badge + Delta */}
                          <td className="py-3.5 px-3 text-center">
                            <div className="inline-flex items-center gap-1.5">
                              <span
                                className={`inline-flex items-center justify-center w-11 h-9 rounded-xl font-black text-base tabular-nums bg-gradient-to-br border ${style.ovrGradient}`}
                              >
                                {latestEval.overallOvr ?? '--'}
                              </span>
                              {deltaOvr !== null && deltaOvr !== 0 && (
                                <span
                                  className={`text-[11px] font-bold tabular-nums ${
                                    deltaOvr > 0
                                      ? 'text-emerald-400'
                                      : 'text-rose-400'
                                  }`}
                                >
                                  {deltaOvr > 0 ? `+${deltaOvr}` : deltaOvr}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Tier Badge */}
                          <td className="py-3.5 px-3 text-center">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${style.badgeBg}`}
                            >
                              {style.tier}
                            </span>
                          </td>

                          {/* Category Sub-OVRs */}
                          {['strength', 'jumping', 'speed', 'baseball'].map(
                            (cat) => {
                              const val = latestEval.categoryOvrs[cat];
                              const catStyle = getTierStyling(val);
                              return (
                                <td
                                  key={cat}
                                  className="py-3.5 px-2.5 text-center hidden sm:table-cell tabular-nums"
                                >
                                  <span
                                    className={`font-bold text-xs ${catStyle.textColor}`}
                                  >
                                    {val ?? '—'}
                                  </span>
                                </td>
                              );
                            }
                          )}

                          {/* Body Weight */}
                          <td className="py-3.5 px-3 text-right hidden md:table-cell tabular-nums text-xs text-slate-300 font-medium">
                            {latestSession.bodyWeight} lbs
                          </td>

                          {/* Verification Status */}
                          <td className="py-3.5 px-3 text-right">
                            {latestSession.verified ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-1 rounded-lg">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span className="hidden lg:inline">
                                  Official
                                </span>
                              </span>
                            ) : (
                              <button
                                onClick={(e) =>
                                  handleApproveSession(
                                    e,
                                    player.id,
                                    latestSession.id
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/40 px-2.5 py-1 rounded-lg transition-colors"
                                title="Click to approve player self-submitted numbers"
                              >
                                <Clock className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                            )}
                          </td>

                          {/* Open Card Chevron */}
                          <td className="py-3.5 pl-2 pr-4 text-right">
                            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 inline transition-colors" />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: PLAYER OVR REPORT CARD & "NEXT TIER ROADMAP" (PRIORITY #2)   */}
        {/* =================================================================== */}
        {activeTab === 'reportCard' && (
          <div className="space-y-6">
            {/* Player & Session Selector Bar */}
            <div className="bg-[#111827] border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Select Player:
                </label>
                <select
                  value={activePlayer.id}
                  onChange={(e) => {
                    setSelectedPlayerId(e.target.value);
                    setSelectedSessionIndex(null);
                  }}
                  className="bg-slate-900 border border-slate-700 text-white text-sm font-bold rounded-xl px-3.5 py-2 focus:outline-none focus:border-cyan-500"
                >
                  {roster.map((p) => (
                    <option key={p.id} value={p.id}>
                      #{p.number} {p.name} ({p.position} • '
                      {p.gradYear.slice(2)})
                    </option>
                  ))}
                </select>

                {/* Session History Pills */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {activePlayer.sessions.map((sess, idx) => (
                    <button
                      key={sess.id}
                      onClick={() => setSelectedSessionIndex(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                        activeSessionIdx === idx
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {sess.label} ({sess.date})
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleLoadPlayerIntoSimulator(activePlayer)}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-bold px-3.5 py-2 rounded-xl transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Test for {activePlayer.name.split(' ')[0]}</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold px-3.5 py-2 rounded-xl transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Card</span>
                </button>
              </div>
            </div>

            {/* MADDEN / MLB THE SHOW HERO PLAYER CARD */}
            {(() => {
              const heroStyle = getTierStyling(activeEvaluation.overallOvr);
              return (
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-[#111827] to-slate-950 border border-slate-700/80 shadow-2xl">
                  {/* Decorative Background Glow */}
                  <div className="absolute -top-24 -right-24 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    {/* Left: Big OVR Shield + Player Bio */}
                    <div className="flex items-center gap-5 sm:gap-6">
                      {/* Big OVR Shield */}
                      <div
                        className={`w-24 h-28 sm:w-28 sm:h-32 rounded-2xl bg-gradient-to-b border-2 flex flex-col items-center justify-center shrink-0 ${heroStyle.ovrGradient}`}
                      >
                        <span className="text-[11px] font-black uppercase tracking-widest opacity-90">
                          OVR
                        </span>
                        <span className="text-4xl sm:text-5xl font-black tracking-tighter tabular-nums leading-none my-0.5">
                          {activeEvaluation.overallOvr ?? '--'}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-black/25">
                          {activePlayer.position}
                        </span>
                      </div>

                      {/* Player Bio & Tags */}
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span
                            className={`px-3 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wider border ${heroStyle.badgeBg}`}
                          >
                            {heroStyle.tier} Tier
                          </span>
                          {activeSession.verified ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                              <ShieldCheck className="w-3.5 h-3.5" /> Coach
                              Verified
                            </span>
                          ) : (
                            <button
                              onClick={(e) =>
                                handleApproveSession(
                                  e,
                                  activePlayer.id,
                                  activeSession.id
                                )
                              }
                              className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 px-2.5 py-0.5 rounded-full"
                            >
                              <Clock className="w-3.5 h-3.5" /> Unverified
                              Self-Log (Click to Approve)
                            </button>
                          )}
                        </div>

                        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                          <span className="text-slate-400 font-bold mr-2">
                            #{activePlayer.number}
                          </span>
                          {activePlayer.name}
                        </h1>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs sm:text-sm text-slate-300 font-medium">
                          <span>Class of {activePlayer.gradYear}</span>
                          <span className="text-slate-600">•</span>
                          <span>B/T: {activePlayer.batsThrows}</span>
                          <span className="text-slate-600">•</span>
                          <span className="inline-flex items-center gap-1 text-cyan-300 font-bold">
                            <Scale className="w-3.5 h-3.5" />{' '}
                            {activeSession.bodyWeight} lbs
                          </span>
                          <span className="text-slate-600">•</span>
                          <span className="text-slate-400">
                            {activeEvaluation.metricsCount} of 18 metrics
                            recorded
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: 4 Category OVR Pills */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:min-w-[420px]">
                      {CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        const catScore = activeEvaluation.categoryOvrs[cat.id];
                        const catStyle = getTierStyling(catScore);
                        return (
                          <div
                            key={cat.id}
                            className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 flex flex-col justify-between"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                {cat.shortLabel}
                              </span>
                              <Icon className={`w-4 h-4 ${cat.color}`} />
                            </div>
                            <div className="flex items-baseline justify-between">
                              <span
                                className={`text-2xl font-black tabular-nums ${catStyle.textColor}`}
                              >
                                {catScore ?? 'N/A'}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400">
                                {catScore
                                  ? catStyle.tier.split(' ')[0]
                                  : 'Untested'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Historical Progression Strip (if multiple sessions exist) */}
                  {activePlayer.sessions.length > 1 && (
                    <div className="border-t border-slate-800/80 bg-slate-950/50 px-6 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                        <span>OVR Progression Timeline:</span>
                      </div>
                      <div className="flex items-center gap-3 overflow-x-auto">
                        {activePlayer.sessions.map((sess, idx) => {
                          const ev = evaluatePlayerSession(
                            sess,
                            activePlayer.position
                          );
                          const st = getTierStyling(ev.overallOvr);
                          return (
                            <React.Fragment key={sess.id}>
                              <button
                                onClick={() => setSelectedSessionIndex(idx)}
                                className={`flex items-center gap-2 px-3 py-1 rounded-lg border text-xs transition-all ${
                                  idx === activeSessionIdx
                                    ? 'bg-slate-800 border-cyan-500/60 text-white'
                                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                <span>{sess.label}:</span>
                                <span
                                  className={`font-black tabular-nums ${st.textColor}`}
                                >
                                  {ev.overallOvr} OVR
                                </span>
                              </button>
                              {idx < activePlayer.sessions.length - 1 && (
                                <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* "YOU ARE HERE -> NEXT TIER ROADMAP" BY CATEGORY */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const catMetrics = METRIC_DEFINITIONS.filter(
                  (m) => m.category === cat.id
                );
                const catScore = activeEvaluation.categoryOvrs[cat.id];
                const catStyle = getTierStyling(catScore);

                return (
                  <div
                    key={cat.id}
                    className="bg-[#111827] border border-slate-800 rounded-2xl overflow-hidden flex flex-col"
                  >
                    {/* Category Card Header */}
                    <div className="px-5 py-4 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`p-2 rounded-xl border ${cat.bg} ${cat.border}`}
                        >
                          <Icon className={`w-4 h-4 ${cat.color}`} />
                        </div>
                        <div>
                          <h3 className="font-bold text-white text-sm sm:text-base">
                            {cat.label}
                          </h3>
                          <p className="text-[11px] text-slate-400">
                            {cat.id === 'strength'
                              ? `Graded relative to ${activeSession.bodyWeight} lb body weight`
                              : cat.id === 'baseball'
                              ? `Positional Velo calibrated for ${activeEvaluation.posGroup}`
                              : 'Universal High School Athletic Benchmarks'}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <div
                          className={`text-xl font-black tabular-nums ${catStyle.textColor}`}
                        >
                          {catScore ?? '—'}{' '}
                          <span className="text-[11px] font-bold uppercase text-slate-400">
                            OVR
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Metrics List */}
                    <div className="p-5 space-y-4 divide-y divide-slate-800/60">
                      {catMetrics.map((mDef, i) => {
                        const res = activeEvaluation.metricResults[mDef.id];
                        if (!res) {
                          return (
                            <div
                              key={mDef.id}
                              className={`${
                                i > 0 ? 'pt-3.5' : ''
                              } flex items-center justify-between text-xs text-slate-500`}
                            >
                              <span>{mDef.label}</span>
                              <span className="italic">
                                Not tested in this session
                              </span>
                            </div>
                          );
                        }

                        const mStyle = getTierStyling(res.ovr);
                        const formattedRaw = res.isBroadJump
                          ? `${res.rawVal}" (${formatInchesToFeet(res.rawVal)})`
                          : `${res.rawVal} ${res.unit}`;

                        const ratioBadge = res.isBwRatio
                          ? res.isPullUpPct
                            ? `+${Math.round(res.effectiveVal * 100)}% BW`
                            : `${res.effectiveVal.toFixed(2)}x BW`
                          : null;

                        return (
                          <div key={mDef.id} className={i > 0 ? 'pt-4' : ''}>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                              <div>
                                <span className="font-bold text-sm text-white">
                                  {res.label}
                                </span>
                                {ratioBadge && (
                                  <span className="ml-2 px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-bold text-[11px] tabular-nums border border-slate-700">
                                    {ratioBadge}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="font-extrabold text-sm text-white tabular-nums">
                                  {formattedRaw}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-black tabular-nums border ${mStyle.badgeBg}`}
                                >
                                  {res.ovr} • {res.tier}
                                </span>
                              </div>
                            </div>

                            {/* Visual Progress Bar Toward Next Tier */}
                            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800 my-1.5">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${mStyle.barColor}`}
                                style={{
                                  width: `${Math.max(8, res.progressToNext)}%`,
                                }}
                              />
                            </div>

                            {/* Next-Tier Target Callout */}
                            <div className="flex items-center justify-between text-[11px] mt-1">
                              <span className="text-slate-400">
                                Elite Std:{' '}
                                <strong className="text-slate-300">
                                  {res.tierLabels[3]}
                                </strong>
                              </span>
                              <span
                                className={`font-semibold ${
                                  res.tier === 'Elite'
                                    ? 'text-cyan-300'
                                    : 'text-amber-300'
                                }`}
                              >
                                {res.tier === 'Elite' ? '★ ' : 'Next Tier → '}
                                {res.targetMessage}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 3: TEST ENTRY & LIVE OVR SIMULATOR (COACH & PLAYER ENTRY)       */}
        {/* =================================================================== */}
        {activeTab === 'entry' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Columns: Input Form */}
            <form
              onSubmit={handleSaveSession}
              className="lg:col-span-8 space-y-6"
            >
              {/* Session & Athlete Metadata Card */}
              <div className="bg-[#111827] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-lg font-extrabold text-white">
                      Testing Day Entry &amp; Live OVR Calculator
                    </h2>
                    <p className="text-xs text-slate-400">
                      Plug in raw numbers to calculate real-time 0–100 OVR
                      grades and save to the team roster.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearSimulator}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear Numbers</span>
                  </button>
                </div>

                {/* Toggle Existing Roster Player vs New Player */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setEntryMode('existing')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      entryMode === 'existing'
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Existing Roster Player</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntryMode('new')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      entryMode === 'new'
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>New Player / Sandbox</span>
                  </button>
                </div>

                {/* Athlete Details Grid */}
                {entryMode === 'existing' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Select Athlete
                      </label>
                      <select
                        value={targetPlayerId}
                        onChange={(e) => {
                          setTargetPlayerId(e.target.value);
                          const found = roster.find(
                            (p) => p.id === e.target.value
                          );
                          if (found) {
                            const last =
                              found.sessions[found.sessions.length - 1];
                            setEntryBodyWeight(String(last.bodyWeight));
                          }
                        }}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-cyan-500"
                      >
                        {roster.map((p) => (
                          <option key={p.id} value={p.id}>
                            #{p.number} {p.name} ({p.position} • Class of{' '}
                            {p.gradYear})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-cyan-300 mb-1.5">
                        Current Body Weight (lbs) *
                      </label>
                      <input
                        type="number"
                        required
                        min="90"
                        max="350"
                        value={entryBodyWeight}
                        onChange={(e) => setEntryBodyWeight(e.target.value)}
                        className="w-full bg-slate-900 border border-cyan-500/40 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-cyan-400"
                        placeholder="180"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Player Full Name *
                      </label>
                      <input
                        type="text"
                        value={newPlayerInfo.name}
                        onChange={(e) =>
                          setNewPlayerInfo({
                            ...newPlayerInfo,
                            name: e.target.value,
                          })
                        }
                        placeholder="e.g., Bryce Harper"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Position
                      </label>
                      <select
                        value={newPlayerInfo.position}
                        onChange={(e) =>
                          setNewPlayerInfo({
                            ...newPlayerInfo,
                            position: e.target.value,
                          })
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm font-semibold text-white focus:outline-none focus:border-cyan-500"
                      >
                        {[
                          'SS',
                          '2B',
                          '3B',
                          '1B',
                          'CF',
                          'LF',
                          'RF',
                          'C',
                          'RHP',
                          'LHP',
                        ].map((pos) => (
                          <option key={pos} value={pos}>
                            {pos}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-cyan-300 mb-1">
                        Body Weight (lbs) *
                      </label>
                      <input
                        type="number"
                        value={entryBodyWeight}
                        onChange={(e) => setEntryBodyWeight(e.target.value)}
                        className="w-full bg-slate-900 border border-cyan-500/40 rounded-xl px-3 py-2 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                )}

                {/* Session Label, Date & Role Toggle */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-800/80">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Testing Session Name
                    </label>
                    <input
                      type="text"
                      value={sessionLabel}
                      onChange={(e) => setSessionLabel(e.target.value)}
                      placeholder="Spring Combine"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Test Date
                    </label>
                    <input
                      type="date"
                      value={sessionDate}
                      onChange={(e) => setSessionDate(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Submission Mode
                    </label>
                    <select
                      value={entryRole}
                      onChange={(e) => setEntryRole(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="coach">Coach Official (Verified)</option>
                      <option value="player">
                        Player Self-Entry (Needs Approval)
                      </option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 4 Category Metric Input Sections */}
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const catMetrics = METRIC_DEFINITIONS.filter(
                  (m) => m.category === cat.id
                );

                return (
                  <div
                    key={cat.id}
                    className="bg-[#111827] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`p-2 rounded-xl border ${cat.bg} ${cat.border}`}
                        >
                          <Icon className={`w-4 h-4 ${cat.color}`} />
                        </div>
                        <div>
                          <h3 className="font-bold text-white text-sm sm:text-base">
                            {cat.label}
                          </h3>
                          <p className="text-[11px] text-slate-400">
                            Leave blank if not tested; OVR averages active
                            metrics only.
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-cyan-400 tabular-nums">
                        Cat OVR: {simulatorEval.categoryOvrs[cat.id] ?? '--'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {catMetrics.map((mDef) => {
                        const liveRes = simulatorEval.metricResults[mDef.id];
                        const liveStyle = liveRes
                          ? getTierStyling(liveRes.ovr)
                          : null;

                        return (
                          <div
                            key={mDef.id}
                            className="bg-slate-900/70 border border-slate-800 rounded-xl p-3 flex flex-col justify-between"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <label className="text-xs font-bold text-slate-200">
                                {mDef.label}
                              </label>
                              {liveRes && (
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-black tabular-nums border ${liveStyle.badgeBg}`}
                                >
                                  {liveRes.ovr} OVR • {liveRes.tier}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                step={mDef.step}
                                value={entryMetrics[mDef.id] ?? ''}
                                onChange={(e) =>
                                  setEntryMetrics({
                                    ...entryMetrics,
                                    [mDef.id]: e.target.value,
                                  })
                                }
                                placeholder={mDef.placeholder}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-cyan-400"
                              />
                              <span className="text-xs font-semibold text-slate-400 w-10 shrink-0">
                                {mDef.unit}
                              </span>
                            </div>

                            <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5">
                              <span>
                                Avg:{' '}
                                {mDef.isPositional
                                  ? POSITIONAL_VELO_RUBRIC[
                                      getPositionGroup(simulatorPosition)
                                    ].tierLabels[1]
                                  : mDef.tierLabels[1]}
                              </span>
                              {liveRes?.isBwRatio && (
                                <span className="text-cyan-300 font-bold tabular-nums">
                                  {liveRes.isPullUpPct
                                    ? `+${Math.round(
                                        liveRes.effectiveVal * 100
                                      )}% BW`
                                    : `${liveRes.effectiveVal.toFixed(2)}x BW`}
                                </span>
                              )}
                              {liveRes?.isBroadJump && (
                                <span className="text-purple-300 font-bold">
                                  {formatInchesToFeet(liveRes.rawVal)}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <div className="flex items-center justify-end gap-3">
                <button
                  type="submit"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-sm px-6 py-3.5 rounded-xl shadow-lg shadow-cyan-500/25 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Save Session &amp; Update Player OVR</span>
                </button>
              </div>
            </form>

            {/* Right 4 Columns: Sticky Live OVR Preview Card */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
              {(() => {
                const simStyle = getTierStyling(simulatorEval.overallOvr);
                return (
                  <div className="bg-[#111827] border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
                        Live OVR Preview
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {simulatorPosition} • {entryBodyWeight || 0} lbs
                      </span>
                    </div>

                    {/* Big Live OVR Badge */}
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-24 h-24 rounded-2xl bg-gradient-to-br border-2 flex flex-col items-center justify-center shrink-0 ${simStyle.ovrGradient}`}
                      >
                        <span className="text-[10px] font-black uppercase tracking-widest opacity-90">
                          OVR
                        </span>
                        <span className="text-4xl font-black tabular-nums leading-none">
                          {simulatorEval.overallOvr ?? '--'}
                        </span>
                      </div>
                      <div>
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold border mb-1.5 ${simStyle.badgeBg}`}
                        >
                          {simStyle.tier}
                        </span>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Calculated from{' '}
                          <strong className="text-white">
                            {simulatorEval.metricsCount}
                          </strong>{' '}
                          active metrics across{' '}
                          <strong className="text-white">
                            {
                              Object.values(simulatorEval.categoryOvrs).filter(
                                (v) => v !== null
                              ).length
                            }
                          </strong>{' '}
                          categories.
                        </p>
                      </div>
                    </div>

                    {/* Category Breakdown Bars */}
                    <div className="space-y-3 pt-3 border-t border-slate-800">
                      {CATEGORIES.map((cat) => {
                        const score = simulatorEval.categoryOvrs[cat.id];
                        const st = getTierStyling(score);
                        const pct = score
                          ? Math.min(
                              100,
                              Math.max(5, ((score - 50) / 49) * 100)
                            )
                          : 0;

                        return (
                          <div key={cat.id}>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="font-bold text-slate-300">
                                {cat.label}
                              </span>
                              <span
                                className={`font-black tabular-nums ${st.textColor}`}
                              >
                                {score ?? '—'} OVR
                              </span>
                            </div>
                            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${st.barColor}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Quick Scale Legend */}
                    <div className="bg-slate-950/80 border border-slate-800/90 rounded-xl p-3.5 text-[11px] space-y-1.5">
                      <div className="font-bold text-slate-300 uppercase tracking-wider mb-1">
                        Coach OVR Scale Key
                      </div>
                      <div className="flex justify-between text-cyan-300 font-semibold">
                        <span>Elite Standard</span>
                        <span>85 – 99 OVR</span>
                      </div>
                      <div className="flex justify-between text-purple-300 font-semibold">
                        <span>Above Average (College-Level)</span>
                        <span>75 – 84 OVR</span>
                      </div>
                      <div className="flex justify-between text-emerald-300 font-semibold">
                        <span>Average (HS Varsity)</span>
                        <span>65 – 74 OVR</span>
                      </div>
                      <div className="flex justify-between text-amber-300 font-semibold">
                        <span>Below Average (Developmental)</span>
                        <span>50 – 64 OVR</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
