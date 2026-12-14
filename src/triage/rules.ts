export type TriageLevelNumber = 1 | 2 | 3 | 4 | 5;

export type TriageColourName = 'Red' | 'Orange' | 'Yellow' | 'Green' | 'Blue';

export type TriageOutcomeStatus = TriageColourName | 'Needs vital signs';

export type WarningSignId =
  | 'unresponsive'
  | 'airway'
  | 'anaphylaxis'
  | 'bleeding'
  | 'fitting'
  | 'stroke'
  | 'chestpain'
  | 'sepsis'
  | 'breathing'
  | 'overdose'
  | 'hypo'
  | 'headinjury'
  | 'burn'
  | 'pain'
  | 'minor';

export interface TriageLevelConfig {
  level: TriageLevelNumber;
  colour: TriageColourName;
  meaning: string;
  seeWithin: string;
  seeWithinMinutes: number;
  badgeBg: string;
  badgeText: string;
  cardBg: string;
  cardBorder: string;
}

export const TRIAGE_LEVELS: Record<TriageLevelNumber, TriageLevelConfig> = {
  1: {
    level: 1,
    colour: 'Red',
    meaning: 'Immediate',
    seeWithin: '0 minutes',
    seeWithinMinutes: 0,
    badgeBg: '#B00020',
    badgeText: '#FFFFFF',
    cardBg: '#FDE7EA',
    cardBorder: '#F1B5BE',
  },
  2: {
    level: 2,
    colour: 'Orange',
    meaning: 'Very urgent',
    seeWithin: '10 minutes',
    seeWithinMinutes: 10,
    badgeBg: '#F57C00',
    badgeText: '#111827',
    cardBg: '#FFF0E0',
    cardBorder: '#F5CB9B',
  },
  3: {
    level: 3,
    colour: 'Yellow',
    meaning: 'Urgent',
    seeWithin: '60 minutes',
    seeWithinMinutes: 60,
    badgeBg: '#FFD600',
    badgeText: '#111827',
    cardBg: '#FFF9D6',
    cardBorder: '#EBDC84',
  },
  4: {
    level: 4,
    colour: 'Green',
    meaning: 'Standard',
    seeWithin: '120 minutes',
    seeWithinMinutes: 120,
    badgeBg: '#1B7F3A',
    badgeText: '#FFFFFF',
    cardBg: '#E6F4EA',
    cardBorder: '#B3DCC0',
  },
  5: {
    level: 5,
    colour: 'Blue',
    meaning: 'Non-urgent',
    seeWithin: '240 minutes',
    seeWithinMinutes: 240,
    badgeBg: '#0B5CAD',
    badgeText: '#FFFFFF',
    cardBg: '#E5F0FB',
    cardBorder: '#B3D0EE',
  },
};

export const NEEDS_VITALS_STYLE = {
  label: 'Needs vital signs',
  badgeBg: '#334155',
  badgeText: '#FFFFFF',
  cardBg: '#F1F5F9',
  cardBorder: '#CBD5E1',
};

export interface WarningSignDefinition {
  id: WarningSignId;
  condition: string;
  levelLabel: string;
  minLevel: TriageLevelNumber;
  warningSigns: string;
  firstAttention: string;
}

export const WARNING_SIGNS: WarningSignDefinition[] = [
  {
    id: 'unresponsive',
    condition: 'Cardiac arrest / Unresponsive',
    levelLabel: 'Red',
    minLevel: 1,
    warningSigns: 'Unresponsive, not breathing normally',
    firstAttention: 'Call the resuscitation team, start CPR, attach a defibrillator',
  },
  {
    id: 'airway',
    condition: 'Blocked airway',
    levelLabel: 'Red',
    minLevel: 1,
    warningSigns: 'Choking, cannot speak, noisy or no breathing',
    firstAttention: 'Clear the airway using choking first aid, call for airway help',
  },
  {
    id: 'anaphylaxis',
    condition: 'Anaphylaxis',
    levelLabel: 'Red',
    minLevel: 1,
    warningSigns: 'Swollen throat or tongue, wheeze, faintness, pale or blue skin',
    firstAttention:
      'Adrenaline at once, lie flat with legs raised (sit up if breathing is hard), do not let them stand',
  },
  {
    id: 'bleeding',
    condition: 'Severe bleeding',
    levelLabel: 'Red',
    minLevel: 1,
    warningSigns: 'Blood loss that will not stop',
    firstAttention: 'Firm direct pressure, call for help, watch for shock',
  },
  {
    id: 'fitting',
    condition: 'Seizure happening now',
    levelLabel: 'Red',
    minLevel: 1,
    warningSigns: 'Jerking, unresponsive',
    firstAttention: 'Protect from injury, time it, put nothing in the mouth, check glucose',
  },
  {
    id: 'stroke',
    condition: 'Stroke',
    levelLabel: 'Red',
    minLevel: 1,
    warningSigns: 'Face droop, arm weakness, speech difficulty',
    firstAttention:
      'Record when symptoms started, alert the stroke team, urgent brain scan, nothing by mouth until swallow is checked',
  },
  {
    id: 'chestpain',
    condition: 'Heart attack (suspected)',
    levelLabel: 'Orange, or higher from vital signs',
    minLevel: 2,
    warningSigns: 'Chest pain, pressure or tightness',
    firstAttention: 'Heart tracing (ECG) promptly, vital signs, clinician review',
  },
  {
    id: 'sepsis',
    condition: 'Sepsis',
    levelLabel: 'Orange, or higher from vital signs',
    minLevel: 2,
    warningSigns: 'Infection with confusion, fast breathing, blotchy skin, very high or low temperature',
    firstAttention: 'Senior review, start the sepsis pathway',
  },
  {
    id: 'breathing',
    condition: 'Severe breathing difficulty',
    levelLabel: 'Orange, or higher from vital signs',
    minLevel: 2,
    warningSigns: 'Cannot finish sentences, blue lips',
    firstAttention: 'Sit upright, measure oxygen, urgent clinician review',
  },
  {
    id: 'overdose',
    condition: 'Overdose or poisoning',
    levelLabel: 'Orange, or higher from vital signs',
    minLevel: 2,
    warningSigns: 'Known or suspected ingestion, drowsiness',
    firstAttention: 'Find out what, how much and when, contact poisons advice',
  },
  {
    id: 'hypo',
    condition: 'Low blood sugar',
    levelLabel: 'Orange, or higher from vital signs',
    minLevel: 2,
    warningSigns: 'Sweating, shaking, confusion',
    firstAttention: 'Check glucose, treat by protocol, recheck',
  },
  {
    id: 'headinjury',
    condition: 'Serious head injury',
    levelLabel: 'Orange, or higher from vital signs',
    minLevel: 2,
    warningSigns: 'Vomiting, drowsiness, blackout',
    firstAttention: 'Neurological observations, urgent review',
  },
  {
    id: 'burn',
    condition: 'Major burn',
    levelLabel: 'Orange, or higher from vital signs',
    minLevel: 2,
    warningSigns: 'Large, deep, or on face or airway',
    firstAttention: 'Cool with running water, check airway, cover loosely',
  },
  {
    id: 'pain',
    condition: 'Acute / moderate pain',
    levelLabel: 'Yellow, or higher from vital signs',
    minLevel: 3,
    warningSigns: 'Significant new pain without Red or Orange features',
    firstAttention: 'Record pain score, offer analgesia per protocol, monitor observations',
  },
  {
    id: 'minor',
    condition: 'Minor long-standing problem',
    levelLabel: 'Blue (only if NEWS2 score is 0)',
    minLevel: 5,
    warningSigns: 'Minor stable symptom with no urgent warning signs',
    firstAttention: 'Standard minor care or primary care streaming if score stays 0',
  },
];

export const WARNING_SIGN_MAP: Record<WarningSignId, WarningSignDefinition> = WARNING_SIGNS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<WarningSignId, WarningSignDefinition>
);

export interface VitalSignsInput {
  rr: number | null;
  spo2: number | null;
  sbp: number | null;
  pulse: number | null;
  temp: number | null;
  oxygen: boolean;
  newConfusion: boolean;
}

export interface VitalScoreBreakdown {
  rr: number | null;
  spo2: number | null;
  sbp: number | null;
  pulse: number | null;
  temp: number | null;
  oxygen: number;
  newConfusion: number;
  totalScore: number | null;
  hasSingleThree: boolean;
  missingVitals: string[];
}

export interface TriageEvaluation {
  status: TriageOutcomeStatus;
  level: TriageLevelNumber | null;
  needsVitals: boolean;
  scoreBreakdown: VitalScoreBreakdown;
  matchedSigns: WarningSignDefinition[];
  highestSignLevel: TriageLevelNumber | null;
  vitalsLevel: TriageLevelNumber | null;
  reasonSummary: string;
  isManuallyEscalated: boolean;
}

export interface AiNextCheckAdvice {
  questionsToAsk: string[];
  observationsToCheck: string[];
  redFlagsToWatch: string[];
  recheckGuidance: string;
  generatedAt: string;
  modelUsed: string;
}

export interface PatientRecord {
  id: string;
  code: string;
  age: number;
  sex: 'M' | 'F' | 'Other';
  complaint: string;
  vitals: VitalSignsInput;
  signs: WarningSignId[];
  arrivedAt: number; // epoch ms
  manualEscalationLevel?: TriageLevelNumber | null;
  manualEscalationNote?: string;
  seenAt?: number | null;
  aiAdvice?: AiNextCheckAdvice | null;
}

export function scoreRespiratoryRate(rr: number | null): number | null {
  if (rr === null || Number.isNaN(rr)) return null;
  if (rr <= 8) return 3;
  if (rr <= 11) return 1;
  if (rr <= 20) return 0;
  if (rr <= 24) return 2;
  return 3;
}

export function scoreSpo2Scale1(spo2: number | null): number | null {
  if (spo2 === null || Number.isNaN(spo2)) return null;
  if (spo2 <= 91) return 3;
  if (spo2 <= 93) return 2;
  if (spo2 <= 95) return 1;
  return 0;
}

export function scoreSystolicBP(sbp: number | null): number | null {
  if (sbp === null || Number.isNaN(sbp)) return null;
  if (sbp <= 90) return 3;
  if (sbp <= 100) return 2;
  if (sbp <= 110) return 1;
  if (sbp <= 219) return 0;
  return 3;
}

export function scorePulse(pulse: number | null): number | null {
  if (pulse === null || Number.isNaN(pulse)) return null;
  if (pulse <= 40) return 3;
  if (pulse <= 50) return 1;
  if (pulse <= 90) return 0;
  if (pulse <= 110) return 1;
  if (pulse <= 130) return 2;
  return 3;
}

export function scoreTemperature(temp: number | null): number | null {
  if (temp === null || Number.isNaN(temp)) return null;
  if (temp <= 35.0) return 3;
  if (temp <= 36.0) return 1;
  if (temp <= 38.0) return 0;
  if (temp <= 39.0) return 1;
  return 2;
}

export function computeNews2Breakdown(vitals: VitalSignsInput): VitalScoreBreakdown {
  const rr = scoreRespiratoryRate(vitals.rr);
  const spo2 = scoreSpo2Scale1(vitals.spo2);
  const sbp = scoreSystolicBP(vitals.sbp);
  const pulse = scorePulse(vitals.pulse);
  const temp = scoreTemperature(vitals.temp);
  const oxygen = vitals.oxygen ? 2 : 0;
  const newConfusion = vitals.newConfusion ? 3 : 0;

  const missingVitals: string[] = [];
  if (rr === null) missingVitals.push('Breaths/min');
  if (spo2 === null) missingVitals.push('SpO2 %');
  if (sbp === null) missingVitals.push('Systolic BP');
  if (pulse === null) missingVitals.push('Pulse/min');
  if (temp === null) missingVitals.push('Temperature °C');

  const numericScores = [rr, spo2, sbp, pulse, temp].filter((v): v is number => v !== null);
  const hasSingleThree =
    numericScores.some((s) => s === 3) || newConfusion === 3;

  const totalScore =
    missingVitals.length === 0
      ? (rr as number) +
        (spo2 as number) +
        (sbp as number) +
        (pulse as number) +
        (temp as number) +
        oxygen +
        newConfusion
      : null;

  return {
    rr,
    spo2,
    sbp,
    pulse,
    temp,
    oxygen,
    newConfusion,
    totalScore,
    hasSingleThree,
    missingVitals,
  };
}

export function evaluatePatientTriage(patient: {
  vitals: VitalSignsInput;
  signs: WarningSignId[];
  manualEscalationLevel?: TriageLevelNumber | null;
  manualEscalationNote?: string;
}): TriageEvaluation {
  const scoreBreakdown = computeNews2Breakdown(patient.vitals);
  const matchedSigns = patient.signs
    .map((id) => WARNING_SIGN_MAP[id])
    .filter((s): s is WarningSignDefinition => Boolean(s));

  const highestSignLevel: TriageLevelNumber | null =
    matchedSigns.length > 0
      ? (Math.min(...matchedSigns.map((s) => s.minLevel)) as TriageLevelNumber)
      : null;

  const hasRedSign = highestSignLevel === 1;
  const isMinorOnly =
    matchedSigns.length > 0 && matchedSigns.every((s) => s.id === 'minor');

  // Rule 1: Check warning signs first. A Red sign makes the patient Red without waiting for numbers.
  if (hasRedSign) {
    const redConditions = matchedSigns
      .filter((s) => s.minLevel === 1)
      .map((s) => s.condition)
      .join(', ');
    const missingNote =
      scoreBreakdown.missingVitals.length > 0
        ? ` (vitals still pending: ${scoreBreakdown.missingVitals.join(', ')})`
        : scoreBreakdown.totalScore !== null
          ? ` · NEWS2 ${scoreBreakdown.totalScore}`
          : '';
    return {
      status: 'Red',
      level: 1,
      needsVitals: scoreBreakdown.missingVitals.length > 0,
      scoreBreakdown,
      matchedSigns,
      highestSignLevel,
      vitalsLevel: scoreBreakdown.totalScore !== null ? mapScoreToLevel(scoreBreakdown.totalScore, scoreBreakdown.hasSingleThree, isMinorOnly) : null,
      reasonSummary: `Red warning sign (${redConditions})${missingNote}`,
      isManuallyEscalated: false,
    };
  }

  // Rule 2: Measure all vital signs. If any is missing (and no Red sign), ask for them.
  if (scoreBreakdown.missingVitals.length > 0 || scoreBreakdown.totalScore === null) {
    if (
      patient.manualEscalationLevel &&
      patient.manualEscalationLevel <= 5
    ) {
      const config = TRIAGE_LEVELS[patient.manualEscalationLevel];
      return {
        status: config.colour,
        level: patient.manualEscalationLevel,
        needsVitals: true,
        scoreBreakdown,
        matchedSigns,
        highestSignLevel,
        vitalsLevel: null,
        reasonSummary: `Escalated by staff to ${config.colour} while awaiting ${scoreBreakdown.missingVitals.join(', ')}`,
        isManuallyEscalated: true,
      };
    }

    const floorNote = highestSignLevel
      ? ` — warning sign minimum ${TRIAGE_LEVELS[highestSignLevel].colour}; complete vitals to check for escalation`
      : '';

    return {
      status: 'Needs vital signs',
      level: null,
      needsVitals: true,
      scoreBreakdown,
      matchedSigns,
      highestSignLevel,
      vitalsLevel: null,
      reasonSummary: `Missing ${scoreBreakdown.missingVitals.join(', ')}${floorNote}`,
      isManuallyEscalated: false,
    };
  }

  // Rule 3 & 4: Score bands + warning signs can raise the colour, never lower it.
  const total = scoreBreakdown.totalScore;
  const vitalsLevel = mapScoreToLevel(total, scoreBreakdown.hasSingleThree, isMinorOnly);

  let finalLevel: TriageLevelNumber = vitalsLevel;
  if (highestSignLevel !== null && highestSignLevel < finalLevel) {
    finalLevel = highestSignLevel;
  }

  let isManuallyEscalated = false;
  if (
    patient.manualEscalationLevel &&
    patient.manualEscalationLevel < finalLevel
  ) {
    finalLevel = patient.manualEscalationLevel;
    isManuallyEscalated = true;
  }

  const finalConfig = TRIAGE_LEVELS[finalLevel];

  let reasonSummary = `NEWS2 score ${total}`;
  if (isManuallyEscalated) {
    reasonSummary = `Staff escalation to ${finalConfig.colour} (NEWS2 ${total}${patient.manualEscalationNote ? `: ${patient.manualEscalationNote}` : ''})`;
  } else if (highestSignLevel !== null && highestSignLevel < vitalsLevel) {
    const signNames = matchedSigns
      .filter((s) => s.minLevel === highestSignLevel)
      .map((s) => s.condition)
      .join(', ');
    reasonSummary = `Raised to ${finalConfig.colour} by warning sign (${signNames}); NEWS2 ${total}`;
  } else if (finalLevel === 2 && total < 5 && scoreBreakdown.hasSingleThree) {
    reasonSummary = `NEWS2 ${total} with single parameter scoring 3 -> ${finalConfig.colour}`;
  } else if (finalLevel === 5) {
    reasonSummary = `Minor problem with NEWS2 score 0 -> Blue`;
  } else {
    reasonSummary = `NEWS2 score ${total} -> ${finalConfig.colour}`;
  }

  return {
    status: finalConfig.colour,
    level: finalLevel,
    needsVitals: false,
    scoreBreakdown,
    matchedSigns,
    highestSignLevel,
    vitalsLevel,
    reasonSummary,
    isManuallyEscalated,
  };
}

function mapScoreToLevel(
  totalScore: number,
  hasSingleThree: boolean,
  isMinorOnly: boolean
): TriageLevelNumber {
  if (totalScore >= 7) return 1;
  if (totalScore >= 5 || hasSingleThree) return 2;
  if (totalScore >= 1) return 3;
  return isMinorOnly ? 5 : 4;
}

export function sortPatientsByPriority(patients: PatientRecord[]): PatientRecord[] {
  return [...patients].sort((a, b) => {
    const evalA = evaluatePatientTriage(a);
    const evalB = evaluatePatientTriage(b);

    const rankA = getSortRank(evalA);
    const rankB = getSortRank(evalB);

    if (rankA !== rankB) {
      return rankA - rankB;
    }
    return a.arrivedAt - b.arrivedAt;
  });
}

function getSortRank(evaluation: TriageEvaluation): number {
  if (evaluation.level === 1) return 1;
  if (evaluation.level === 2) return 2;
  // Unmeasured patients (Needs vital signs) appear right after Level 2 so they get vitals promptly
  // instead of waiting behind 240-minute Blue patients.
  if (evaluation.status === 'Needs vital signs') {
    return evaluation.highestSignLevel ? 2.5 : 2.8;
  }
  return evaluation.level ?? 6;
}
