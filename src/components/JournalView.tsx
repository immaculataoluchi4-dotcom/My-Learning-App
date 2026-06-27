/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Smile,
  Zap,
  Coffee,
  Frown,
  Meh,
  Plus,
  Trash,
  CheckCircle2,
  Bookmark,
  Calendar,
} from "lucide-react";
import { DbSchema, JournalEntry } from "../types.js";

interface JournalViewProps {
  db: DbSchema;
  updateDb: (newDb: DbSchema) => void;
}

export default function JournalView({ db, updateDb }: JournalViewProps) {
  const [logType, setLogType] = useState<"daily" | "weekly" | "monthly">("daily");
  const [mood, setMood] = useState("motivated");

  // Inputs
  const [wins, setWins] = useState("");
  const [mistakes, setMistakes] = useState("");
  const [lessons, setLessons] = useState("");
  const [additional, setAdditional] = useState("");

  const handleSaveJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wins.trim() && !lessons.trim()) return;

    const newJournal: JournalEntry = {
      id: `journal_${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      type: logType,
      mood: mood as any,
      reflectionText: additional || "None.",
      wins: wins ? [wins] : [],
      mistakes: mistakes ? [mistakes] : [],
      lessons: lessons ? [lessons] : [],
      createdAt: new Date().toISOString(),
    };

    updateDb({
      ...db,
      journalEntries: [newJournal, ...db.journalEntries],
      xp: db.xp + 40,
      notifications: [
        {
          id: `notif_journ_${Date.now()}`,
          title: "Reflection Log Saved",
          message: `Saved ${logType} reflection notes. +40 XP awarded!`,
          type: "success",
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...db.notifications,
      ],
    });

    // Clear inputs
    setWins("");
    setMistakes("");
    setLessons("");
    setAdditional("");
  };

  const handleDeleteJournal = (id: string) => {
    const filtered = db.journalEntries.filter((j) => j.id !== id);
    updateDb({ ...db, journalEntries: filtered });
  };

  // Mood selections
  const moodsList = [
    { id: "motivated", label: "Motivated", icon: Zap, color: "text-amber-500 bg-amber-50" },
    { id: "happy", label: "Happy", icon: Smile, color: "text-emerald-500 bg-emerald-50" },
    { id: "calm", label: "Calm", icon: Coffee, color: "text-blue-500 bg-blue-50" },
    { id: "tired", label: "Tired", icon: Meh, color: "text-slate-500 bg-slate-50" },
    { id: "stressed", label: "Stressed", icon: Frown, color: "text-red-500 bg-red-50" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fade-in" id="journal-container">
      {/* Page Header */}
      <div>
        <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">Self Mastery Logs</span>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-1">Reflections & Habit Journals</h1>
        <p className="text-sm text-gray-500 mt-2 max-w-2xl">
          Conduct daily, weekly, or monthly check-ins. Keep track of learning wins, mistake patterns, lessons mastered, and observe emotional trends.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Reflection Draft Form (2/3 Width) */}
        <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-xs space-y-6">
          <form onSubmit={handleSaveJournal} className="space-y-6">
            
            {/* Log Type Selection Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-50">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-gray-400 uppercase">Reflection cycle:</span>
                <div className="flex bg-gray-50 rounded-xl p-0.5 border border-gray-100">
                  {["daily", "weekly", "monthly"].map((type) => (
                    <button
                      id={`journal-type-btn-${type}`}
                      key={type}
                      type="button"
                      onClick={() => setLogType(type as any)}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider transition-all ${
                        logType === type ? "bg-indigo-600 text-white" : "text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-xs text-indigo-600 font-bold bg-indigo-50 px-3 py-1 rounded-full flex items-center">
                <Calendar size={12} className="mr-1.5" />
                <span>Today: {new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</span>
              </div>
            </div>

            {/* Mood selector buttons */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-600 block">How is your emotional mindset state right now?</label>
              <div className="grid grid-cols-5 gap-2.5">
                {moodsList.map((m) => {
                  const MoodIcon = m.icon;
                  const isSelected = mood === m.id;
                  return (
                    <button
                      id={`journal-mood-btn-${m.id}`}
                      key={m.id}
                      type="button"
                      onClick={() => setMood(m.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${
                        isSelected
                          ? "bg-gray-900 border-gray-900 text-white shadow-md shadow-gray-200"
                          : "bg-white border-gray-100 text-gray-600 hover:border-gray-200"
                      }`}
                    >
                      <MoodIcon size={20} className={isSelected ? "text-white" : m.color.split(" ")[0]} />
                      <span className="text-[10px] font-bold mt-1.5">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Specific reflections textareas */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Today's Study Wins (What went right?)</label>
                <textarea
                  id="journal-wins-input"
                  placeholder="e.g., Completed design concepts 1 to 5. Spent zero dollars on wants today. Clearer speaking presentation."
                  value={wins}
                  onChange={(e) => setWins(e.target.value)}
                  className="w-full h-16 p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs text-gray-700 focus:bg-white focus:outline-hidden focus:border-indigo-100 transition-all"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Mistakes Made (Where did I struggle?)</label>
                <textarea
                  id="journal-mistakes-input"
                  placeholder="e.g., Spoke too quickly in recording. Used filler words. Postponed budget tracker upload."
                  value={mistakes}
                  onChange={(e) => setMistakes(e.target.value)}
                  className="w-full h-16 p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs text-gray-700 focus:bg-white focus:outline-hidden focus:border-indigo-100 transition-all"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Lessons Learned (Key Takeaways)</label>
                <textarea
                  id="journal-lessons-input"
                  placeholder="e.g., Budgeting means planning, not restriction. Speeding in speeches destroys clarity. Breathe and slow down."
                  value={lessons}
                  onChange={(e) => setLessons(e.target.value)}
                  className="w-full h-16 p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs text-gray-700 focus:bg-white focus:outline-hidden focus:border-indigo-100 transition-all"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Additional Observations (Optional)</label>
                <textarea
                  id="journal-additional-input"
                  placeholder="Any other comments, health details, sleep patterns, or environmental details..."
                  value={additional}
                  onChange={(e) => setAdditional(e.target.value)}
                  className="w-full h-16 p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs text-gray-700 focus:bg-white focus:outline-hidden focus:border-indigo-100 transition-all"
                />
              </div>
            </div>

            <button
              id="journal-save-log-btn"
              type="submit"
              className="w-full flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold py-3 rounded-xl shadow-md shadow-indigo-100 cursor-pointer"
            >
              <CheckCircle2 size={16} className="mr-2" />
              <span>Save Reflection Entry & Earn +40 XP</span>
            </button>
          </form>
        </div>

        {/* History / Logs stream (1/3 Width) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center justify-between">
              <span>Past Reflection Logs</span>
              <span className="text-xs bg-indigo-50 text-indigo-700 font-mono px-2 py-0.5 rounded-full font-bold">
                {db.journalEntries.length} Saved
              </span>
            </h3>

            <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1 scrollbar-thin">
              {db.journalEntries.length > 0 ? (
                db.journalEntries.map((j) => {
                  const matchedMood = moodsList.find((mo) => mo.id === j.mood) || moodsList[0];
                  const MoodIcon = matchedMood.icon;

                  return (
                    <div key={j.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100/50 space-y-3 relative group hover:border-gray-200 transition-all">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] font-black uppercase tracking-wider bg-white text-indigo-700 px-2.5 py-0.5 rounded-full shadow-2xs">
                            {j.type}
                          </span>
                          <span className="text-[10px] text-gray-400 font-mono font-medium">{j.date}</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <div className={`p-1 rounded-md bg-white ${matchedMood.color.split(" ")[0]}`}>
                            <MoodIcon size={12} />
                          </div>
                          <button
                            onClick={() => handleDeleteJournal(j.id)}
                            className="text-gray-300 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash size={12} />
                          </button>
                        </div>
                      </div>

                      <div className="text-xs space-y-1.5 text-gray-700">
                        <div>
                          <span className="font-extrabold text-gray-900 block text-[10px] uppercase text-gray-400">Wins</span>
                          <p className="leading-relaxed mt-0.5">{j.wins.join(", ")}</p>
                        </div>
                        <div>
                          <span className="font-extrabold text-gray-900 block text-[10px] uppercase text-gray-400">Lessons</span>
                          <p className="leading-relaxed mt-0.5">{j.lessons.join(", ")}</p>
                        </div>
                        {j.reflectionText && (
                          <div>
                            <span className="font-extrabold text-gray-900 block text-[10px] uppercase text-gray-400">Observation</span>
                            <p className="leading-relaxed mt-0.5 italic">{j.reflectionText}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-xs text-gray-400 italic">No reflection history logged yet. Draft your first log.</div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
