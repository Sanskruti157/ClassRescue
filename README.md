<<<<<<< HEAD
# ClassRescue 🏫

A live timetable coordination dashboard for college coordinators. Built with React + Vite + Tailwind CSS and powered by the Gemini AI API for natural-language disruption parsing.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Add your Gemini API key
cp .env.example .env
# Edit .env and set VITE_GEMINI_API_KEY=your_key_here

# 3. Start dev server
npm run dev
```

Get a free Gemini API key at https://aistudio.google.com/app/apikey

## Features

- **Live timetable grid** with color-coded classes and "Updated" badges on changed cells
- **Natural language input** — type disruptions like "Patil sir is on leave after 11"
- **Gemini AI parsing** — converts plain English to structured JSON disruption data
- **Deterministic solver** — always starts from the current (not original) timetable, so multiple disruptions stack correctly
- **Clash verification** — explicitly checks faculty / class / room conflicts before committing any change
- **WhatsApp notice generator** — one-click copy of a student-ready notice
- **Disruption history log** — collapsible log of all events with timestamps
- **Reset button** — reverts everything to the original timetable

## Architecture

```
src/
├── api/gemini.js          # Gemini API call + prompt
├── data/timetable.js      # Preloaded timetable + free slot registry
├── solver/
│   ├── solver.js          # Deterministic fix engine
│   └── clashChecker.js    # Clash verification
└── components/
    ├── Header.jsx
    ├── TimetableGrid.jsx
    ├── DisruptionInput.jsx
    ├── ResultPanel.jsx
    ├── HistoryLog.jsx
    └── SettingsPanel.jsx
```

## Demo Scenarios

1. `"Patil sir is on leave after 11"` → Deshmukh replaces Patil for SY-B DSA at 11-12
2. `"Lab 2 PCs are down today"` → DBMS Lab moves to Lab 1 (12-1) or falls back
3. `"Patil sir is absent today"` → Fixes both SY-A (10-11) and SY-B (11-12) DSA classes
=======
# ClassRescue
ClassRescue – A smart classroom assistance platform designed to help students and faculty manage classroom activities, access resources, and improve academic coordination.
>>>>>>> 8d98d43ba1fa9f9cfd8b72c0630c6ea4eb4e34d4
