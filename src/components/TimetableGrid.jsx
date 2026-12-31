import React from 'react';

const CLASS_STYLES = {
  'SY-A': {
    dot:   'bg-indigo-400',
    badge: 'text-indigo-200 bg-indigo-500/15 border-indigo-500/30',
    glow:  'shadow-indigo-500/10',
  },
  'SY-B': {
    dot:   'bg-violet-400',
    badge: 'text-violet-200 bg-violet-500/15 border-violet-500/30',
    glow:  'shadow-violet-500/10',
  },
};

const SLOT_LABELS = {
  '10-11': { label: '10:00', end: '11:00' },
  '11-12': { label: '11:00', end: '12:00' },
  '12-1':  { label: '12:00', end: '01:00' },
};

function SubjectBadge({ isLab }) {
  if (isLab) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-300 bg-purple-500/15 border border-purple-500/30 rounded-full px-2 py-0.5 uppercase tracking-wide">
        <span className="w-1 h-1 rounded-full bg-purple-400" />
        Lab
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-300 bg-blue-500/15 border border-blue-500/30 rounded-full px-2 py-0.5 uppercase tracking-wide">
      <span className="w-1 h-1 rounded-full bg-blue-400" />
      Theory
    </span>
  );
}

function FacultyChip({ name }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-slate-300 bg-slate-800/80 border border-slate-700/60 rounded-md px-2 py-0.5">
      <svg className="w-3 h-3 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
      {name}
    </span>
  );
}

function RoomChip({ room, isLab }) {
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-mono rounded-md px-2 py-0.5 border ${
      isLab
        ? 'text-purple-300 bg-purple-500/10 border-purple-500/20'
        : 'text-slate-300 bg-slate-800/60 border-slate-700/50'
    }`}>
      <svg className="w-3 h-3 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
      {room}
    </span>
  );
}

function DeltaBadge({ label, oldVal, newVal }) {
  if (oldVal === newVal) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] bg-slate-900 border border-amber-500/30 rounded-full px-2 py-0.5">
      <span className="text-slate-500 line-through">{oldVal}</span>
      <svg className="w-2.5 h-2.5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
      <span className="text-amber-300 font-semibold">{newVal}</span>
    </span>
  );
}

export default function TimetableGrid({ timetable, originalTimetable }) {
  const slots = ['10-11', '11-12', '12-1'];

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-800/80 glass animate-fadein">
      {/* Table header */}
      <div className="grid grid-cols-[90px_1fr_1fr_1fr_1fr] gap-0 bg-slate-900/90 border-b border-slate-800">
        {['Time', 'Class', 'Subject', 'Faculty', 'Room'].map(h => (
          <div key={h} className="px-3 py-2.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest first:pl-4">
            {h}
          </div>
        ))}
      </div>

      {/* Rows */}
      <div className="divide-y divide-slate-800/50">
        {slots.map((slot) => {
          const entries = timetable.filter(e => e.time === slot);
          const { label, end } = SLOT_LABELS[slot];

          if (entries.length === 0) {
            return (
              <div key={slot} className="grid grid-cols-[90px_1fr] gap-0 py-3 px-4 opacity-40">
                <SlotTimeCell label={label} end={end} />
                <span className="text-xs text-slate-600 italic self-center">— no classes —</span>
              </div>
            );
          }

          return entries.map((entry) => {
            const orig = originalTimetable.find(o => o.id === entry.id);
            const changed = orig && (
              orig.faculty !== entry.faculty ||
              orig.room    !== entry.room    ||
              orig.time    !== entry.time
            );
            const styles = CLASS_STYLES[entry.class] || CLASS_STYLES['SY-A'];

            return (
              <div
                key={entry.id}
                className={[
                  'grid grid-cols-[90px_1fr_1fr_1fr_1fr] gap-0 py-3 transition-all duration-300 group',
                  changed
                    ? 'bg-amber-500/[0.04] hover:bg-amber-500/[0.07]'
                    : 'hover:bg-slate-800/30',
                ].join(' ')}
                style={changed ? { borderLeft: '3px solid rgba(245,158,11,0.6)' } : { borderLeft: '3px solid transparent' }}
              >
                {/* Time */}
                <SlotTimeCell label={label} end={end} changed={changed} />

                {/* Class badge */}
                <div className="px-3 self-center">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-bold border rounded-full px-2.5 py-1 shadow-sm ${styles.badge} ${styles.glow}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} />
                    {entry.class}
                  </span>
                </div>

                {/* Subject */}
                <div className="px-3 self-center space-y-1">
                  <p className="text-sm font-semibold text-slate-100 leading-tight">{entry.subject}</p>
                  <SubjectBadge isLab={entry.isLab} />
                </div>

                {/* Faculty */}
                <div className="px-3 self-center space-y-1">
                  <FacultyChip name={entry.faculty} />
                  {changed && orig.faculty !== entry.faculty && (
                    <DeltaBadge label="faculty" oldVal={orig.faculty} newVal={entry.faculty} />
                  )}
                </div>

                {/* Room */}
                <div className="px-3 self-center space-y-1">
                  <RoomChip room={entry.room} isLab={entry.isLab} />
                  {changed && orig.room !== entry.room && (
                    <DeltaBadge label="room" oldVal={orig.room} newVal={entry.room} />
                  )}
                  {changed && orig.time !== entry.time && (
                    <DeltaBadge label="slot" oldVal={orig.time} newVal={entry.time} />
                  )}
                  {changed && (
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-300 bg-amber-400/10 border border-amber-400/25 rounded-full px-2 py-0.5 uppercase tracking-widest">
                      <span className="w-1 h-1 rounded-full bg-amber-400 animate-pulse" />
                      Updated
                    </span>
                  )}
                </div>
              </div>
            );
          });
        })}
      </div>
    </div>
  );
}

function SlotTimeCell({ label, end, changed }) {
  return (
    <div className="pl-4 pr-2 self-center">
      <div className={`inline-flex flex-col rounded-lg px-2 py-1.5 border text-center min-w-[72px] ${
        changed
          ? 'bg-amber-500/10 border-amber-500/25 text-amber-300'
          : 'bg-slate-800/70 border-slate-700/50 text-slate-300'
      }`}>
        <span className="text-xs font-bold font-mono leading-tight">{label}</span>
        <span className="text-[9px] opacity-60 font-mono">{end}</span>
      </div>
    </div>
  );
}
