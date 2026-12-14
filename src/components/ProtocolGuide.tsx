import { useState } from 'react';
import { TRIAGE_LEVELS, WARNING_SIGNS, type TriageLevelNumber } from '../triage/rules';

const NEWS2_ROWS = [
  {
    parameter: 'Breaths per minute',
    cols: ['≤ 8', '—', '9–11', '12–20', '—', '21–24', '≥ 25'],
  },
  {
    parameter: 'Oxygen saturation % (Scale 1)',
    cols: ['≤ 91', '92–93', '94–95', '≥ 96', '—', '—', '—'],
  },
  {
    parameter: 'Systolic blood pressure',
    cols: ['≤ 90', '91–100', '101–110', '111–219', '—', '—', '≥ 220'],
  },
  {
    parameter: 'Pulse per minute',
    cols: ['≤ 40', '—', '41–50', '51–90', '91–110', '111–130', '≥ 131'],
  },
  {
    parameter: 'Temperature °C',
    cols: ['≤ 35.0', '—', '35.1–36.0', '36.1–38.0', '38.1–39.0', '≥ 39.1', '—'],
  },
];

export function ProtocolGuide() {
  const [signFilter, setSignFilter] = useState<'all' | 'red' | 'orange'>('all');

  const filteredSigns = WARNING_SIGNS.filter((s) => {
    if (signFilter === 'red') return s.minLevel === 1;
    if (signFilter === 'orange') return s.minLevel === 2;
    return s.minLevel <= 2;
  });

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">
          Hospital Triage & NEWS2 Reference Guide
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Simplified educational rule set for adults aged 16 and over (excluding pregnancy). Not a tested medical device or official Manchester Triage protocol.
        </p>
      </div>

      {/* 6 Core Rules */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <h3 className="text-base font-semibold text-slate-900">
          Decision Order (Rules 1 to 6)
        </h3>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700 list-decimal pl-5">
          <li>
            Check warning signs first. A Red sign makes the patient Red immediately without waiting for numbers.
          </li>
          <li>
            Measure all vital signs. If any numeric observation is missing, the app asks for it and never assumes it is normal.
          </li>
          <li>
            Add up NEWS2: 7 or more is Red, 5–6 or any single parameter scoring 3 is Orange, 1–4 is Yellow, 0 is Green.
          </li>
          <li>
            A warning sign can raise the urgency colour, never lower it. Blue is only for a minor problem with a score of 0.
          </li>
          <li>
            Ask Gemini AI what else to consider. AI suggestions support bedside thinking and cannot change the colour.
          </li>
          <li>
            Attend by level, then by arrival time. Re-check while the patient waits, and escalate whenever staff are worried.
          </li>
        </ol>
      </section>

      {/* 5 Urgency Levels */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Urgency Levels & Manchester Triage Colours
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Every card displays both the level number and colour word so staff with colour vision deficiency never rely on hue alone.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
              <tr>
                <th className="text-left font-medium px-5 py-2.5">Level</th>
                <th className="text-left font-medium px-5 py-2.5">Colour</th>
                <th className="text-left font-medium px-5 py-2.5">Meaning</th>
                <th className="text-left font-medium px-5 py-2.5">See within</th>
                <th className="text-left font-medium px-5 py-2.5">Badge / Card</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {([1, 2, 3, 4, 5] as TriageLevelNumber[]).map((lvl) => {
                const cfg = TRIAGE_LEVELS[lvl];
                return (
                  <tr key={lvl} style={{ backgroundColor: cfg.cardBg }}>
                    <td className="px-5 py-3 font-mono tabular-nums font-semibold text-slate-900">
                      {cfg.level}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className="inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold"
                        style={{
                          backgroundColor: cfg.badgeBg,
                          color: cfg.badgeText,
                        }}
                      >
                        {cfg.colour}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {cfg.meaning}
                    </td>
                    <td className="px-5 py-3 font-mono tabular-nums text-slate-800">
                      {cfg.seeWithin}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-700">
                      Badge {cfg.badgeBg} / Card {cfg.cardBg}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Illnesses that need immediate attention */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Illnesses That Need Immediate Attention
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Teaching summary of warning signs and first attention actions. A clinician must verify against approved hospital protocol before real clinical use.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setSignFilter('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                signFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All (13)
            </button>
            <button
              type="button"
              onClick={() => setSignFilter('red')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                signFilter === 'red' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Red Immediate (6)
            </button>
            <button
              type="button"
              onClick={() => setSignFilter('orange')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                signFilter === 'orange' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Orange Urgent (7)
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
              <tr>
                <th className="text-left font-medium px-5 py-2.5">Condition</th>
                <th className="text-left font-medium px-5 py-2.5">Level</th>
                <th className="text-left font-medium px-5 py-2.5">Warning Signs</th>
                <th className="text-left font-medium px-5 py-2.5">First Attention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredSigns.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-semibold text-slate-900 whitespace-nowrap">
                    {item.condition}
                  </td>
                  <td className="px-5 py-3 text-xs font-medium text-slate-800 whitespace-nowrap">
                    {item.levelLabel}
                  </td>
                  <td className="px-5 py-3 text-slate-700">{item.warningSigns}</td>
                  <td className="px-5 py-3 text-slate-800">{item.firstAttention}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* NEWS2 Scoring Matrix */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            National Early Warning Score (NEWS2 — Scale 1)
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Add 2 points for supplemental oxygen and 3 points for new confusion or not being fully alert. Note: NEWS2 Scale 2 for hypercapnic respiratory failure is not included in this prototype.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
              <tr>
                <th className="text-left font-semibold px-4 py-2.5">Vital Sign</th>
                <th className="text-center font-semibold px-3 py-2.5 bg-red-50 text-red-900">3 pts</th>
                <th className="text-center font-semibold px-3 py-2.5 bg-amber-50 text-amber-900">2 pts</th>
                <th className="text-center font-semibold px-3 py-2.5 bg-yellow-50 text-yellow-900">1 pt</th>
                <th className="text-center font-semibold px-3 py-2.5 bg-emerald-50 text-emerald-900">0 pts</th>
                <th className="text-center font-semibold px-3 py-2.5 bg-yellow-50 text-yellow-900">1 pt</th>
                <th className="text-center font-semibold px-3 py-2.5 bg-amber-50 text-amber-900">2 pts</th>
                <th className="text-center font-semibold px-3 py-2.5 bg-red-50 text-red-900">3 pts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
              {NEWS2_ROWS.map((row) => (
                <tr key={row.parameter}>
                  <td className="px-4 py-2.5 font-sans font-medium text-slate-900">
                    {row.parameter}
                  </td>
                  {row.cols.map((cell, i) => (
                    <td key={i} className="px-3 py-2.5 text-center text-slate-800">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
