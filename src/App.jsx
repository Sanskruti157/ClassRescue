import React, { useState, useCallback } from 'react';
import { INITIAL_TIMETABLE } from './data/timetable.js';
import { parseDisruption } from './api/gemini.js';
import { solve } from './solver/solver.js';
import Header from './components/Header.jsx';
import TimetableGrid from './components/TimetableGrid.jsx';
import DisruptionInput from './components/DisruptionInput.jsx';
import ResultPanel from './components/ResultPanel.jsx';
import HistoryLog from './components/HistoryLog.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';

function getTimestamp() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function App() {
  const [timetable, setTimetable] = useState(INITIAL_TIMETABLE.map(e => ({ ...e })));
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  /**
   * Cumulative state: tracks ALL unavailable faculty/rooms across the session
   * so second disruptions build on the first.
   * Shape: { unavailableFaculty: { name: Set<slot> }, unavailableRooms: { name: Set<slot> } }
   */
  const [cumulativeState, setCumulativeState] = useState({
    unavailableFaculty: {},
    unavailableRooms:   {},
  });

  const handleReset = useCallback(() => {
    setTimetable(INITIAL_TIMETABLE.map(e => ({ ...e })));
    setResult(null);
    setHistory([]);
    setCumulativeState({ unavailableFaculty: {}, unavailableRooms: {} });
  }, []);

  const handleDisruption = useCallback(async (message) => {
    setLoading(true);
    setResult(null);

    let parsed;
    try {
      parsed = await parseDisruption(message);
    } catch (err) {
      const errorResult = { type: 'error', data: { message: err.message } };
      setResult(errorResult);
      setHistory(h => [...h, { type: 'error', message, data: { message: err.message }, timestamp: getTimestamp() }]);
      setLoading(false);
      return;
    }

    // Ambiguous — just show the clarifying question
    if (parsed.unclear) {
      const clarifyResult = { type: 'clarify', data: { clarifyingQuestion: parsed.clarifyingQuestion } };
      setResult(clarifyResult);
      setHistory(h => [...h, { type: 'clarify', message, data: { clarifyingQuestion: parsed.clarifyingQuestion }, timestamp: getTimestamp() }]);
      setLoading(false);
      return;
    }

    // Build updated cumulative state
    const newCumulative = {
      unavailableFaculty: { ...cumulativeState.unavailableFaculty },
      unavailableRooms:   { ...cumulativeState.unavailableRooms },
    };

    if (parsed.disruptionType === 'faculty_unavailable' && parsed.target && parsed.affectedSlots?.length > 0) {
      const existing = newCumulative.unavailableFaculty[parsed.target] || new Set();
      parsed.affectedSlots.forEach(s => existing.add(s));
      newCumulative.unavailableFaculty[parsed.target] = existing;
    }

    if (parsed.disruptionType === 'room_unavailable' && parsed.target && parsed.affectedSlots?.length > 0) {
      const existing = newCumulative.unavailableRooms[parsed.target] || new Set();
      parsed.affectedSlots.forEach(s => existing.add(s));
      newCumulative.unavailableRooms[parsed.target] = existing;
    }

    // Run deterministic solver on CURRENT timetable (not original)
    const solveResult = solve(timetable, parsed, newCumulative);

    const solveResultPayload = {
      type: 'solve',
      data: {
        fixes:    solveResult.fixes,
        failures: solveResult.failures,
        clashes:  solveResult.clashes,
        message:  solveResult.message,
      },
    };

    setResult(solveResultPayload);
    setHistory(h => [...h, { ...solveResultPayload, message, timestamp: getTimestamp() }]);

    // Only update timetable and cumulative state if no clashes
    if (solveResult.clashes.length === 0) {
      setTimetable(solveResult.newTimetable);
      setCumulativeState(newCumulative);
    }

    setLoading(false);
  }, [timetable, cumulativeState]);

  // Count modified entries for the badge
  const modifiedCount = timetable.filter(e => {
    const orig = INITIAL_TIMETABLE.find(o => o.id === e.id);
    return orig && (orig.faculty !== e.faculty || orig.room !== e.room || orig.time !== e.time);
  }).length;

  return (
    <div className="min-h-screen bg-slate-950">
      <Header
        onReset={handleReset}
        modifiedCount={modifiedCount}
        disruptionCount={history.filter(h => h.type === 'solve').length}
        hasConflict={result?.type === 'solve' && result?.data?.clashes?.length > 0}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* Page title row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Today's Timetable</h2>
            <p className="text-sm text-slate-400 mt-1">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          {modifiedCount > 0 && (
            <div className="inline-flex items-center gap-2 text-sm bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-xl px-4 py-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span className="font-semibold">{modifiedCount}</span> slot{modifiedCount !== 1 ? 's' : ''} modified
            </div>
          )}
        </div>

        {/* Two-column layout on wide screens */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

          {/* Left: timetable (wider) */}
          <div className="xl:col-span-3 space-y-4">
            <TimetableGrid
              timetable={timetable}
              originalTimetable={INITIAL_TIMETABLE}
            />

            {/* Stats strip */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Total Classes', value: timetable.length, color: 'text-indigo-400' },
                { label: 'Modified', value: modifiedCount, color: 'text-amber-400' },
                { label: 'Disruptions', value: history.filter(h => h.type === 'solve').length, color: 'text-violet-400' },
              ].map(stat => (
                <div key={stat.label} className="rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-center">
                  <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>

            <HistoryLog history={history} />
          </div>

          {/* Right: controls */}
          <div className="xl:col-span-2 space-y-4">
            <DisruptionInput onSubmit={handleDisruption} loading={loading} />
            {result && <ResultPanel result={result} />}
            <SettingsPanel />
          </div>
        </div>
      </main>
    </div>
  );
}
