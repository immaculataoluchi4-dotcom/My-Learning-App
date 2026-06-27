# Personal Learning & Mastery System (PLMS)

A professional-grade, custom-designed, off-line first personal learning and syllabus tracking workspace. This full-stack application provides a beautiful, Apple-quality, and Linear-inspired UX/UI to manage, schedule, and track study milestones across **Communication**, **Financial Literacy**, and **Product Design** tracks.

---

## 🌟 Core Features

- **Interactive System Dashboard**: Complete daily routines check-ins, study progress meters, quick scratch notes pads, motivational quotes, and automated UTC clocks.
- **30-Day Communication Challenge**: Daily study objectives, speech recording prompts, reading trackers, TED Talk summaries logging, and active reflection question checklists.
- **30-Day Financial Literacy Challenge**: Daily core finance tutorials, financial "Word of the Day" terms definition ledger, needs vs wants expense logs trackers, and savings goal progress meters.
- **AI-Powered Product Design Planner**: Drag-and-drop or copy-paste core syllabus PDFs, text, or guides. Leverage Google Gemini AI to analyze, decompose goals, map Figma-hybrid study days, and schedule custom syllabus tasks automatically.
- **Interactive Notes Board**: Folder organization structures, full Markdown support, live draft side-by-side previews, tags search filters, and note pinning controls.
- **Chronological Reflection Journals**: Mood-tracking check-ins, study wins logging, mistake patterns recognition, and general observations check-ins.
- **Gamified Achievements**: Level progression formulas, automatic milestones badges, and reward XP bonuses.
- **Grounded Smart AI Assistant**: Text companion powered by Google Gemini, grounded directly on your actual personal study notes, journal check-ins, and completed study schedules.
- **Dynamic Rebranding**: Change the name of your learning system anytime from the Settings panel without modifying a single line of code.
- **Local JSON Backup & Restore**: Download complete backups of your entire progress database as a single JSON file and restore it on any machine with one click.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons, Canvas Confetti.
- **Backend**: Node.js, Express.js (custom server routing), Vite Middleware (for hot module asset reloading in development).
- **Compilation & Bundling**: Esbuild (for standalone server-side compilation), Vite (for lightning-fast Client-side production builds).
- **Database**: Local JSON persistence (`db.json`) synchronized in real-time between Client-side states and Server-side endpoints.
- **AI Core**: Google GenAI SDK (`@google/genai` TypeScript Module).

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **NPM** (v9 or higher)

### 2. Configure Environment Variables
Create a `.env` file at the root of the project (refer to `.env.example`):
```env
# Google Gemini API Key - Required for Document Analysis & Grounded Chat Assistant
GEMINI_API_KEY="YOUR_ACTUAL_GEMINI_API_KEY"
```

### 3. Installation
Install all required dependencies:
```bash
npm install
```

### 4. Running the Application in Development Mode
Launch both the Express backend and Vite frontend concurrently on port **3000**:
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:3000` to interact with your learning system.

### 5. Compiling for Production
Compile and bundle both the client and server:
```bash
npm run build
```
Start the production server:
```bash
npm run start
```

---

## 🗄️ Database Backup & Recovery

All learning data, note sheets, speaking records, financial logs, and system streaks are saved securely inside `db.json`. 

- **To Backup**: Go to the **Settings** view and click **Download DB Backup File**. This will download a structured JSON backup.
- **To Restore**: Click **Upload & Restore Backup** and select your backup JSON file. Your system will immediately synchronize, update the sidebar, and reload all completed schedules in real-time.
