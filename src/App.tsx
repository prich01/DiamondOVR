// @ts-nocheck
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
 * Tiers mapped to 0-100 REBS Diamond Index (RDI) Scale:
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
    color: 'text-sky-300',
    bg: 'bg-sky-500/10',
    border: 'border-sky-400/30',
  },
  {
    id: 'speed',
    label: 'Speed & Agility',
    shortLabel: 'SPD',
    icon: Timer,
    color: 'text-[#FF2E4C]',
    bg: 'bg-[#C8102E]/15',
    border: 'border-[#C8102E]/40',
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
 * 2. HELPER FORMATTING & EXACT 0-100 RDI GRADING ENGINE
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
  return 'Infield';
}

function getTierStyling(rdi) {
  if (rdi === null || rdi === undefined || isNaN(rdi)) {
    return {
      tier: 'Unrated',
      badgeBg: 'bg-[#0B192C] text-white/60 border-white/15',
      rdiGradient:
        'from-[#152842] to-[#0B192C] text-white/70 border-white/20',
      barColor: 'bg-white/30',
      textColor: 'text-white/60',
    };
  }
  if (rdi >= 85) {
    // Signature West High Rebels Scarlet & White Elite Tier
    return {
      tier: 'Elite',
      badgeBg: 'bg-[#C8102E]/25 text-white border-[#FF2E4C]/60',
      rdiGradient:
        'from-[#C8102E] via-[#A80D26] to-[#6E0718] text-white border-white shadow-lg shadow-[#C8102E]/35',
      barColor: 'bg-gradient-to-r from-[#C8102E] to-[#FF2E4C]',
      textColor: 'text-[#FF2E4C]',
    };
  }
  if (rdi >= 75) {
    // Varsity Navy & Crisp White Above Average Tier
    return {
      tier: 'Above Average',
      badgeBg: 'bg-sky-500/15 text-sky-200 border-sky-400/40',
      rdiGradient:
        'from-[#1E3A63] via-[#152842] to-[#0B192C] text-white border-sky-300/70 shadow-lg shadow-sky-900/40',
      barColor: 'bg-gradient-to-r from-sky-400 to-white',
      textColor: 'text-sky-300',
    };
  }
  if (rdi >= 65) {
    return {
      tier: 'Average',
      badgeBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40',
      rdiGradient:
        'from-emerald-600 to-teal-800 text-white border-emerald-300/60 shadow-md shadow-emerald-950/30',
      barColor: 'bg-gradient-to-r from-emerald-400 to-teal-300',
      textColor: 'text-emerald-300',
    };
  }
  return {
    tier: 'Below Average',
    badgeBg: 'bg-amber-500/15 text-amber-300 border-amber-400/40',
    rdiGradient: 'from-amber-600 to-orange-800 text-white border-amber-400/50',
    barColor: 'bg-gradient-to-r from-amber-500 to-orange-400',
    textColor: 'text-amber-300',
  };
}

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

  let rdi = 50;
  let tier = 'Below Average';
  let nextTierName = 'Average';
  let nextThresholdEffective = cAvg;
  let progressToNext = 0;

  if (!metricDef.lowerIsBetter) {
    if (effectiveVal < cAvg) {
      tier = 'Below Average';
      nextTierName = 'Average';
      nextThresholdEffective = cAvg;
      const ratio = Math.max(
        0,
        Math.min(1, (effectiveVal - cFloor) / (cAvg - cFloor))
      );
      rdi = 50 + ratio * 14.9;
      progressToNext = ratio * 100;
    } else if (effectiveVal < cAbove) {
      tier = 'Average';
      nextTierName = 'Above Average';
      nextThresholdEffective = cAbove;
      const ratio = (effectiveVal - cAvg) / (cAbove - cAvg);
      rdi = 65 + ratio * 9.9;
      progressToNext = ratio * 100;
    } else if (effectiveVal < cElite) {
      tier = 'Above Average';
      nextTierName = 'Elite';
      nextThresholdEffective = cElite;
      const ratio = (effectiveVal - cAbove) / (cElite - cAbove);
      rdi = 75 + ratio * 9.9;
      progressToNext = ratio * 100;
    } else {
      tier = 'Elite';
      nextTierName = 'Max 99 RDI';
      nextThresholdEffective = cCeiling;
      const ratio = Math.min(1, (effectiveVal - cElite) / (cCeiling - cElite));
      rdi = 85 + ratio * 14;
      progressToNext = 100;
    }
  } else {
    if (effectiveVal >= cAvg) {
      tier = 'Below Average';
      nextTierName = 'Average';
      nextThresholdEffective = cAvg - 0.01;
      const ratio = Math.max(
        0,
        Math.min(1, (cFloor - effectiveVal) / (cFloor - cAvg))
      );
      rdi = 50 + ratio * 14.9;
      progressToNext = ratio * 100;
    } else if (effectiveVal >= cAbove) {
      tier = 'Average';
      nextTierName = 'Above Average';
      nextThresholdEffective = cAbove - 0.01;
      const ratio = (cAvg - effectiveVal) / (cAvg - cAbove);
      rdi = 65 + ratio * 9.9;
      progressToNext = ratio * 100;
    } else if (effectiveVal > cElite) {
      tier = 'Above Average';
      nextTierName = 'Elite';
      nextThresholdEffective = cElite;
      const ratio = (cAbove - effectiveVal) / (cAbove - cElite);
      rdi = 75 + ratio * 9.9;
      progressToNext = ratio * 100;
    } else {
      tier = 'Elite';
      nextTierName = 'Max 99 RDI';
      nextThresholdEffective = cCeiling;
      const ratio = Math.min(1, (cElite - effectiveVal) / (cElite - cCeiling));
      rdi = 85 + ratio * 14;
      progressToNext = 100;
    }
  }

  const roundedRdi = Math.min(99, Math.max(50, Math.round(rdi)));

  let targetMessage = '';
  if (tier === 'Elite') {
    targetMessage = 'Rebel Elite standard achieved';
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
    rdi: roundedRdi,
    tier,
    tierLabels: rubric.tierLabels,
    progressToNext: Math.round(progressToNext),
    targetMessage,
  };
}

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
      categoryBuckets[def.category].push(res.rdi);
    }
  });

  const categoryRdis = {};
  const activeCategoryScores = [];

  Object.keys(categoryBuckets).forEach((catKey) => {
    const scores = categoryBuckets[catKey];
    if (scores.length > 0) {
      const avg = Math.round(
        scores.reduce((sum, s) => sum + s, 0) / scores.length
      );
      categoryRdis[catKey] = avg;
      activeCategoryScores.push(avg);
    } else {
      categoryRdis[catKey] = null;
    }
  });

  const overallRdi =
    activeCategoryScores.length > 0
      ? Math.round(
          activeCategoryScores.reduce((sum, s) => sum + s, 0) /
            activeCategoryScores.length
        )
      : null;

  return {
    overallRdi,
    categoryRdis,
    metricResults,
    posGroup,
    metricsCount: Object.keys(metricResults).length,
  };
}

/**
 * ============================================================================
 * 3. PRE-POPULATED VARSITY ROSTER DATA (8 PLAYERS, MULTI-SESSION)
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
 * 4. MAIN APPLICATION COMPONENT (REBS DIAMOND INDEX)
 * ============================================================================
 */

export default function App() {
  const [roster, setRoster] = useState(INITIAL_ROSTER);
  const [activeTab, setActiveTab] = useState('leaderboard'); // 'leaderboard' | 'reportCard' | 'entry'
  const [selectedPlayerId, setSelectedPlayerId] = useState('p1');
  const [selectedSessionIndex, setSelectedSessionIndex] = useState(null);

  // Leaderboard Filters & Sorting
  const [posFilter, setPosFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('overallRdi');
  const [toastMessage, setToastMessage] = useState(null);

  // Test Entry / Simulator Form State
  const [entryMode, setEntryMode] = useState('existing');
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
  const [entryRole, setEntryRole] = useState('coach');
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

      let deltaRdi = null;
      if (player.sessions.length >= 2) {
        const prevSession = player.sessions[latestIdx - 1];
        const prevEval = evaluatePlayerSession(prevSession, player.position);
        if (latestEval.overallRdi !== null && prevEval.overallRdi !== null) {
          deltaRdi = latestEval.overallRdi - prevEval.overallRdi;
        }
      }

      return {
        ...player,
        latestSession,
        latestEval,
        deltaRdi,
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
        if (sortBy === 'overallRdi') {
          return (
            (b.latestEval.overallRdi || 0) - (a.latestEval.overallRdi || 0)
          );
        }
        return (
          (b.latestEval.categoryRdis[sortBy] || 0) -
          (a.latestEval.categoryRdis[sortBy] || 0)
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
      'Player test session verified and locked onto official Rebels leaderboard.'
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
          ? 'Official session saved and RDI updated!'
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
      triggerToast(`${createdPlayer.name} added to West High Rebels roster!`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B192C] text-white font-sans selection:bg-[#C8102E]/40">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#152842] border border-[#C8102E] text-white px-4 py-3 rounded-xl shadow-2xl shadow-black/60 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-[#FF2E4C] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#07101D]/95 backdrop-blur-md border-b-2 border-[#C8102E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3.5 gap-3">
            {/* Brand Logo */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C8102E] to-[#8C091E] flex items-center justify-center shadow-lg shadow-[#C8102E]/30 border border-white/40">
                  <Trophy className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-black tracking-tight text-white">
                      REBS <span className="text-[#FF2E4C]">DIAMOND INDEX</span>
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded bg-white text-[#0B192C]">
                      RDI
                    </span>
                  </div>
                  <p className="text-xs text-white/75 font-medium">
                    West High School Rebels Baseball • Athletic & Performance
                    System
                  </p>
                </div>
              </div>
            </div>

            {/* Primary 3-Tab Navigation */}
            <nav className="flex items-center bg-[#0B192C] p-1 rounded-xl border border-white/15 overflow-x-auto">
              <button
                onClick={() => setActiveTab('leaderboard')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                  activeTab === 'leaderboard'
                    ? 'bg-[#C8102E] text-white shadow-md shadow-[#C8102E]/30'
                    : 'text-white/75 hover:text-white hover:bg-[#152842]'
                }`}
              >
                <Trophy className="w-4 h-4" />
                <span>Rebels Leaderboard</span>
                {pendingApprovalsCount > 0 && (
                  <span
                    className={`ml-1 px-1.5 py-0.2 text-[10px] font-extrabold rounded-full ${
                      activeTab === 'leaderboard'
                        ? 'bg-white text-[#C8102E]'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}
                  >
                    {pendingApprovalsCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('reportCard')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                  activeTab === 'reportCard'
                    ? 'bg-[#C8102E] text-white shadow-md shadow-[#C8102E]/30'
                    : 'text-white/75 hover:text-white hover:bg-[#152842]'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>Player RDI Card</span>
              </button>

              <button
                onClick={() => setActiveTab('entry')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                  activeTab === 'entry'
                    ? 'bg-[#C8102E] text-white shadow-md shadow-[#C8102E]/30'
                    : 'text-white/75 hover:text-white hover:bg-[#152842]'
                }`}
              >
                <Calculator className="w-4 h-4" />
                <span>Test Entry / RDI Sim</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* =================================================================== */}
        {/* TAB 1: RANKED TEAM LEADERBOARD                                      */}
        {/* =================================================================== */}
        {activeTab === 'leaderboard' && (
          <div className="space-y-6">
            {/* Top Program Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#152842] border border-white/15 rounded-2xl p-4 shadow-lg">
                <div className="flex items-center justify-between text-white/70 text-xs font-semibold mb-1">
                  <span>Active Rebels Roster</span>
                  <UserCheck className="w-4 h-4 text-[#FF2E4C]" />
                </div>
                <div className="text-2xl font-black text-white tabular-nums">
                  {evaluatedRoster.length}{' '}
                  <span className="text-xs font-normal text-white/65">
                    players tested
                  </span>
                </div>
                <div className="text-[11px] text-white/60 mt-1">
                  4-Tier Universal Scale (50–99 RDI)
                </div>
              </div>

              <div className="bg-[#152842] border border-white/15 rounded-2xl p-4 shadow-lg">
                <div className="flex items-center justify-between text-white/70 text-xs font-semibold mb-1">
                  <span>Team Average RDI</span>
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-black text-white tabular-nums">
                  {Math.round(
                    evaluatedRoster.reduce(
                      (acc, p) => acc + (p.latestEval.overallRdi || 0),
                      0
                    ) / evaluatedRoster.length
                  )}{' '}
                  <span className="text-xs font-bold text-[#FF2E4C]">
                    RDI
                  </span>
                </div>
                <div className="text-[11px] text-white/60 mt-1">
                  65–74 Avg • 75–84 Above Avg • 85+ Elite
                </div>
              </div>

              <div className="bg-[#152842] border border-white/15 rounded-2xl p-4 shadow-lg">
                <div className="flex items-center justify-between text-white/70 text-xs font-semibold mb-1">
                  <span>West High #1 RDI Leader</span>
                  <Trophy className="w-4 h-4 text-[#FF2E4C]" />
                </div>
                {(() => {
                  const top = [...evaluatedRoster].sort(
                    (a, b) =>
                      (b.latestEval.overallRdi || 0) -
                      (a.latestEval.overallRdi || 0)
                  )[0];
                  return (
                    <>
                      <div className="text-lg font-black text-white truncate">
                        {top.name}{' '}
                        <span className="text-[#FF2E4C] tabular-nums">
                          ({top.latestEval.overallRdi})
                        </span>
                      </div>
                      <div className="text-[11px] text-white/65 mt-1">
                        {top.position} • Class of {top.gradYear} •{' '}
                        {top.latestSession.bodyWeight} lbs
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="bg-[#152842] border border-white/15 rounded-2xl p-4 shadow-lg">
                <div className="flex items-center justify-between text-white/70 text-xs font-semibold mb-1">
                  <span>Pending Player Logs</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-black text-amber-300 tabular-nums">
                  {pendingApprovalsCount}{' '}
                  <span className="text-xs font-normal text-white/65">
                    awaiting review
                  </span>
                </div>
                <div className="text-[11px] text-white/60 mt-1">
                  Verify player self-entries with 1 tap
                </div>
              </div>
            </div>

            {/* Filter & Sort Controls Bar */}
            <div className="bg-[#152842] border border-white/15 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              {/* Position Group Filter */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-1.5 mr-1">
                  <Filter className="w-3.5 h-3.5 text-[#FF2E4C]" /> Position:
                </span>
                {['ALL', 'Infield', 'Outfield', 'Catcher', 'Pitcher'].map(
                  (group) => (
                    <button
                      key={group}
                      onClick={() => setPosFilter(group)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        posFilter === group
                          ? 'bg-[#C8102E] text-white border border-white/40 shadow-sm'
                          : 'bg-[#0B192C] text-white/70 border border-white/10 hover:text-white'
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
                  className="bg-[#0B192C] border border-white/20 text-white text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none focus:border-[#C8102E]"
                >
                  <option value="ALL">All Entries (Official + Self)</option>
                  <option value="VERIFIED">Coach Verified Only</option>
                  <option value="UNVERIFIED">
                    Needs Approval ({pendingApprovalsCount})
                  </option>
                </select>

                <div className="flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-white/70" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-[#0B192C] border border-white/20 text-white text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none focus:border-[#C8102E]"
                  >
                    <option value="overallRdi">Sort: Overall RDI</option>
                    <option value="strength">Sort: Strength RDI</option>
                    <option value="jumping">Sort: Jumping & RSI RDI</option>
                    <option value="speed">Sort: Speed & Agility RDI</option>
                    <option value="baseball">Sort: Baseball Tools RDI</option>
                    <option value="bodyWeight">Sort: Body Weight (lbs)</option>
                  </select>
                </div>

                <button
                  onClick={() => {
                    setEntryMode('new');
                    handleClearSimulator();
                    setActiveTab('entry');
                  }}
                  className="flex items-center gap-1.5 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-extrabold text-xs px-3.5 py-2 rounded-lg border border-white/25 transition-colors shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>Log Test</span>
                </button>
              </div>
            </div>

            {/* Ranked Leaderboard Table */}
            <div className="bg-[#152842] border border-white/15 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/15 bg-[#07101D]/80 text-[11px] font-extrabold uppercase tracking-wider text-white/75">
                      <th className="py-3.5 pl-4 pr-2 w-12">Rank</th>
                      <th className="py-3.5 px-3">Rebel Athlete</th>
                      <th className="py-3.5 px-3 text-center">RDI</th>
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
                  <tbody className="divide-y divide-white/10 text-sm">
                    {leaderboardRows.map((player, index) => {
                      const { latestEval, latestSession, deltaRdi } = player;
                      const style = getTierStyling(latestEval.overallRdi);

                      return (
                        <tr
                          key={player.id}
                          onClick={() => handleOpenPlayerCard(player.id)}
                          className="group hover:bg-[#0B192C]/70 transition-colors cursor-pointer"
                        >
                          {/* Rank */}
                          <td className="py-3.5 pl-4 pr-2 font-extrabold tabular-nums">
                            <span
                              className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs ${
                                index === 0
                                  ? 'bg-[#C8102E] text-white border border-white'
                                  : index === 1
                                  ? 'bg-white/20 text-white border border-white/40'
                                  : index === 2
                                  ? 'bg-[#0B192C] text-white/90 border border-white/25'
                                  : 'text-white/60'
                              }`}
                            >
                              {index + 1}
                            </span>
                          </td>

                          {/* Player Name & Meta */}
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-lg bg-[#0B192C] border border-white/25 flex items-center justify-center font-extrabold text-xs text-white shrink-0">
                                #{player.number}
                              </div>
                              <div>
                                <div className="font-extrabold text-white group-hover:text-[#FF2E4C] transition-colors">
                                  {player.name}
                                </div>
                                <div className="text-xs text-white/65 flex items-center gap-1.5">
                                  <span className="font-bold text-white/90">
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

                          {/* Overall RDI Badge + Delta */}
                          <td className="py-3.5 px-3 text-center">
                            <div className="inline-flex items-center gap-1.5">
                              <span
                                className={`inline-flex items-center justify-center w-11 h-9 rounded-xl font-black text-base tabular-nums bg-gradient-to-br border ${style.rdiGradient}`}
                              >
                                {latestEval.overallRdi ?? '--'}
                              </span>
                              {deltaRdi !== null && deltaRdi !== 0 && (
                                <span
                                  className={`text-[11px] font-extrabold tabular-nums ${
                                    deltaRdi > 0
                                      ? 'text-emerald-400'
                                      : 'text-[#FF2E4C]'
                                  }`}
                                >
                                  {deltaRdi > 0 ? `+${deltaRdi}` : deltaRdi}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Tier Badge */}
                          <td className="py-3.5 px-3 text-center">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-extrabold border whitespace-nowrap ${style.badgeBg}`}
                            >
                              {style.tier}
                            </span>
                          </td>

                          {/* Category Sub-RDIs */}
                          {['strength', 'jumping', 'speed', 'baseball'].map(
                            (cat) => {
                              const val = latestEval.categoryRdis[cat];
                              const catStyle = getTierStyling(val);
                              return (
                                <td
                                  key={cat}
                                  className="py-3.5 px-2.5 text-center hidden sm:table-cell tabular-nums"
                                >
                                  <span
                                    className={`font-extrabold text-xs ${catStyle.textColor}`}
                                  >
                                    {val ?? '—'}
                                  </span>
                                </td>
                              );
                            }
                          )}

                          {/* Body Weight */}
                          <td className="py-3.5 px-3 text-right hidden md:table-cell tabular-nums text-xs text-white/80 font-semibold">
                            {latestSession.bodyWeight} lbs
                          </td>

                          {/* Verification Status */}
                          <td className="py-3.5 px-3 text-right">
                            {latestSession.verified ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-1 rounded-lg">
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
                                className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-300 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 px-2.5 py-1 rounded-lg transition-colors"
                                title="Click to approve player self-submitted numbers"
                              >
                                <Clock className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                            )}
                          </td>

                          {/* Open Card Chevron */}
                          <td className="py-3.5 pl-2 pr-4 text-right">
                            <ChevronRight className="w-4 h-4 text-white/50 group-hover:text-white inline transition-colors" />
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
        {/* TAB 2: PLAYER RDI REPORT CARD & "NEXT TIER ROADMAP"                 */}
        {/* =================================================================== */}
        {activeTab === 'reportCard' && (
          <div className="space-y-6">
            {/* Player & Session Selector Bar */}
            <div className="bg-[#152842] border border-white/15 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-extrabold uppercase tracking-wider text-white/75">
                  Select Rebel:
                </label>
                <select
                  value={activePlayer.id}
                  onChange={(e) => {
                    setSelectedPlayerId(e.target.value);
                    setSelectedSessionIndex(null);
                  }}
                  className="bg-[#0B192C] border border-white/25 text-white text-sm font-bold rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#C8102E]"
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
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                        activeSessionIdx === idx
                          ? 'bg-[#C8102E] text-white border-white/40'
                          : 'bg-[#0B192C] text-white/70 border-white/15 hover:text-white'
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
                  className="flex items-center gap-1.5 bg-[#C8102E] hover:bg-[#9E0B22] text-white border border-white/25 text-xs font-extrabold px-3.5 py-2 rounded-xl transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Test for {activePlayer.name.split(' ')[0]}</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 bg-[#0B192C] hover:bg-[#07101D] text-white border border-white/25 text-xs font-bold px-3.5 py-2 rounded-xl transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Card</span>
                </button>
              </div>
            </div>

            {/* WEST HIGH REBELS HERO PLAYER CARD */}
            {(() => {
              const heroStyle = getTierStyling(activeEvaluation.overallRdi);
              return (
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#152842] via-[#0B192C] to-[#07101D] border-2 border-white/20 shadow-2xl">
                  {/* Decorative Varsity Scarlet & Navy Glow */}
                  <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#C8102E]/20 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    {/* Left: Big RDI Shield + Player Bio */}
                    <div className="flex items-center gap-5 sm:gap-6">
                      {/* Big RDI Shield */}
                      <div
                        className={`w-24 h-28 sm:w-28 sm:h-32 rounded-2xl bg-gradient-to-b border-2 flex flex-col items-center justify-center shrink-0 ${heroStyle.rdiGradient}`}
                      >
                        <span className="text-[11px] font-black uppercase tracking-widest opacity-95">
                          RDI
                        </span>
                        <span className="text-4xl sm:text-5xl font-black tracking-tighter tabular-nums leading-none my-0.5">
                          {activeEvaluation.overallRdi ?? '--'}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-black/30 text-white">
                          {activePlayer.position}
                        </span>
                      </div>

                      {/* Player Bio & Tags */}
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-white text-[#0B192C]">
                            West High Rebels
                          </span>
                          <span
                            className={`px-3 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wider border ${heroStyle.badgeBg}`}
                          >
                            {heroStyle.tier} Tier
                          </span>
                          {activeSession.verified ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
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
                          <span className="text-[#FF2E4C] font-extrabold mr-2">
                            #{activePlayer.number}
                          </span>
                          {activePlayer.name}
                        </h1>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs sm:text-sm text-white/80 font-medium">
                          <span>Class of {activePlayer.gradYear}</span>
                          <span className="text-white/30">•</span>
                          <span>B/T: {activePlayer.batsThrows}</span>
                          <span className="text-white/30">•</span>
                          <span className="inline-flex items-center gap-1 text-white font-bold">
                            <Scale className="w-3.5 h-3.5 text-[#FF2E4C]" />{' '}
                            {activeSession.bodyWeight} lbs
                          </span>
                          <span className="text-white/30">•</span>
                          <span className="text-white/65">
                            {activeEvaluation.metricsCount} of 18 metrics
                            recorded
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: 4 Category RDI Pills */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:min-w-[420px]">
                      {CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        const catScore = activeEvaluation.categoryRdis[cat.id];
                        const catStyle = getTierStyling(catScore);
                        return (
                          <div
                            key={cat.id}
                            className="bg-[#07101D]/85 border border-white/15 rounded-2xl p-3.5 flex flex-col justify-between"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/70">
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
                              <span className="text-[10px] font-bold text-white/60">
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

                  {/* Historical Progression Strip */}
                  {activePlayer.sessions.length > 1 && (
                    <div className="border-t border-white/15 bg-[#07101D]/70 px-6 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-white/75">
                        <TrendingUp className="w-4 h-4 text-[#FF2E4C]" />
                        <span>RDI Progression Timeline:</span>
                      </div>
                      <div className="flex items-center gap-3 overflow-x-auto">
                        {activePlayer.sessions.map((sess, idx) => {
                          const ev = evaluatePlayerSession(
                            sess,
                            activePlayer.position
                          );
                          const st = getTierStyling(ev.overallRdi);
                          return (
                            <React.Fragment key={sess.id}>
                              <button
                                onClick={() => setSelectedSessionIndex(idx)}
                                className={`flex items-center gap-2 px-3 py-1 rounded-lg border text-xs font-bold transition-all ${
                                  idx === activeSessionIdx
                                    ? 'bg-[#152842] border-[#C8102E] text-white'
                                    : 'bg-[#0B192C] border-white/15 text-white/65 hover:text-white'
                                }`}
                              >
                                <span>{sess.label}:</span>
                                <span
                                  className={`font-black tabular-nums ${st.textColor}`}
                                >
                                  {ev.overallRdi} RDI
                                </span>
                              </button>
                              {idx < activePlayer.sessions.length - 1 && (
                                <ChevronRight className="w-4 h-4 text-white/40 shrink-0" />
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
                const catScore = activeEvaluation.categoryRdis[cat.id];
                const catStyle = getTierStyling(catScore);

                return (
                  <div
                    key={cat.id}
                    className="bg-[#152842] border border-white/15 rounded-2xl overflow-hidden flex flex-col shadow-lg"
                  >
                    {/* Category Card Header */}
                    <div className="px-5 py-4 border-b border-white/15 bg-[#07101D]/65 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`p-2 rounded-xl border ${cat.bg} ${cat.border}`}
                        >
                          <Icon className={`w-4 h-4 ${cat.color}`} />
                        </div>
                        <div>
                          <h3 className="font-extrabold text-white text-sm sm:text-base">
                            {cat.label}
                          </h3>
                          <p className="text-[11px] text-white/65">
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
                          <span className="text-[11px] font-bold uppercase text-white/60">
                            RDI
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Metrics List */}
                    <div className="p-5 space-y-4 divide-y divide-white/10">
                      {catMetrics.map((mDef, i) => {
                        const res = activeEvaluation.metricResults[mDef.id];
                        if (!res) {
                          return (
                            <div
                              key={mDef.id}
                              className={`${
                                i > 0 ? 'pt-3.5' : ''
                              } flex items-center justify-between text-xs text-white/45`}
                            >
                              <span>{mDef.label}</span>
                              <span className="italic">
                                Not tested in this session
                              </span>
                            </div>
                          );
                        }

                        const mStyle = getTierStyling(res.rdi);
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
                                  <span className="ml-2 px-2 py-0.5 rounded bg-[#0B192C] text-white font-bold text-[11px] tabular-nums border border-white/20">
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
                                  {res.rdi} • {res.tier}
                                </span>
                              </div>
                            </div>

                            {/* Visual Progress Bar Toward Next Tier */}
                            <div className="w-full h-2 bg-[#0B192C] rounded-full overflow-hidden border border-white/15 my-1.5">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${mStyle.barColor}`}
                                style={{
                                  width: `${Math.max(8, res.progressToNext)}%`,
                                }}
                              />
                            </div>

                            {/* Next-Tier Target Callout */}
                            <div className="flex items-center justify-between text-[11px] mt-1">
                              <span className="text-white/60">
                                Elite Std:{' '}
                                <strong className="text-white/90">
                                  {res.tierLabels[3]}
                                </strong>
                              </span>
                              <span
                                className={`font-bold ${
                                  res.tier === 'Elite'
                                    ? 'text-[#FF2E4C]'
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
        {/* TAB 3: TEST ENTRY & LIVE RDI SIMULATOR                              */}
        {/* =================================================================== */}
        {activeTab === 'entry' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Columns: Input Form */}
            <form
              onSubmit={handleSaveSession}
              className="lg:col-span-8 space-y-6"
            >
              {/* Session & Athlete Metadata Card */}
              <div className="bg-[#152842] border border-white/15 rounded-2xl p-5 sm:p-6 space-y-5 shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
                  <div>
                    <h2 className="text-lg font-black text-white">
                      Testing Day Entry & Live RDI Calculator
                    </h2>
                    <p className="text-xs text-white/70">
                      Plug in raw numbers to calculate real-time 0–100 REBS
                      Diamond Index grades and save to the West High roster.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearSimulator}
                    className="flex items-center gap-1.5 text-xs font-bold text-white/80 hover:text-white bg-[#0B192C] hover:bg-[#07101D] px-3 py-1.5 rounded-lg border border-white/20 transition-colors"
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
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all ${
                      entryMode === 'existing'
                        ? 'bg-[#C8102E] text-white border-white/40'
                        : 'bg-[#0B192C] text-white/70 border-white/15'
                    }`}
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Existing Rebel Player</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntryMode('new')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all ${
                      entryMode === 'new'
                        ? 'bg-[#C8102E] text-white border-white/40'
                        : 'bg-[#0B192C] text-white/70 border-white/15'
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
                      <label className="block text-xs font-bold text-white/85 mb-1.5">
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
                        className="w-full bg-[#0B192C] border border-white/20 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-[#C8102E]"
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
                      <label className="block text-xs font-extrabold text-[#FF2E4C] mb-1.5">
                        Current Body Weight (lbs) *
                      </label>
                      <input
                        type="number"
                        required
                        min="90"
                        max="350"
                        value={entryBodyWeight}
                        onChange={(e) => setEntryBodyWeight(e.target.value)}
                        className="w-full bg-[#0B192C] border border-[#C8102E]/60 rounded-xl px-3.5 py-2.5 text-sm font-extrabold text-white tabular-nums focus:outline-none focus:border-[#FF2E4C]"
                        placeholder="180"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-white/85 mb-1">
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
                        className="w-full bg-[#0B192C] border border-white/20 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C8102E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/85 mb-1">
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
                        className="w-full bg-[#0B192C] border border-white/20 rounded-xl px-3 py-2 text-sm font-bold text-white focus:outline-none focus:border-[#C8102E]"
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
                      <label className="block text-xs font-extrabold text-[#FF2E4C] mb-1">
                        Body Weight (lbs) *
                      </label>
                      <input
                        type="number"
                        value={entryBodyWeight}
                        onChange={(e) => setEntryBodyWeight(e.target.value)}
                        className="w-full bg-[#0B192C] border border-[#C8102E]/60 rounded-xl px-3 py-2 text-sm font-extrabold text-white tabular-nums focus:outline-none focus:border-[#FF2E4C]"
                      />
                    </div>
                  </div>
                )}

                {/* Session Label, Date & Role Toggle */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/15">
                  <div>
                    <label className="block text-xs font-bold text-white/85 mb-1">
                      Testing Session Name
                    </label>
                    <input
                      type="text"
                      value={sessionLabel}
                      onChange={(e) => setSessionLabel(e.target.value)}
                      placeholder="Spring Combine"
                      className="w-full bg-[#0B192C] border border-white/20 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/85 mb-1">
                      Test Date
                    </label>
                    <input
                      type="date"
                      value={sessionDate}
                      onChange={(e) => setSessionDate(e.target.value)}
                      className="w-full bg-[#0B192C] border border-white/20 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/85 mb-1">
                      Submission Mode
                    </label>
                    <select
                      value={entryRole}
                      onChange={(e) => setEntryRole(e.target.value)}
                      className="w-full bg-[#0B192C] border border-white/20 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-[#C8102E]"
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
                    className="bg-[#152842] border border-white/15 rounded-2xl p-5 sm:p-6 space-y-4 shadow-lg"
                  >
                    <div className="flex items-center justify-between border-b border-white/15 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`p-2 rounded-xl border ${cat.bg} ${cat.border}`}
                        >
                          <Icon className={`w-4 h-4 ${cat.color}`} />
                        </div>
                        <div>
                          <h3 className="font-extrabold text-white text-sm sm:text-base">
                            {cat.label}
                          </h3>
                          <p className="text-[11px] text-white/65">
                            Leave blank if not tested; RDI averages active
                            metrics only.
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-black text-white bg-[#0B192C] px-2.5 py-1 rounded-lg border border-white/15 tabular-nums">
                        Cat RDI: {simulatorEval.categoryRdis[cat.id] ?? '--'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {catMetrics.map((mDef) => {
                        const liveRes = simulatorEval.metricResults[mDef.id];
                        const liveStyle = liveRes
                          ? getTierStyling(liveRes.rdi)
                          : null;

                        return (
                          <div
                            key={mDef.id}
                            className="bg-[#0B192C]/80 border border-white/15 rounded-xl p-3 flex flex-col justify-between"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <label className="text-xs font-bold text-white/90">
                                {mDef.label}
                              </label>
                              {liveRes && (
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-black tabular-nums border ${liveStyle.badgeBg}`}
                                >
                                  {liveRes.rdi} RDI • {liveRes.tier}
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
                                className="w-full bg-[#07101D] border border-white/20 rounded-lg px-3 py-2 text-sm font-extrabold text-white tabular-nums focus:outline-none focus:border-[#C8102E]"
                              />
                              <span className="text-xs font-bold text-white/60 w-10 shrink-0">
                                {mDef.unit}
                              </span>
                            </div>

                            <div className="flex items-center justify-between text-[10px] text-white/60 mt-1.5">
                              <span>
                                Avg:{' '}
                                {mDef.isPositional
                                  ? POSITIONAL_VELO_RUBRIC[
                                      getPositionGroup(simulatorPosition)
                                    ].tierLabels[1]
                                  : mDef.tierLabels[1]}
                              </span>
                              {liveRes?.isBwRatio && (
                                <span className="text-white font-extrabold tabular-nums">
                                  {liveRes.isPullUpPct
                                    ? `+${Math.round(
                                        liveRes.effectiveVal * 100
                                      )}% BW`
                                    : `${liveRes.effectiveVal.toFixed(2)}x BW`}
                                </span>
                              )}
                              {liveRes?.isBroadJump && (
                                <span className="text-sky-300 font-bold">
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
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-[#C8102E] to-[#9E0B22] hover:from-[#DF1435] hover:to-[#B50D27] text-white font-black text-sm px-6 py-3.5 rounded-xl border border-white/30 shadow-lg shadow-[#C8102E]/30 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Save Session & Update Player RDI</span>
                </button>
              </div>
            </form>

            {/* Right 4 Columns: Sticky Live RDI Preview Card */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
              {(() => {
                const simStyle = getTierStyling(simulatorEval.overallRdi);
                return (
                  <div className="bg-[#152842] border-2 border-white/20 rounded-3xl p-6 shadow-2xl space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-widest text-[#FF2E4C]">
                        Live RDI Preview
                      </span>
                      <span className="text-xs font-bold text-white/75">
                        {simulatorPosition} • {entryBodyWeight || 0} lbs
                      </span>
                    </div>

                    {/* Big Live RDI Badge */}
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-24 h-24 rounded-2xl bg-gradient-to-br border-2 flex flex-col items-center justify-center shrink-0 ${simStyle.rdiGradient}`}
                      >
                        <span className="text-[10px] font-black uppercase tracking-widest opacity-95">
                          RDI
                        </span>
                        <span className="text-4xl font-black tabular-nums leading-none">
                          {simulatorEval.overallRdi ?? '--'}
                        </span>
                      </div>
                      <div>
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold border mb-1.5 ${simStyle.badgeBg}`}
                        >
                          {simStyle.tier}
                        </span>
                        <p className="text-xs text-white/80 leading-relaxed">
                          Calculated from{' '}
                          <strong className="text-white">
                            {simulatorEval.metricsCount}
                          </strong>{' '}
                          active metrics across{' '}
                          <strong className="text-white">
                            {
                              Object.values(simulatorEval.categoryRdis).filter(
                                (v) => v !== null
                              ).length
                            }
                          </strong>{' '}
                          categories.
                        </p>
                      </div>
                    </div>

                    {/* Category Breakdown Bars */}
                    <div className="space-y-3 pt-3 border-t border-white/15">
                      {CATEGORIES.map((cat) => {
                        const score = simulatorEval.categoryRdis[cat.id];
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
                              <span className="font-bold text-white/85">
                                {cat.label}
                              </span>
                              <span
                                className={`font-black tabular-nums ${st.textColor}`}
                              >
                                {score ?? '—'} RDI
                              </span>
                            </div>
                            <div className="w-full h-2 bg-[#0B192C] rounded-full overflow-hidden border border-white/15">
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
                    <div className="bg-[#07101D]/90 border border-white/15 rounded-xl p-3.5 text-[11px] space-y-1.5">
                      <div className="font-extrabold text-white uppercase tracking-wider mb-1">
                        REBS Diamond Index Scale
                      </div>
                      <div className="flex justify-between text-[#FF2E4C] font-bold">
                        <span>Rebel Elite Standard</span>
                        <span>85 – 99 RDI</span>
                      </div>
                      <div className="flex justify-between text-sky-300 font-semibold">
                        <span>Above Average (College-Level)</span>
                        <span>75 – 84 RDI</span>
                      </div>
                      <div className="flex justify-between text-emerald-300 font-semibold">
                        <span>Average (HS Varsity)</span>
                        <span>65 – 74 RDI</span>
                      </div>
                      <div className="flex justify-between text-amber-300 font-semibold">
                        <span>Below Average (Developmental)</span>
                        <span>50 – 64 RDI</span>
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
