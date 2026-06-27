/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Sparkles,
  Flame,
  CheckCircle2,
  TrendingUp,
  Volume2,
  Layers,
  ArrowRight,
  BookOpen,
  Plus,
  HelpCircle,
  FileText,
  Calendar,
} from "lucide-react";
import { DbSchema, CommDay, FinanceDay, ProductDesignWeeklyPlanner } from "../types.js";

interface DashboardViewProps {
  db: DbSchema;
  setCurrentView: (view: string) => void;
  updateDb: (newDb: DbSchema) => void;
}

const MOTIVATIONAL_QUOTES = [
  { text: "Consistency beats intensity. Small daily practice is better than 3 hours once a week.", author: "Product Design Mastery" },
  { text: "Clear beats clever. Simple beats complicated. Practice beats theory.", author: "Oluchi's Guide" },
  { text: "The goal is not to impress people. The goal is to make people understand you.", author: "Communication Master Plan" },
  { text: "Doing well with money is more about behavior than analytical smarts.", author: "Psychology of Money" },
  { text: "Amateurs wait for inspiration. Professionals get to work every single day.", author: "Consistency Rule" },
];

export default function DashboardView({ db, setCurrentView, updateDb }: DashboardViewProps) {
  const [quickNote, setQuickNote] = useState("");
  const [activeQuoteIndex] = useState(() => Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length));

  const profile = db.settings.profile;

  // Calculate greetings based on time
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good Morning";
    if (hours < 17) return "Good Afternoon";
    return "Good Evening";
  };

  // Get current active days
  const activeCommDay = db.commDays.find((d) => !d.completed) || db.commDays[db.commDays.length - 1];
  const activeFinanceDay = db.financeDays.find((d) => !d.completed) || db.financeDays[db.financeDays.length - 1];
  
  // Find current design planner's active day.
  // We can match based on the day of the week, or the first incomplete day.
  const activePlanner = db.currentDesignPlanner;
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayName = daysOfWeek[new Date().getDay()];
  
  // Try to find the scheduled day for today, fallback to the first incomplete day
  const activeDesignDay = activePlanner
    ? activePlanner.schedule.find((d) => d.dayName === currentDayName) || activePlanner.schedule.find((d) => !d.completed) || activePlanner.schedule[0]
    : null;

  // Calculate overall statistics
  const commCompletedCount = db.commDays.filter((d) => d.completed).length;
  const commProgressPercent = Math.round((commCompletedCount / 30) * 100);

  const finCompletedCount = db.financeDays.filter((d) => d.completed).length;
  const finProgressPercent = Math.round((finCompletedCount / 30) * 100);

  // Design concepts progress
  const designConceptsCompleted = db.designConcepts.filter((c) => c.completed).length;
  const designProgressPercent = Math.round((designConceptsCompleted / 63) * 100);

  // Overall system average
  const overallProgress = Math.round((commProgressPercent + finProgressPercent + designProgressPercent) / 3);

  // Handles quick note adding
  const handleAddQuickNote = () => {
    if (!quickNote.trim()) return;
    const newNote = {
      id: `note_quick_${Date.now()}`,
      folderId: db.noteFolders[0]?.id || "folder-general",
      title: `Quick Note (${new Date().toLocaleDateString()})`,
      content: quickNote,
      tags: ["quick"],
      pinned: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updatedNotes = [newNote, ...db.notes];
    
    // Add XP reward for taking notes!
    const newXp = db.xp + 20;
    
    updateDb({
      ...db,
      notes: updatedNotes,
      xp: newXp,
      notifications: [
        {
          id: `notif_note_${Date.now()}`,
          title: "Quick Note Saved",
          message: "Note successfully saved and added under folders. +20 XP awarded!",
          type: "success",
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...db.notifications,
      ],
    });
    setQuickNote("");
  };

  // Toggle tasks inside Dashboard
  const handleToggleDesignTask = (taskIndex: number) => {
    if (!activePlanner || !activeDesignDay) return;
    
    const updatedSchedule = activePlanner.schedule.map((day) => {
      if (day.dayIndex === activeDesignDay.dayIndex) {
        const updatedTasks = day.tasks.map((task, idx) => {
          if (idx === taskIndex) {
            return { ...task, completed: !task.completed };
          }
          return task;
        });
        const isDayComplete = updatedTasks.every((t) => t.completed);
        return { ...day, tasks: updatedTasks, completed: isDayComplete };
      }
      return day;
    });

    const updatedPlanner: ProductDesignWeeklyPlanner = {
      ...activePlanner,
      schedule: updatedSchedule,
    };

    // Calculate XP reward
    const wasTaskCompleted = !activeDesignDay.tasks[taskIndex].completed;
    const xpReward = wasTaskCompleted ? 30 : -30;

    const updatedDb = {
      ...db,
      currentDesignPlanner: updatedPlanner,
      xp: db.xp + xpReward,
    };

    updateDb(updatedDb);
  };

  // Quick action: Complete today's Communication
  const handleCompleteComm = () => {
    if (!activeCommDay) return;
    const updatedDays = db.commDays.map((d) => {
      if (d.day === activeCommDay.day) {
        return { ...d, completed: true };
      }
      // unlock next day
      if (d.day === activeCommDay.day + 1) {
        return { ...d, unlocked: true };
      }
      return d;
    });

    // Award XP
    updateDb({
      ...db,
      commDays: updatedDays,
      xp: db.xp + 100,
    });
  };

  // Quick action: Complete today's Finance
  const handleCompleteFinance = () => {
    if (!activeFinanceDay) return;
    const updatedDays = db.financeDays.map((d) => {
      if (d.day === activeFinanceDay.day) {
        return { ...d, completed: true };
      }
      return d;
    });

    // Award XP
    updateDb({
      ...db,
      financeDays: updatedDays,
      xp: db.xp + 100,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fade-in" id="dashboard-container">
      {/* Dynamic Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-xs">
        <div>
          <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
            Today's System State
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight mt-1">
            {getGreeting()}, {profile.name}
          </h1>
          <p className="text-sm text-gray-500 mt-2 max-w-xl">
            Welcome back to your mastery logs. Keep the habit loop active today. Remember: Small, daily deliberate practice is unbeatable.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            id="dashboard-continue-learning-btn"
            onClick={() => {
              // Find first incomplete track and navigate
              if (activeDesignDay && !activeDesignDay.completed) {
                setCurrentView("design");
              } else if (activeCommDay && !activeCommDay.completed) {
                setCurrentView("communication");
              } else {
                setCurrentView("finance");
              }
            }}
            className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-md shadow-indigo-100 transition-all hover:translate-x-0.5 cursor-pointer"
          >
            <span>Continue Learning</span>
            <ArrowRight size={16} className="ml-2" />
          </button>
        </div>
      </div>

      {/* Bento Stats & Progress Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Overall System Progress Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Overall Progress</span>
              <Sparkles size={16} className="text-indigo-600 animate-pulse" />
            </div>
            <div className="flex items-baseline space-x-1 mt-4">
              <span className="text-3xl font-black text-gray-900">{overallProgress}%</span>
              <span className="text-xs text-gray-400 font-medium">completed</span>
            </div>
          </div>
          <div className="mt-6">
            <div className="w-full bg-gray-50 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-indigo-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Communication Status Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Communication</span>
              <Volume2 size={16} className="text-amber-500" />
            </div>
            <div className="flex items-baseline space-x-1 mt-4">
              <span className="text-3xl font-black text-gray-900">{commProgressPercent}%</span>
              <span className="text-xs text-gray-400 font-medium">Day {commCompletedCount}/30</span>
            </div>
          </div>
          <div className="mt-6">
            <div className="w-full bg-gray-50 h-2 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${commProgressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Finance Status Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Financial Literacy</span>
              <TrendingUp size={16} className="text-emerald-500" />
            </div>
            <div className="flex items-baseline space-x-1 mt-4">
              <span className="text-3xl font-black text-gray-900">{finProgressPercent}%</span>
              <span className="text-xs text-gray-400 font-medium">Day {finCompletedCount}/30</span>
            </div>
          </div>
          <div className="mt-6">
            <div className="w-full bg-gray-50 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${finProgressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Product Design Curriculum Progress */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Design Curriculum</span>
              <Layers size={16} className="text-purple-500" />
            </div>
            <div className="flex items-baseline space-x-1 mt-4">
              <span className="text-3xl font-black text-gray-900">{designProgressPercent}%</span>
              <span className="text-xs text-gray-400 font-medium">{designConceptsCompleted}/63 Concepts</span>
            </div>
          </div>
          <div className="mt-6">
            <div className="w-full bg-gray-50 h-2 rounded-full overflow-hidden">
              <div
                className="bg-purple-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${designProgressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Today's Checklist & Scheduled Tasks Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col - 2/3 Area for Day Tasks */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">Today's Study Action Deck</h2>
            <div className="flex items-center space-x-1 text-xs text-indigo-600 font-semibold bg-indigo-50 px-3 py-1 rounded-full">
              <Calendar size={12} />
              <span>{new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</span>
            </div>
          </div>

          <div className="space-y-4">
            {/* Communication Daily card */}
            {activeCommDay && (
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs hover:border-indigo-100 transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Volume2 size={20} />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">Day {activeCommDay.day} Communication Challenge</span>
                        {!activeCommDay.completed && (
                          <span className="text-[10px] bg-red-50 text-red-600 font-bold px-1.5 py-0.5 rounded-sm uppercase">Active</span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-gray-900 tracking-tight mt-1">
                        {activeCommDay.objective}
                      </h3>
                    </div>
                  </div>
                  {activeCommDay.completed ? (
                    <div className="flex items-center space-x-1.5 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-xs font-bold">
                      <CheckCircle2 size={14} className="fill-emerald-100" />
                      <span>Passed</span>
                    </div>
                  ) : (
                    <button
                      id="dashboard-complete-comm-btn"
                      onClick={handleCompleteComm}
                      className="text-xs bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold px-3 py-1.5 rounded-lg border border-gray-200 transition-all cursor-pointer"
                    >
                      Check off
                    </button>
                  )}
                </div>
                <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-100 text-sm space-y-2">
                  <div>
                    <span className="font-semibold text-gray-700">Practice speaking:</span>{" "}
                    <span className="text-gray-600">{activeCommDay.speakingTopic}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">Routine rule:</span>{" "}
                    <span className="text-gray-600">Read aloud for 5 mins, speak for 10 mins out loud, record a short version.</span>
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center text-xs text-gray-400">
                  <span>Est: {activeCommDay.estimatedStudyTime} mins</span>
                  <button onClick={() => setCurrentView("communication")} className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center">
                    <span>Open details</span>
                    <ArrowRight size={12} className="ml-1" />
                  </button>
                </div>
              </div>
            )}

            {/* Finance Daily Card */}
            {activeFinanceDay && (
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs hover:border-indigo-100 transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <TrendingUp size={20} />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Day {activeFinanceDay.day} Financial Literacy</span>
                        {!activeFinanceDay.completed && (
                          <span className="text-[10px] bg-red-50 text-red-600 font-bold px-1.5 py-0.5 rounded-sm uppercase">Active</span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-gray-900 tracking-tight mt-1">
                        Topic: {activeFinanceDay.topic}
                      </h3>
                    </div>
                  </div>
                  {activeFinanceDay.completed ? (
                    <div className="flex items-center space-x-1.5 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-xs font-bold">
                      <CheckCircle2 size={14} className="fill-emerald-100" />
                      <span>Passed</span>
                    </div>
                  ) : (
                    <button
                      id="dashboard-complete-finance-btn"
                      onClick={handleCompleteFinance}
                      className="text-xs bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold px-3 py-1.5 rounded-lg border border-gray-200 transition-all cursor-pointer"
                    >
                      Check off
                    </button>
                  )}
                </div>
                <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-100 text-sm space-y-2">
                  <div>
                    <span className="font-semibold text-gray-700">Financial Word of the Day:</span>{" "}
                    <span className="bg-emerald-50 text-emerald-800 font-mono text-xs px-2 py-0.5 rounded font-bold">{activeFinanceDay.wordOfTheDay}</span>
                    <span className="text-gray-500 block text-xs mt-1 italic">{activeFinanceDay.wordDefinition}</span>
                  </div>
                  <div className="pt-1">
                    <span className="font-semibold text-gray-700">Today's Practice Task:</span>{" "}
                    <span className="text-gray-600 block mt-0.5">{activeFinanceDay.practiceExercise}</span>
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center text-xs text-gray-400">
                  <span>Est: 20 mins</span>
                  <button onClick={() => setCurrentView("finance")} className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center">
                    <span>Money log & journal</span>
                    <ArrowRight size={12} className="ml-1" />
                  </button>
                </div>
              </div>
            )}

            {/* AI Product Design Planner Section */}
            {activePlanner ? (
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-50">
                  <div>
                    <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">AI Generated Schedule</span>
                    <h3 className="text-base font-bold text-gray-900 mt-1">{activePlanner.guideName}</h3>
                  </div>
                  {activeDesignDay && (
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      activeDesignDay.type === "Theory Day"
                        ? "bg-blue-50 text-blue-700"
                        : activeDesignDay.type === "Figma Practice Day"
                        ? "bg-purple-50 text-purple-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}>
                      {activeDesignDay.type}
                    </span>
                  )}
                </div>

                {activeDesignDay ? (
                  <div>
                    <div className="mb-3">
                      <span className="text-xs text-gray-400 font-medium">Scheduled for today ({activeDesignDay.dayName}):</span>
                      <h4 className="text-sm font-bold text-gray-800 mt-0.5">{activeDesignDay.title}</h4>
                    </div>

                    <div className="space-y-2">
                      {activeDesignDay.tasks.map((task, idx) => (
                        <div
                          id={`dashboard-task-${idx}`}
                          key={task.id}
                          className="flex items-start p-3 bg-gray-50 hover:bg-gray-100/50 rounded-xl border border-gray-100 transition-all cursor-pointer"
                          onClick={() => handleToggleDesignTask(idx)}
                        >
                          <div className="pt-0.5 mr-3">
                            <input
                              id={`dashboard-task-checkbox-${idx}`}
                              type="checkbox"
                              checked={task.completed}
                              readOnly
                              className="w-4.5 h-4.5 text-indigo-600 border-gray-300 rounded-sm focus:ring-indigo-500 cursor-pointer"
                            />
                          </div>
                          <div className="flex-1">
                            <span className={`text-sm font-semibold text-gray-900 ${task.completed ? "line-through text-gray-400" : ""}`}>
                              {task.title}
                            </span>
                            <span className="text-xs text-gray-400 block mt-0.5 leading-relaxed">
                              {task.description}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between text-xs text-gray-400">
                      <span>Timeline: {activeDesignDay.scheduleDetails}</span>
                      <button onClick={() => setCurrentView("design")} className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center">
                        <span>Upload new guide</span>
                        <ArrowRight size={12} className="ml-1" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 text-sm text-gray-400">
                    No active tasks scheduled for today. Complete earlier tasks or upload a new weekly guide!
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-indigo-50/50 border border-dashed border-indigo-200 rounded-2xl p-8 text-center space-y-3">
                <Layers size={32} className="mx-auto text-indigo-400" />
                <h4 className="font-bold text-gray-900 text-base">No Weekly Product Design Planner Found</h4>
                <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
                  Upload your syllabus, PDF, or markdown design learning guide. The AI will immediately parse concepts, goals, and map custom schedules on your dashboard.
                </p>
                <button
                  id="dashboard-setup-pd-btn"
                  onClick={() => setCurrentView("design")}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Generate AI Planner
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Col - Bento Sidestrap Cards */}
        <div className="space-y-6">
          {/* Streak reward and Motivational Quote */}
          <div className="bg-gradient-to-tr from-amber-500 to-orange-600 p-6 rounded-2xl text-white space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-black bg-white/20 px-2.5 py-0.5 rounded-full tracking-wider">DAILY MOTIVATION</span>
              <Flame size={20} className="fill-orange-100 text-orange-100" />
            </div>
            <div className="space-y-1.5">
              <p className="text-sm font-medium italic leading-relaxed">
                "{MOTIVATIONAL_QUOTES[activeQuoteIndex].text}"
              </p>
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-orange-200 block">
                — {MOTIVATIONAL_QUOTES[activeQuoteIndex].author}
              </span>
            </div>
          </div>

          {/* Quick Note Card */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <BookOpen size={16} className="text-indigo-600" />
                <span className="text-sm font-bold text-gray-900">Scratchpad Quick Notes</span>
              </div>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full">+20 XP</span>
            </div>
            <textarea
              id="dashboard-quicknote-textarea"
              placeholder="Jot down a quick thought, concept, or temporary lesson... Type here to save immediately"
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
              className="w-full h-24 p-3 bg-gray-50 rounded-xl text-xs text-gray-700 placeholder-gray-400 border border-gray-100 focus:border-indigo-200 focus:bg-white focus:outline-hidden transition-all resize-none"
            />
            <button
              id="dashboard-save-quicknote-btn"
              onClick={handleAddQuickNote}
              className="w-full flex items-center justify-center bg-gray-900 hover:bg-black text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
            >
              <Plus size={14} className="mr-1.5" />
              <span>Save to Notes folder</span>
            </button>
          </div>

          {/* Weekly Goals tracker */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-gray-900">This Week's Mastery Targets</span>
              <span className="text-xs text-indigo-600 font-bold">Weekly Review Sun</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-2" />
                <span>Complete Days 1 to 7 speaking challenges</span>
              </div>
              <div className="flex items-center text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2" />
                <span>Create a balanced personal monthly budget</span>
              </div>
              <div className="flex items-center text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500 mr-2" />
                <span>Build Apple/Spotify recreation layout components</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
