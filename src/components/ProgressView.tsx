/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  Sparkles,
  ClipboardList,
  Clock,
  Flame,
  Award,
  BookOpen,
  Volume2,
  TrendingUp,
  Layers,
} from "lucide-react";
import { DbSchema } from "../types.js";

interface ProgressViewProps {
  db: DbSchema;
}

export default function ProgressView({ db }: ProgressViewProps) {
  const commCompleted = db.commDays.filter((d) => d.completed).length;
  const commPercent = Math.round((commCompleted / 30) * 100);

  const financeCompleted = db.financeDays.filter((d) => d.completed).length;
  const finPercent = Math.round((financeCompleted / 30) * 100);

  const designCompleted = db.designConcepts.filter((c) => c.completed).length;
  const designPercent = Math.round((designCompleted / 63) * 100);

  // Overall completion
  const overallCompleted = Math.round((commPercent + finPercent + designPercent) / 3);

  // Calculate mock hours studied dynamically
  const hoursStudied = Math.round(
    commCompleted * 0.5 + financeCompleted * 0.4 + designCompleted * 0.8 + db.notes.length * 0.1 + db.journalEntries.length * 0.2
  );

  // Activity Heatmap: Generate grid cells for the last 6 weeks (42 days)
  const heatmapDays = [];
  const today = new Date();
  
  // We can populate days backward from today
  for (let i = 41; i >= 0; i--) {
    const currentDay = new Date(today);
    currentDay.setDate(today.getDate() - i);
    const dateStr = currentDay.toISOString().split("T")[0];

    // Check if any completions, notes, or journals were saved on this day
    const hasComm = db.commDays.some((d) => d.completed && d.reflectionAnswers && d.reflectionAnswers.length > 0);
    const hasFinance = db.financeDays.some((d) => d.completed && d.journalEntry);
    const hasNote = db.notes.some((n) => n.createdAt.startsWith(dateStr));
    const hasJournal = db.journalEntries.some((j) => j.date === dateStr);

    let level = 0;
    if (hasComm || hasFinance) level += 2;
    if (hasNote) level += 1;
    if (hasJournal) level += 1;
    level = Math.min(4, level); // max 4 intensity

    heatmapDays.push({
      date: dateStr,
      dayNum: currentDay.getDate(),
      weekday: currentDay.toLocaleDateString(undefined, { weekday: "short" }),
      level,
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fade-in" id="progress-container">
      {/* Page Header */}
      <div>
        <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">Learning Analytics</span>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-1">Study Dashboard & Progress Tracking</h1>
        <p className="text-sm text-gray-500 mt-2 max-w-2xl">
          Review dynamic stats, study hours, streak calendars, and overall performance ratios.
        </p>
      </div>

      {/* Grid: 4 Core Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Total Study Hours</span>
            <h3 className="text-2xl font-black text-gray-900 mt-1">{hoursStudied} Hours</h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Clock size={20} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Streak Counter</span>
            <h3 className="text-2xl font-black text-orange-500 mt-1">{db.streak} Days</h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center">
            <Flame size={20} className="fill-orange-100 text-orange-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Badges Unlocked</span>
            <h3 className="text-2xl font-black text-yellow-500 mt-1">
              {db.achievements.filter((a) => a.unlocked).length} / {db.achievements.length}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-yellow-50 text-yellow-500 flex items-center justify-center">
            <Award size={20} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">System Rank</span>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">Level {db.level}</h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Sparkles size={20} />
          </div>
        </div>
      </div>

      {/* Main progress graphs & heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Channel breakdowns & Custom SVGs (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Custom SVG Bar Chart */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-gray-50">
              <h3 className="text-base font-bold text-gray-900">Track Mastery Ratios</h3>
              <span className="text-xs text-gray-400 font-bold uppercase">System-wide summary</span>
            </div>

            {/* Custom SVG rendering bar heights */}
            <div className="relative h-64 w-full flex items-end justify-around pt-6 pb-2 px-4">
              {/* Communication Bar */}
              <div className="flex flex-col items-center space-y-3 w-1/4">
                <div className="relative w-12 bg-gray-50 rounded-t-xl h-44 overflow-hidden flex items-end justify-center">
                  <div
                    className="w-full bg-amber-500 rounded-t-lg transition-all duration-500"
                    style={{ height: `${commPercent}%` }}
                  />
                  <span className="absolute bottom-2 font-black text-xs text-white drop-shadow-sm">{commPercent}%</span>
                </div>
                <div className="text-center">
                  <span className="text-xs font-bold text-gray-800 block">Communication</span>
                  <span className="text-[10px] text-gray-400 font-medium">Day {commCompleted}/30</span>
                </div>
              </div>

              {/* Finance Bar */}
              <div className="flex flex-col items-center space-y-3 w-1/4">
                <div className="relative w-12 bg-gray-50 rounded-t-xl h-44 overflow-hidden flex items-end justify-center">
                  <div
                    className="w-full bg-emerald-500 rounded-t-lg transition-all duration-500"
                    style={{ height: `${finPercent}%` }}
                  />
                  <span className="absolute bottom-2 font-black text-xs text-white drop-shadow-sm">{finPercent}%</span>
                </div>
                <div className="text-center">
                  <span className="text-xs font-bold text-gray-800 block">Financial Literacy</span>
                  <span className="text-[10px] text-gray-400 font-medium">Day {financeCompleted}/30</span>
                </div>
              </div>

              {/* Design Bar */}
              <div className="flex flex-col items-center space-y-3 w-1/4">
                <div className="relative w-12 bg-gray-50 rounded-t-xl h-44 overflow-hidden flex items-end justify-center">
                  <div
                    className="w-full bg-purple-500 rounded-t-lg transition-all duration-500"
                    style={{ height: `${designPercent}%` }}
                  />
                  <span className="absolute bottom-2 font-black text-xs text-white drop-shadow-sm">{designPercent}%</span>
                </div>
                <div className="text-center">
                  <span className="text-xs font-bold text-gray-800 block">Product Design</span>
                  <span className="text-[10px] text-gray-400 font-medium">{designCompleted}/63 concepts</span>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Heatmap Grid */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-gray-900">Study Consistency Heatmap</h3>
              <p className="text-xs text-gray-400 mt-0.5">Your personal learning contributions over the past 42 days (similar to GitHub).</p>
            </div>

            {/* Heatmap Cell Grid */}
            <div className="grid grid-cols-7 gap-2" id="progress-heatmap-grid">
              {heatmapDays.map((day, i) => (
                <div
                  key={i}
                  className={`h-11 rounded-xl flex flex-col items-center justify-center border text-[10px] font-bold transition-all relative group ${
                    day.level === 0
                      ? "bg-gray-50/50 border-gray-100 text-gray-400"
                      : day.level === 1
                      ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                      : day.level === 2
                      ? "bg-emerald-100 border-emerald-200 text-emerald-700"
                      : day.level === 3
                      ? "bg-emerald-300 border-emerald-300 text-emerald-800"
                      : "bg-emerald-500 border-emerald-500 text-white shadow-xs"
                  }`}
                >
                  <span>{day.dayNum}</span>
                  <span className="text-[8px] opacity-60 font-medium mt-0.5">{day.weekday}</span>
                  
                  {/* Hover tooltip displaying date and study intensity */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-900 text-white text-[9px] px-2 py-1 rounded shadow-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                    {day.date}: {day.level > 0 ? `${day.level * 2} sessions logged` : "No logs recorded"}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end space-x-1.5 text-[10px] text-gray-400">
              <span>Less</span>
              <div className="w-3.5 h-3.5 rounded-sm bg-gray-50 border border-gray-100" />
              <div className="w-3.5 h-3.5 rounded-sm bg-emerald-50 border border-emerald-100" />
              <div className="w-3.5 h-3.5 rounded-sm bg-emerald-200 border border-emerald-200" />
              <div className="w-3.5 h-3.5 rounded-sm bg-emerald-300 border border-emerald-300" />
              <div className="w-3.5 h-3.5 rounded-sm bg-emerald-500 border border-emerald-500" />
              <span>More</span>
            </div>
          </div>

        </div>

        {/* Right Col: Overall progress metrics & history stats (1/3 width) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-5">
            <h3 className="text-sm font-bold text-gray-900">Total System Breakdown</h3>

            <div className="space-y-4">
              {/* Overall Circular Ratio */}
              <div className="flex flex-col items-center justify-center py-4 space-y-3 border-b border-gray-50">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  {/* SVG background circle and progress arc */}
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="54"
                      className="text-gray-100 stroke-current"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="54"
                      className="text-indigo-600 stroke-current transition-all duration-1000"
                      strokeWidth="8"
                      strokeDasharray={`${2 * Math.PI * 54}`}
                      strokeDashoffset={`${2 * Math.PI * 54 * (1 - overallCompleted / 100)}`}
                      fill="transparent"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-2xl font-black text-gray-900 block">{overallCompleted}%</span>
                    <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider">Average</span>
                  </div>
                </div>
                <div className="text-center">
                  <span className="text-xs font-bold text-gray-800">Completed Syllabus Rate</span>
                  <p className="text-[10px] text-gray-400 mt-0.5">Average completion across 3 study modules</p>
                </div>
              </div>

              {/* Sub track rates details */}
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-gray-700">Communication Challenge</span>
                    <span className="text-amber-600">{commPercent}%</span>
                  </div>
                  <div className="w-full bg-gray-50 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${commPercent}%` }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-gray-700">Financial Literacy</span>
                    <span className="text-emerald-600">{finPercent}%</span>
                  </div>
                  <div className="w-full bg-gray-50 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${finPercent}%` }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-gray-700">Product Design</span>
                    <span className="text-purple-600">{designPercent}%</span>
                  </div>
                  <div className="w-full bg-gray-50 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-purple-50 h-full rounded-full" style={{ width: `${designPercent}%` }} />
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
