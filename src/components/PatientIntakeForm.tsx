import React, { useMemo, useState } from 'react';
import {
  WARNING_SIGNS,
  evaluatePatientTriage,
  type PatientRecord,
  type VitalSignsInput,
  type WarningSignId,
} from '../triage/rules';
import { LevelBadge, getCardSurfaceColors } from './LevelBadge';

interface PatientIntakeFormProps {
  initialPatient?: PatientRecord | null;
  nextCode: string;
  onSave: (patient: Omit<PatientRecord, 'id' | 'arrivedAt' | 'aiAdvice'> & { id?: string }) => void;
  onCancel: () => void;
}

function parseOptionalNumber(val: string): number | null {
  const trimmed = val.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export function PatientIntakeForm({
  initialPatient,
  nextCode,
  onSave,
  onCancel,
}: PatientIntakeFormProps) {
  const [code, setCode] = useState(initialPatient?.code ?? nextCode);
  const [ageStr, setAgeStr] = useState(initialPatient ? String(initialPatient.age) : '42');
  const [sex, setSex] = useState<'M' | 'F' | 'Other'>(initialPatient?.sex ?? 'F');
  const [complaint, setComplaint] = useState(initialPatient?.complaint ?? '');

  const [rrStr, setRrStr] = useState(
    initialPatient?.vitals.rr !== null && initialPatient?.vitals.rr !== undefined
      ? String(initialPatient.vitals.rr)
      : ''
  );
  const [spo2Str, setSpo2Str] = useState(
    initialPatient?.vitals.spo2 !== null && initialPatient?.vitals.spo2 !== undefined
      ? String(initialPatient.vitals.spo2)
      : ''
  );
  const [sbpStr, setSbpStr] = useState(
    initialPatient?.vitals.sbp !== null && initialPatient?.vitals.sbp !== undefined
      ? String(initialPatient.vitals.sbp)
      : ''
  );
  const [pulseStr, setPulseStr] = useState(
    initialPatient?.vitals.pulse !== null && initialPatient?.vitals.pulse !== undefined
      ? String(initialPatient.vitals.pulse)
      : ''
  );
  const [tempStr, setTempStr] = useState(
    initialPatient?.vitals.temp !== null && initialPatient?.vitals.temp !== undefined
      ? String(initialPatient.vitals.temp)
      : ''
  );
  const [oxygen, setOxygen] = useState(initialPatient?.vitals.oxygen ?? false);
  const [newConfusion, setNewConfusion] = useState(initialPatient?.vitals.newConfusion ?? false);
  const [signs, setSigns] = useState<WarningSignId[]>(initialPatient?.signs ?? []);
  const [error, setError] = useState<string | null>(null);

  const vitals: VitalSignsInput = useMemo(
    () => ({
      rr: parseOptionalNumber(rrStr),
      spo2: parseOptionalNumber(spo2Str),
      sbp: parseOptionalNumber(sbpStr),
      pulse: parseOptionalNumber(pulseStr),
      temp: parseOptionalNumber(tempStr),
      oxygen,
      newConfusion,
    }),
    [rrStr, spo2Str, sbpStr, pulseStr, tempStr, oxygen, newConfusion]
  );

  const liveEval = useMemo(
    () =>
      evaluatePatientTriage({
        vitals,
        signs,
        manualEscalationLevel: initialPatient?.manualEscalationLevel ?? null,
      }),
    [vitals, signs, initialPatient?.manualEscalationLevel]
  );

  const surface = getCardSurfaceColors(liveEval);

  const toggleSign = (id: WarningSignId) => {
    setSigns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const age = Number(ageStr);
    if (!Number.isFinite(age) || age < 16 || age > 120) {
      setError('This learning prototype covers adults aged 16 and over only (excluding pregnancy).');
      return;
    }
    if (!complaint.trim()) {
      setError('Enter a brief presenting complaint for the fictional patient.');
      return;
    }
    setError(null);
    onSave({
      id: initialPatient?.id,
      code: code.trim() || nextCode,
      age: Math.round(age),
      sex,
      complaint: complaint.trim(),
      vitals,
      signs,
      manualEscalationLevel: initialPatient?.manualEscalationLevel ?? null,
      manualEscalationNote: initialPatient?.manualEscalationNote,
      seenAt: initialPatient?.seenAt ?? null,
    });
  };

  const redSigns = WARNING_SIGNS.filter((s) => s.minLevel === 1);
  const orangeSigns = WARNING_SIGNS.filter((s) => s.minLevel === 2);
  const otherSigns = WARNING_SIGNS.filter((s) => s.minLevel > 2);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {initialPatient ? `Update Observations — ${initialPatient.code}` : 'New Fictional Patient Intake'}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Adults 16+ (excluding pregnancy). Fixed warning-sign and NEWS2 rules assign the urgency colour.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {initialPatient ? 'Save Observations' : 'Add to Triage Queue'}
          </button>
        </div>
      </div>

      {/* Live rule preview banner */}
      <div
        className="rounded-xl border p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 transition-colors"
        style={{
          backgroundColor: surface.backgroundColor,
          borderColor: surface.borderColor,
        }}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <LevelBadge level={liveEval.level} status={liveEval.status} showSeeWithin />
            <span className="text-xs font-mono text-slate-700 tabular-nums">
              {liveEval.scoreBreakdown.totalScore !== null
                ? `NEWS2 Total: ${liveEval.scoreBreakdown.totalScore}`
                : 'NEWS2 Incomplete'}
            </span>
          </div>
          <p className="text-sm text-slate-800">{liveEval.reasonSummary}</p>
        </div>
        <div className="text-xs text-slate-600 shrink-0">
          Live rule preview
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Patient details + Warning signs */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              1. Patient Details (Fictional Only)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Patient Code
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  placeholder="P021"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Age (16+)
                </label>
                <input
                  type="number"
                  min={16}
                  max={120}
                  value={ageStr}
                  onChange={(e) => setAgeStr(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sex
                </label>
                <select
                  value={sex}
                  onChange={(e) => setSex(e.target.value as 'M' | 'F' | 'Other')}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="F">Female (non-pregnant)</option>
                  <option value="M">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Presenting Complaint
                </label>
                <input
                  type="text"
                  value={complaint}
                  onChange={(e) => setComplaint(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  placeholder="e.g., Central chest pain radiating to left arm"
                />
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                2. Warning Signs Check (Checked First)
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                A Red warning sign places the patient in Level 1 immediately without waiting for numbers. Warning signs can raise urgency, never lower it.
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-red-900">
                Level 1 · Red Immediate Conditions
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {redSigns.map((sign) => {
                  const checked = signs.includes(sign.id);
                  return (
                    <label
                      key={sign.id}
                      className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#FDE7EA] border-[#B00020] text-slate-900'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSign(sign.id)}
                        className="mt-0.5 h-4 w-4 accent-[#B00020]"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium leading-tight">
                          {sign.condition}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {sign.warningSigns}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-xs font-semibold text-amber-900">
                Level 2 · Orange Urgent Conditions (or Red from vital signs)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {orangeSigns.map((sign) => {
                  const checked = signs.includes(sign.id);
                  return (
                    <label
                      key={sign.id}
                      className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#FFF0E0] border-[#F57C00] text-slate-900'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSign(sign.id)}
                        className="mt-0.5 h-4 w-4 accent-[#F57C00]"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium leading-tight">
                          {sign.condition}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {sign.warningSigns}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-xs font-semibold text-slate-700">
                Pain & Minor Presentations
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {otherSigns.map((sign) => {
                  const checked = signs.includes(sign.id);
                  const activeStyle =
                    sign.minLevel === 3
                      ? 'bg-[#FFF9D6] border-[#D9B600]'
                      : 'bg-[#E5F0FB] border-[#0B5CAD]';
                  return (
                    <label
                      key={sign.id}
                      className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                        checked
                          ? `${activeStyle} text-slate-900`
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSign(sign.id)}
                        className="mt-0.5 h-4 w-4 accent-slate-900"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium leading-tight">
                          {sign.condition}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {sign.levelLabel}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Right column: Vital signs (NEWS2 Scale 1) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                3. Vital Signs (NEWS2 Scale 1)
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Leave blank if not yet measured — the app will ask for missing values rather than assuming normal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setRrStr('16');
                setSpo2Str('98');
                setSbpStr('122');
                setPulseStr('74');
                setTempStr('36.8');
                setOxygen(false);
                setNewConfusion(false);
              }}
              className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Fill Normal
            </button>
          </div>

          <div className="space-y-3">
            <VitalFieldRow
              label="Breaths per minute"
              hint="Normal 12–20"
              value={rrStr}
              onChange={setRrStr}
              points={liveEval.scoreBreakdown.rr}
              placeholder="e.g. 16"
            />
            <VitalFieldRow
              label="Oxygen saturation % (Scale 1)"
              hint="Normal ≥ 96%"
              value={spo2Str}
              onChange={setSpo2Str}
              points={liveEval.scoreBreakdown.spo2}
              placeholder="e.g. 98"
            />
            <VitalFieldRow
              label="Systolic blood pressure (mmHg)"
              hint="Normal 111–219"
              value={sbpStr}
              onChange={setSbpStr}
              points={liveEval.scoreBreakdown.sbp}
              placeholder="e.g. 122"
            />
            <VitalFieldRow
              label="Pulse per minute"
              hint="Normal 51–90"
              value={pulseStr}
              onChange={setPulseStr}
              points={liveEval.scoreBreakdown.pulse}
              placeholder="e.g. 74"
            />
            <VitalFieldRow
              label="Temperature °C"
              hint="Normal 36.1–38.0"
              step="0.1"
              value={tempStr}
              onChange={setTempStr}
              points={liveEval.scoreBreakdown.temp}
              placeholder="e.g. 36.8"
            />

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={oxygen}
                    onChange={(e) => setOxygen(e.target.checked)}
                    className="h-4 w-4 accent-slate-900"
                  />
                  <span className="text-sm font-medium text-slate-800">
                    On supplemental oxygen
                  </span>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-700">
                  +{oxygen ? 2 : 0} pts
                </span>
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={newConfusion}
                    onChange={(e) => setNewConfusion(e.target.checked)}
                    className="h-4 w-4 accent-slate-900"
                  />
                  <span className="text-sm font-medium text-slate-800">
                    New confusion or not fully alert
                  </span>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-700">
                  +{newConfusion ? 3 : 0} pts
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}

interface VitalFieldRowProps {
  label: string;
  hint: string;
  value: string;
  onChange: (val: string) => void;
  points: number | null;
  placeholder: string;
  step?: string;
}

function VitalFieldRow({
  label,
  hint,
  value,
  onChange,
  points,
  placeholder,
  step = '1',
}: VitalFieldRowProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-slate-800">{label}</div>
        <div className="text-xs text-slate-500">{hint}</div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <input
          type="number"
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-24 px-2.5 py-1.5 text-sm font-mono tabular-nums text-right border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
        />
        <span
          className={`w-16 text-right text-xs font-mono tabular-nums font-medium ${
            points === null
              ? 'text-slate-400'
              : points === 3
                ? 'text-red-700'
                : points > 0
                  ? 'text-amber-700'
                  : 'text-slate-600'
          }`}
        >
          {points === null ? 'Missing' : `${points} pt${points === 1 ? '' : 's'}`}
        </span>
      </div>
    </div>
  );
}
