import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpCircle,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Pencil,
  Sparkles,
} from 'lucide-react';
import {
  TRIAGE_LEVELS,
  evaluatePatientTriage,
  type AiNextCheckAdvice,
  type PatientRecord,
  type TriageLevelNumber,
} from '../triage/rules';
import { LevelBadge, getCardSurfaceColors } from './LevelBadge';

interface PatientInspectorProps {
  patient: PatientRecord | null;
  onEditVitals: (patient: PatientRecord) => void;
  onEscalate: (patientId: string, level: TriageLevelNumber, note: string) => void;
  onMarkSeen: (patientId: string) => void;
  onSaveAiAdvice: (patientId: string, advice: AiNextCheckAdvice) => void;
}

export function PatientInspector({
  patient,
  onEditVitals,
  onEscalate,
  onMarkSeen,
  onSaveAiAdvice,
}: PatientInspectorProps) {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [escalating, setEscalating] = useState(false);
  const [escLevel, setEscLevel] = useState<TriageLevelNumber>(2);
  const [escNote, setEscNote] = useState('');

  if (!patient) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
        <p className="text-sm font-medium text-slate-800">No patient selected</p>
        <p className="text-sm text-slate-500 mt-1">
          Select a patient from the queue to review their NEWS2 score, warning-sign actions, or ask Gemini AI what to check next.
        </p>
      </div>
    );
  }

  const evaluation = evaluatePatientTriage(patient);
  const surface = getCardSurfaceColors(evaluation);
  const b = evaluation.scoreBreakdown;
  const arrivedStr = new Date(patient.arrivedAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleAskAi = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: patient.code,
          age: patient.age,
          sex: patient.sex,
          complaint: patient.complaint,
          vitals: patient.vitals,
          signs: evaluation.matchedSigns.map((s) => `${s.condition} (${s.warningSigns})`),
          evaluation,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get AI suggestions.');
      }
      onSaveAiAdvice(patient.id, data as AiNextCheckAdvice);
    } catch (err: unknown) {
      setAiError(
        err instanceof Error ? err.message : 'Unable to reach Gemini AI service.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const canEscalateTo = ([1, 2, 3, 4] as TriageLevelNumber[]).filter(
    (lvl) => evaluation.level === null || lvl < evaluation.level
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Header band matching patient's fixed triage colour */}
      <div
        className="p-5 border-b"
        style={{
          backgroundColor: surface.backgroundColor,
          borderColor: surface.borderColor,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2 min-w-0">
            <LevelBadge
              level={evaluation.level}
              status={evaluation.status}
              showSeeWithin
            />
            <h2 className="text-lg font-bold text-slate-900 leading-snug">
              {patient.complaint}
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-700 font-mono tabular-nums flex-wrap">
              <span className="font-semibold">{patient.code}</span>
              <span aria-hidden="true">·</span>
              <span>Age {patient.age}</span>
              <span aria-hidden="true">·</span>
              <span>{patient.sex}</span>
              <span aria-hidden="true">·</span>
              <span>Arrived {arrivedStr}</span>
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs font-medium text-slate-800">
          {evaluation.reasonSummary}
        </p>
      </div>

      {/* Action bar */}
      <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEditVitals(patient)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Re-check Vitals</span>
          </button>

          {canEscalateTo.length > 0 && !patient.seenAt && (
            <button
              type="button"
              onClick={() => {
                setEscLevel(canEscalateTo[0]);
                setEscalating((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowUpCircle className="w-3.5 h-3.5" />
              <span>Escalate</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onMarkSeen(patient.id)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            patient.seenAt
              ? 'text-slate-700 bg-slate-200 hover:bg-slate-300'
              : 'text-white bg-slate-900 hover:bg-slate-800'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{patient.seenAt ? 'Return to Waiting' : 'Mark Seen'}</span>
        </button>
      </div>

      {/* Staff manual escalation drawer */}
      {escalating && canEscalateTo.length > 0 && (
        <div className="px-5 py-3.5 bg-amber-50 border-b border-amber-200 space-y-2.5">
          <div className="text-xs font-semibold text-slate-900">
            Staff clinical concern escalation (Rule 6)
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={escLevel}
              onChange={(e) => setEscLevel(Number(e.target.value) as TriageLevelNumber)}
              className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg"
            >
              {canEscalateTo.map((lvl) => (
                <option key={lvl} value={lvl}>
                  Level {lvl} · {TRIAGE_LEVELS[lvl].colour} ({TRIAGE_LEVELS[lvl].meaning})
                </option>
              ))}
            </select>
            <input
              type="text"
              value={escNote}
              onChange={(e) => setEscNote(e.target.value)}
              placeholder="Reason for staff concern (optional)"
              className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            />
            <button
              type="button"
              onClick={() => {
                onEscalate(patient.id, escLevel, escNote.trim());
                setEscalating(false);
                setEscNote('');
              }}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      <div className="p-5 space-y-6">
        {/* Missing vital signs callout */}
        {evaluation.scoreBreakdown.missingVitals.length > 0 && (
          <div className="rounded-lg border border-slate-300 bg-slate-50 p-3.5 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Missing vital signs: {evaluation.scoreBreakdown.missingVitals.join(', ')}</span>
              </div>
              <p className="text-xs text-slate-600">
                The triage rules do not assume missing observations are normal. Enter the remaining measurements to calculate the full NEWS2 score.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEditVitals(patient)}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Enter Vitals
            </button>
          </div>
        )}

        {/* First attention actions for matched warning signs */}
        {evaluation.matchedSigns.length > 0 && (
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Warning Signs & First Attention (Teaching Summary)
            </h3>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {evaluation.matchedSigns.map((sign) => (
                <div key={sign.id} className="p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {sign.condition}
                    </span>
                    <span className="text-xs font-medium text-slate-600">
                      {sign.levelLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Signs: {sign.warningSigns}
                  </p>
                  <p className="text-xs font-medium text-slate-800">
                    First attention: {sign.firstAttention}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* NEWS2 breakdown table */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              NEWS2 (Scale 1) Breakdown
            </h3>
            <span className="text-xs font-mono tabular-nums font-semibold text-slate-900">
              {b.totalScore !== null ? `Total Score: ${b.totalScore}` : 'Total Score: Incomplete'}
            </span>
          </div>
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="text-left font-medium px-3 py-2">Vital Sign</th>
                  <th className="text-right font-medium px-3 py-2">Measured</th>
                  <th className="text-right font-medium px-3 py-2">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums font-mono">
                <ScoreRow
                  label="Breaths / min"
                  value={patient.vitals.rr !== null ? `${patient.vitals.rr}` : 'Missing'}
                  points={b.rr}
                />
                <ScoreRow
                  label="SpO2 % (Scale 1)"
                  value={patient.vitals.spo2 !== null ? `${patient.vitals.spo2}%` : 'Missing'}
                  points={b.spo2}
                />
                <ScoreRow
                  label="Systolic BP"
                  value={patient.vitals.sbp !== null ? `${patient.vitals.sbp} mmHg` : 'Missing'}
                  points={b.sbp}
                />
                <ScoreRow
                  label="Pulse / min"
                  value={patient.vitals.pulse !== null ? `${patient.vitals.pulse} bpm` : 'Missing'}
                  points={b.pulse}
                />
                <ScoreRow
                  label="Temperature"
                  value={patient.vitals.temp !== null ? `${patient.vitals.temp} °C` : 'Missing'}
                  points={b.temp}
                />
                <ScoreRow
                  label="Supplemental O2"
                  value={patient.vitals.oxygen ? 'Yes' : 'No'}
                  points={b.oxygen}
                />
                <ScoreRow
                  label="New confusion"
                  value={patient.vitals.newConfusion ? 'Yes' : 'No'}
                  points={b.newConfusion}
                />
              </tbody>
            </table>
          </div>
        </section>

        {/* Gemini AI Next-Check Section */}
        <section className="space-y-3 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Clinical Next-Check Suggestions
              </h3>
              <p className="text-xs text-slate-500">
                Gemini suggests what to ask and watch for. It cannot change the fixed triage colour.
              </p>
            </div>
            <button
              type="button"
              disabled={aiLoading}
              onClick={handleAskAi}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Asking AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{patient.aiAdvice ? 'Refresh AI Check' : 'Ask AI what to check'}</span>
                </>
              )}
            </button>
          </div>

          {aiError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
              {aiError}
            </div>
          )}

          {patient.aiAdvice && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3.5">
              <div>
                <div className="text-xs font-semibold text-slate-900 mb-1">
                  Questions to ask next
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                  {patient.aiAdvice.questionsToAsk.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-900 mb-1">
                  Observations & bedside checks
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                  {patient.aiAdvice.observationsToCheck.map((obs, idx) => (
                    <li key={idx}>{obs}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-xs font-semibold text-red-900 mb-1">
                  Deterioration red flags (escalate immediately if seen)
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                  {patient.aiAdvice.redFlagsToWatch.map((flag, idx) => (
                    <li key={idx}>{flag}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-start gap-2 text-xs text-slate-700">
                <ClipboardCheck className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <span>{patient.aiAdvice.recheckGuidance}</span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ScoreRow({
  label,
  value,
  points,
}: {
  label: string;
  value: string;
  points: number | null;
}) {
  return (
    <tr>
      <td className="px-3 py-2 font-sans text-slate-700">{label}</td>
      <td className="px-3 py-2 text-right text-slate-900">{value}</td>
      <td
        className={`px-3 py-2 text-right font-semibold ${
          points === null
            ? 'text-slate-400'
            : points === 3
              ? 'text-red-700'
              : points > 0
                ? 'text-amber-700'
                : 'text-slate-600'
        }`}
      >
        {points === null ? '—' : points}
      </td>
    </tr>
  );
}
