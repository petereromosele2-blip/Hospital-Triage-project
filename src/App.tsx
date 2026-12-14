import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Search, ShieldAlert, Users } from 'lucide-react';
import {
  TRIAGE_LEVELS,
  evaluatePatientTriage,
  sortPatientsByPriority,
  type AiNextCheckAdvice,
  type PatientRecord,
  type TriageLevelNumber,
  type TriageOutcomeStatus,
} from './triage/rules';
import { buildSamplePatients } from './triage/samplePatients';
import { LevelBadge, getCardSurfaceColors } from './components/LevelBadge';
import { PatientIntakeForm } from './components/PatientIntakeForm';
import { PatientInspector } from './components/PatientInspector';
import { ProtocolGuide } from './components/ProtocolGuide';
import { RuleTestsView } from './components/RuleTestsView';

type ActiveView = 'queue' | 'intake' | 'guide' | 'tests';
type QueueFilter = 'all' | TriageOutcomeStatus | 'seen';

export default function App() {
  const [patients, setPatients] = useState<PatientRecord[]>(() =>
    buildSamplePatients('all')
  );
  const [activeView, setActiveView] = useState<ActiveView>('queue');
  const [selectedId, setSelectedId] = useState<string | null>(() => null);
  const [editingPatient, setEditingPatient] = useState<PatientRecord | null>(null);
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const sortedWaiting = useMemo(() => {
    const waiting = patients.filter((p) => !p.seenAt);
    return sortPatientsByPriority(waiting);
  }, [patients]);

  const seenPatients = useMemo(() => {
    return [...patients.filter((p) => Boolean(p.seenAt))].sort(
      (a, b) => (b.seenAt ?? 0) - (a.seenAt ?? 0)
    );
  }, [patients]);

  const counts = useMemo(() => {
    const c: Record<TriageOutcomeStatus, number> = {
      Red: 0,
      Orange: 0,
      Yellow: 0,
      Green: 0,
      Blue: 0,
      'Needs vital signs': 0,
    };
    for (const p of sortedWaiting) {
      const ev = evaluatePatientTriage(p);
      c[ev.status] += 1;
    }
    return c;
  }, [sortedWaiting]);

  const displayedPatients = useMemo(() => {
    const base = filter === 'seen' ? seenPatients : sortedWaiting;
    const q = searchQuery.trim().toLowerCase();
    return base.filter((p) => {
      if (filter !== 'all' && filter !== 'seen') {
        const ev = evaluatePatientTriage(p);
        if (ev.status !== filter) return false;
      }
      if (!q) return true;
      return (
        p.code.toLowerCase().includes(q) ||
        p.complaint.toLowerCase().includes(q) ||
        p.signs.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [filter, sortedWaiting, seenPatients, searchQuery]);

  const selectedPatient = useMemo(() => {
    if (selectedId) {
      const found = patients.find((p) => p.id === selectedId);
      if (found) return found;
    }
    return displayedPatients[0] ?? sortedWaiting[0] ?? null;
  }, [selectedId, patients, displayedPatients, sortedWaiting]);

  const nextCode = useMemo(() => {
    const maxNum = patients.reduce((max, p) => {
      const match = p.code.match(/\d+/);
      const num = match ? Number(match[0]) : 0;
      return Math.max(max, num);
    }, 20);
    return `P${String(maxNum + 1).padStart(3, '0')}`;
  }, [patients]);

  const handleLoadSamples = (mode: 'all' | 'quick' = 'all') => {
    const loaded = buildSamplePatients(mode);
    setPatients(loaded);
    const sorted = sortPatientsByPriority(loaded);
    setSelectedId(sorted[0]?.id ?? null);
    setFilter('all');
    setActiveView('queue');
  };

  const handleSavePatient = (
    data: Omit<PatientRecord, 'id' | 'arrivedAt' | 'aiAdvice'> & { id?: string }
  ) => {
    if (data.id) {
      setPatients((prev) =>
        prev.map((p) =>
          p.id === data.id
            ? {
                ...p,
                code: data.code,
                age: data.age,
                sex: data.sex,
                complaint: data.complaint,
                vitals: data.vitals,
                signs: data.signs,
                aiAdvice: null, // Reset stale AI notes when observations change
              }
            : p
        )
      );
      setSelectedId(data.id);
    } else {
      const newId = `PT-${Date.now()}`;
      const newRecord: PatientRecord = {
        id: newId,
        code: data.code,
        age: data.age,
        sex: data.sex,
        complaint: data.complaint,
        vitals: data.vitals,
        signs: data.signs,
        arrivedAt: Date.now(),
        manualEscalationLevel: null,
        seenAt: null,
        aiAdvice: null,
      };
      setPatients((prev) => [...prev, newRecord]);
      setSelectedId(newId);
    }
    setEditingPatient(null);
    setFilter('all');
    setActiveView('queue');
  };

  const handleEscalate = (
    patientId: string,
    level: TriageLevelNumber,
    note: string
  ) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              manualEscalationLevel: level,
              manualEscalationNote: note,
            }
          : p
      )
    );
  };

  const handleMarkSeen = (patientId: string) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? { ...p, seenAt: p.seenAt ? null : Date.now() }
          : p
      )
    );
  };

  const handleSaveAiAdvice = (patientId: string, advice: AiNextCheckAdvice) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, aiAdvice: advice } : p))
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Strict 3-zone Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => {
              setEditingPatient(null);
              setActiveView('queue');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            TriageDesk
          </button>

          {/* Zone 2: 4 single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => {
                setEditingPatient(null);
                setActiveView('queue');
              }}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'queue'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Triage Queue
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingPatient(null);
                setActiveView('intake');
              }}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'intake'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Add Patient
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingPatient(null);
                setActiveView('guide');
              }}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'guide'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Protocol Guide
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingPatient(null);
                setActiveView('tests');
              }}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'tests'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Rule Checks
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingPatient(null);
                setActiveView('intake');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Patient</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav Strip (under 15% viewport height) */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto">
        {(
          [
            ['queue', 'Queue'],
            ['intake', 'Add Patient'],
            ['guide', 'Protocol'],
            ['tests', 'Rule Checks'],
          ] as Array<[ActiveView, string]>
        ).map(([viewKey, label]) => (
          <button
            key={viewKey}
            type="button"
            onClick={() => {
              setEditingPatient(null);
              setActiveView(viewKey);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              activeView === viewKey
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Safety Limit Notice */}
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0" />
            <span>
              <strong className="font-semibold text-slate-800">Learning & demonstration prototype only.</strong>{' '}
              Not a tested medical device — use fictional patients only. Covers adults aged 16+ (excluding pregnancy). Fixed rules set the colour; AI suggests next checks only.
            </span>
          </div>
        </div>

        {activeView === 'intake' && (
          <PatientIntakeForm
            initialPatient={editingPatient}
            nextCode={nextCode}
            onSave={handleSavePatient}
            onCancel={() => {
              setEditingPatient(null);
              setActiveView('queue');
            }}
          />
        )}

        {activeView === 'guide' && <ProtocolGuide />}

        {activeView === 'tests' && <RuleTestsView />}

        {activeView === 'queue' && (
          <div className="space-y-4">
            {/* Workspace Toolbar & Urgency Filter Strip */}
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              {/* Interactive filter tabs */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <FilterTab
                  active={filter === 'all'}
                  onClick={() => setFilter('all')}
                  label={`Waiting (${sortedWaiting.length})`}
                />
                {([1, 2, 3, 4, 5] as TriageLevelNumber[]).map((lvl) => {
                  const cfg = TRIAGE_LEVELS[lvl];
                  return (
                    <FilterTab
                      key={lvl}
                      active={filter === cfg.colour}
                      onClick={() => setFilter(cfg.colour)}
                      label={`${lvl} · ${cfg.colour} (${counts[cfg.colour]})`}
                      swatchColor={cfg.badgeBg}
                    />
                  );
                })}
                <FilterTab
                  active={filter === 'Needs vital signs'}
                  onClick={() => setFilter('Needs vital signs')}
                  label={`Needs Vitals (${counts['Needs vital signs']})`}
                />
                <FilterTab
                  active={filter === 'seen'}
                  onClick={() => setFilter('seen')}
                  label={`Seen (${seenPatients.length})`}
                />
              </div>

              {/* Search & Sample Patient Controls */}
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
                <div className="relative flex-1 sm:w-48">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter code or complaint..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleLoadSamples('all')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Load Sample Patients</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadSamples('quick')}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  6-Colour Demo
                </button>
                {patients.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPatients([]);
                      setSelectedId(null);
                    }}
                    title="Clear queue"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            {/* Two-column Workspace Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left: Sorted Priority Queue */}
              <div className="lg:col-span-7 space-y-2.5">
                {displayedPatients.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3">
                    <p className="text-sm font-semibold text-slate-900">
                      {patients.length === 0
                        ? 'The triage queue is currently empty'
                        : 'No patients match the selected filter'}
                    </p>
                    <p className="text-xs text-slate-600 max-w-md mx-auto">
                      Load the 20 fictional sample patients (covering all five triage levels and missing-vital edge cases) or add a new fictional adult patient.
                    </p>
                    <div className="flex items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleLoadSamples('all')}
                        className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
                      >
                        Load Sample Patients (20)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPatient(null);
                          setActiveView('intake');
                        }}
                        className="px-4 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                      >
                        Add Fictional Patient
                      </button>
                    </div>
                  </div>
                ) : (
                  displayedPatients.map((patient, index) => {
                    const ev = evaluatePatientTriage(patient);
                    const surface = getCardSurfaceColors(ev);
                    const isSelected = selectedPatient?.id === patient.id;
                    const waitMinutes = Math.max(
                      0,
                      Math.round((Date.now() - patient.arrivedAt) / 60000)
                    );

                    return (
                      <button
                        key={patient.id}
                        type="button"
                        onClick={() => setSelectedId(patient.id)}
                        className={`w-full text-left rounded-xl border p-4 transition-all cursor-pointer ${
                          isSelected
                            ? 'ring-2 ring-slate-900 shadow-sm'
                            : 'hover:brightness-[0.98]'
                        }`}
                        style={{
                          backgroundColor: surface.backgroundColor,
                          borderColor: isSelected ? '#0f172a' : surface.borderColor,
                        }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <LevelBadge
                              level={ev.level}
                              status={ev.status}
                              showSeeWithin
                              compact
                            />
                            {patient.aiAdvice && (
                              <span className="text-xs font-medium text-slate-700">
                                · AI check ready
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap shrink-0">
                            #{index + 1} · {waitMinutes}m wait
                          </span>
                        </div>

                        <div className="mt-2.5 flex items-baseline justify-between gap-3">
                          <h3 className="text-sm font-bold text-slate-900 leading-snug">
                            {patient.complaint}
                          </h3>
                        </div>

                        {/* Unboxed metadata with typographic separators */}
                        <div className="mt-1 flex items-center gap-2 text-xs text-slate-700 font-mono tabular-nums flex-wrap">
                          <span className="font-semibold">{patient.code}</span>
                          <span aria-hidden="true">·</span>
                          <span>Age {patient.age}</span>
                          <span aria-hidden="true">·</span>
                          <span>{patient.sex}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {ev.scoreBreakdown.totalScore !== null
                              ? `NEWS2 ${ev.scoreBreakdown.totalScore}`
                              : `Missing ${ev.scoreBreakdown.missingVitals.length} vital${
                                  ev.scoreBreakdown.missingVitals.length === 1 ? '' : 's'
                                }`}
                          </span>
                        </div>

                        {/* Compact vitals strip */}
                        <div className="mt-2.5 pt-2 border-t border-black/10 grid grid-cols-3 sm:grid-cols-6 gap-2 text-[11px] font-mono tabular-nums text-slate-800">
                          <div>
                            <span className="text-slate-600">RR </span>
                            <span className="font-semibold">
                              {patient.vitals.rr ?? '—'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-600">SpO2 </span>
                            <span className="font-semibold">
                              {patient.vitals.spo2 !== null ? `${patient.vitals.spo2}%` : '—'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-600">BP </span>
                            <span className="font-semibold">
                              {patient.vitals.sbp ?? '—'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-600">HR </span>
                            <span className="font-semibold">
                              {patient.vitals.pulse ?? '—'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-600">Temp </span>
                            <span className="font-semibold">
                              {patient.vitals.temp !== null ? `${patient.vitals.temp}°` : '—'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-600">O2/Conf </span>
                            <span className="font-semibold">
                              {patient.vitals.oxygen ? 'O2' : 'Air'}
                              {patient.vitals.newConfusion ? '+C' : ''}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Right: Active Patient Inspector & Gemini AI Panel */}
              <div className="lg:col-span-5 lg:sticky lg:top-20">
                <PatientInspector
                  patient={selectedPatient}
                  onEditVitals={(pt) => {
                    setEditingPatient(pt);
                    setActiveView('intake');
                  }}
                  onEscalate={handleEscalate}
                  onMarkSeen={handleMarkSeen}
                  onSaveAiAdvice={handleSaveAiAdvice}
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function FilterTab({
  active,
  onClick,
  label,
  swatchColor,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  swatchColor?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
        active
          ? 'bg-slate-900 text-white'
          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
      }`}
    >
      {swatchColor && (
        <span
          className="w-2.5 h-2.5 rounded-sm shrink-0 border border-black/15"
          style={{ backgroundColor: swatchColor }}
        />
      )}
      <span>{label}</span>
    </button>
  );
}
