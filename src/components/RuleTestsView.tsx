import { CheckCircle2, XCircle } from 'lucide-react';
import { evaluatePatientTriage, type VitalSignsInput, type WarningSignId } from '../triage/rules';
import { SAMPLE_PATIENT_ROWS } from '../triage/samplePatients';

interface RuleTestResult {
  id: string;
  label: string;
  expected: string;
  actual: string;
  passed: boolean;
  detail: string;
}

const DEFAULT_NORMAL_VITALS: VitalSignsInput = {
  rr: 16,
  spo2: 98,
  sbp: 120,
  pulse: 72,
  temp: 36.8,
  oxygen: false,
  newConfusion: false,
};

function runAllRuleChecks(): RuleTestResult[] {
  const csvChecks: RuleTestResult[] = SAMPLE_PATIENT_ROWS.map((row) => {
    const evalResult = evaluatePatientTriage({
      vitals: {
        rr: row.rr,
        spo2: row.spo2,
        sbp: row.sbp,
        pulse: row.pulse,
        temp: row.temp,
        oxygen: row.oxygen,
        newConfusion: row.newConfusion,
      },
      signs: row.signs,
    });
    return {
      id: row.code,
      label: `${row.code}: ${row.complaint}`,
      expected: row.expectedColour,
      actual: evalResult.status,
      passed: evalResult.status === row.expectedColour,
      detail: evalResult.reasonSummary,
    };
  });

  const boundaryCases: Array<{
    id: string;
    label: string;
    vitals: VitalSignsInput;
    signs: WarningSignId[];
    expected: string;
  }> = [
    {
      id: 'EDGE-01',
      label: 'Red warning sign overrides missing vitals immediately',
      vitals: { rr: null, spo2: null, sbp: null, pulse: null, temp: null, oxygen: false, newConfusion: false },
      signs: ['stroke'],
      expected: 'Red',
    },
    {
      id: 'EDGE-02',
      label: 'Single parameter scoring 3 triggers Orange even if total < 5',
      vitals: { ...DEFAULT_NORMAL_VITALS, rr: 25 },
      signs: [],
      expected: 'Orange',
    },
    {
      id: 'EDGE-03',
      label: 'NEWS2 score of 7 triggers Red without a Red warning sign',
      vitals: { ...DEFAULT_NORMAL_VITALS, rr: 25, spo2: 92, oxygen: true },
      signs: [],
      expected: 'Red',
    },
    {
      id: 'EDGE-04',
      label: 'NEWS2 score of 5 triggers Orange',
      vitals: { ...DEFAULT_NORMAL_VITALS, rr: 22, spo2: 93, temp: 38.5 },
      signs: [],
      expected: 'Orange',
    },
    {
      id: 'EDGE-05',
      label: 'Minor sign with NEWS2 score >= 1 cannot lower colour below Yellow',
      vitals: { ...DEFAULT_NORMAL_VITALS, temp: 38.4 },
      signs: ['minor'],
      expected: 'Yellow',
    },
    {
      id: 'EDGE-06',
      label: 'Missing temperature with no Red sign returns Needs vital signs',
      vitals: { ...DEFAULT_NORMAL_VITALS, temp: null },
      signs: ['chestpain'],
      expected: 'Needs vital signs',
    },
    {
      id: 'EDGE-07',
      label: 'Supplemental O2 (+2) + SpO2 94 (+1) = score 3 -> Yellow',
      vitals: { ...DEFAULT_NORMAL_VITALS, spo2: 94, oxygen: true },
      signs: [],
      expected: 'Yellow',
    },
    {
      id: 'EDGE-08',
      label: 'New confusion (+3) alone triggers single-3 Orange',
      vitals: { ...DEFAULT_NORMAL_VITALS, newConfusion: true },
      signs: [],
      expected: 'Orange',
    },
  ];

  const edgeResults: RuleTestResult[] = boundaryCases.map((tc) => {
    const res = evaluatePatientTriage({ vitals: tc.vitals, signs: tc.signs });
    return {
      id: tc.id,
      label: tc.label,
      expected: tc.expected,
      actual: res.status,
      passed: res.status === tc.expected,
      detail: res.reasonSummary,
    };
  });

  return [...csvChecks, ...edgeResults];
}

export function RuleTestsView() {
  const results = runAllRuleChecks();
  const passedCount = results.filter((r) => r.passed).length;
  const allPassed = passedCount === results.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Automated Triage Rule Verification
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Live checks verifying all 20 sample cases from the CSV dataset plus 8 NEWS2 and warning-sign boundary rules.
          </p>
        </div>
        <div
          className={`px-4 py-2 rounded-lg border text-sm font-semibold font-mono tabular-nums whitespace-nowrap shrink-0 ${
            allPassed
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {passedCount} / {results.length} Checks Passed
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
              <tr>
                <th className="text-left font-medium px-4 py-2.5">Status</th>
                <th className="text-left font-medium px-4 py-2.5">Case</th>
                <th className="text-left font-medium px-4 py-2.5">Expected</th>
                <th className="text-left font-medium px-4 py-2.5">Actual</th>
                <th className="text-left font-medium px-4 py-2.5">Rule Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {results.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    {r.passed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Pass</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-800">
                        <XCircle className="w-4 h-4 text-red-600" />
                        <span>Fail</span>
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-slate-900">
                    {r.label}
                  </td>
                  <td className="px-4 py-2.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {r.expected}
                  </td>
                  <td className="px-4 py-2.5 text-xs font-semibold text-slate-900 whitespace-nowrap">
                    {r.actual}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">
                    {r.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
