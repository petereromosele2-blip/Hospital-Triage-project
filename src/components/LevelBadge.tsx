import {
  NEEDS_VITALS_STYLE,
  TRIAGE_LEVELS,
  type TriageEvaluation,
  type TriageLevelNumber,
} from '../triage/rules';

export function getCardSurfaceColors(evaluation: TriageEvaluation) {
  if (evaluation.level) {
    const cfg = TRIAGE_LEVELS[evaluation.level];
    return {
      backgroundColor: cfg.cardBg,
      borderColor: cfg.cardBorder,
    };
  }
  return {
    backgroundColor: NEEDS_VITALS_STYLE.cardBg,
    borderColor: NEEDS_VITALS_STYLE.cardBorder,
  };
}

interface LevelBadgeProps {
  level: TriageLevelNumber | null;
  status: string;
  showSeeWithin?: boolean;
  compact?: boolean;
}

export function LevelBadge({
  level,
  status,
  showSeeWithin = false,
  compact = false,
}: LevelBadgeProps) {
  if (!level) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md font-semibold whitespace-nowrap shrink-0 ${
          compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
        }`}
        style={{
          backgroundColor: NEEDS_VITALS_STYLE.badgeBg,
          color: NEEDS_VITALS_STYLE.badgeText,
        }}
      >
        <span>{status}</span>
      </span>
    );
  }

  const cfg = TRIAGE_LEVELS[level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md font-semibold whitespace-nowrap shrink-0 tabular-nums ${
        compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      }`}
      style={{
        backgroundColor: cfg.badgeBg,
        color: cfg.badgeText,
      }}
    >
      <span>Level {cfg.level}</span>
      <span aria-hidden="true">·</span>
      <span>{cfg.colour}</span>
      <span aria-hidden="true">·</span>
      <span>{cfg.meaning}</span>
      {showSeeWithin && (
        <>
          <span aria-hidden="true">·</span>
          <span>See within {cfg.seeWithin}</span>
        </>
      )}
    </span>
  );
}
