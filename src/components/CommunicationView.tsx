/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Flame,
  CheckCircle2,
  Lock,
  Volume2,
  Mic,
  MicOff,
  Video,
  Play,
  Square,
  BookOpen,
  ChevronRight,
  Plus,
  Compass,
} from "lucide-react";
import { DbSchema, CommDay, Book, TedTalk } from "../types.js";

interface CommunicationViewProps {
  db: DbSchema;
  updateDb: (newDb: DbSchema) => void;
}

export default function CommunicationView({ db, updateDb }: CommunicationViewProps) {
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordingResultUrl, setRecordingResultUrl] = useState<string | null>(null);
  
  // Reflection checklist states for current day
  const [reflectionAnswers, setReflectionAnswers] = useState<string[]>(["", "", "", ""]);
  const [fillerCheck, setFillerCheck] = useState(false);

  // New TED Talk input
  const [tedTitle, setTedTitle] = useState("");
  const [tedNotes, setTedNotes] = useState("");

  // Select active commDay on mount
  useEffect(() => {
    const incomplete = db.commDays.find((d) => !d.completed);
    if (incomplete) {
      setSelectedDayNum(incomplete.day);
    }
  }, [db.commDays]);

  // Audio timer handler
  useEffect(() => {
    let interval: any = null;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const selectedDay = db.commDays.find((d) => d.day === selectedDayNum) || db.commDays[0];

  const handleDaySelect = (dayNum: number) => {
    const day = db.commDays.find((d) => d.day === dayNum);
    if (day && day.unlocked) {
      setSelectedDayNum(dayNum);
      setRecordingResultUrl(null);
      setReflectionAnswers(day.reflectionAnswers || ["", "", "", ""]);
    }
  };

  // Start recording
  const handleStartRecording = () => {
    setIsRecording(true);
    setRecordingResultUrl(null);
  };

  // Stop recording
  const handleStopRecording = () => {
    setIsRecording(false);
    setRecordingResultUrl("blob:mock-recorded-audio-track");
  };

  // Mark Day complete
  const handleCompleteDay = () => {
    const updatedDays = db.commDays.map((d) => {
      if (d.day === selectedDayNum) {
        return {
          ...d,
          completed: true,
          reflectionAnswers: reflectionAnswers,
        };
      }
      // Unlock next day
      if (d.day === selectedDayNum + 1) {
        return {
          ...d,
          unlocked: true,
        };
      }
      return d;
    });

    // Award XP
    const newXp = db.xp + 150;
    
    // Check achievements
    const completedCount = updatedDays.filter((d) => d.completed).length;
    const updatedAchievements = db.achievements.map((ach) => {
      if (ach.id === "comm-10" && completedCount >= 10 && !ach.unlocked) {
        return { ...ach, unlocked: true, unlockedAt: new Date().toISOString() };
      }
      if (ach.id === "comm-30" && completedCount >= 30 && !ach.unlocked) {
        return { ...ach, unlocked: true, unlockedAt: new Date().toISOString() };
      }
      return ach;
    });

    updateDb({
      ...db,
      commDays: updatedDays,
      achievements: updatedAchievements,
      xp: newXp,
      notifications: [
        {
          id: `notif_comm_${Date.now()}`,
          title: `Day ${selectedDayNum} Complete!`,
          message: `Awesome work completing your speaking exercise. You earned +150 XP. Day ${selectedDayNum + 1} is now unlocked!`,
          type: "success",
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...db.notifications,
      ],
    });
  };

  // Toggle habit checkbox
  const handleToggleHabit = (field: keyof typeof db.commHabits) => {
    const updatedHabits = {
      ...db.commHabits,
      [field]: !db.commHabits[field],
    };
    
    // Award 15 XP for habits
    const xpDiff = updatedHabits[field] ? 15 : -15;

    updateDb({
      ...db,
      commHabits: updatedHabits,
      xp: db.xp + xpDiff,
    });
  };

  // Add TED Talk
  const handleAddTedTalk = () => {
    if (!tedTitle.trim()) return;
    const newTed: TedTalk = {
      id: `ted_${Date.now()}`,
      title: tedTitle,
      date: new Date().toISOString().split("T")[0],
      notes: tedNotes,
    };

    updateDb({
      ...db,
      tedTalks: [newTed, ...db.tedTalks],
      xp: db.xp + 50,
      notifications: [
        {
          id: `notif_ted_${Date.now()}`,
          title: "TED Talk Logged",
          message: `Successfully registered "${tedTitle}". +50 XP rewarded!`,
          type: "success",
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...db.notifications,
      ],
    });

    setTedTitle("");
    setTedNotes("");
  };

  // Slider change for Dale/Talk Like TED progress
  const handleBookProgressChange = (bookId: string, value: number) => {
    const updatedBooks = db.books.map((b) => {
      if (b.id === bookId) {
        return { ...b, progress: value };
      }
      return b;
    });
    updateDb({ ...db, books: updatedBooks });
  };

  const commBooks = db.books.filter((b) => b.category === "communication");

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fade-in" id="communication-container">
      {/* Page header */}
      <div>
        <span className="text-xs font-bold tracking-widest text-amber-600 uppercase">30-Day Masterclass</span>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-1">Oluchi's Communication Mastery</h1>
        <p className="text-sm text-gray-500 mt-2 max-w-2xl">
          Develop absolute speaking confidence, clear narrative logic, and deep listening skills. Program structure: Week 1 Foundation, Week 2 Explanations, Week 3 Storytelling, Week 4 Public Speaking.
        </p>
      </div>

      {/* Grid containing Day grid on left, and Interactive player on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Days grid */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center justify-between">
              <span>Program Roadmap (30 Days)</span>
              <span className="text-xs bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-full font-bold">
                {db.commDays.filter((d) => d.completed).length}/30 Done
              </span>
            </h2>

            {/* 30 Day selector Grid */}
            <div className="grid grid-cols-5 gap-2.5" id="comm-days-grid">
              {db.commDays.map((d) => {
                const isSelected = selectedDayNum === d.day;
                return (
                  <button
                    id={`comm-day-btn-${d.day}`}
                    key={d.day}
                    onClick={() => handleDaySelect(d.day)}
                    disabled={!d.unlocked}
                    className={`h-11 rounded-xl text-xs font-bold flex flex-col items-center justify-center transition-all ${
                      d.completed
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100/50"
                        : isSelected
                        ? "bg-amber-500 text-white shadow-md shadow-amber-100 scale-105 border border-amber-500"
                        : d.unlocked
                        ? "bg-white text-gray-700 border border-gray-200 hover:border-amber-200 hover:bg-amber-50/20"
                        : "bg-gray-50 text-gray-300 border border-gray-100 cursor-not-allowed"
                    }`}
                  >
                    <span>D{d.day}</span>
                    {!d.unlocked && <Lock size={8} className="mt-0.5" />}
                    {d.completed && <CheckCircle2 size={9} className="mt-0.5 fill-emerald-100" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily Habits Checkers */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-900">Daily Training Habits</h3>
            <div className="space-y-2.5">
              <button
                id="comm-habit-read-aloud"
                onClick={() => handleToggleHabit("dailyReadAloud")}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100/50 border border-gray-100 text-left cursor-pointer transition-all"
              >
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={db.commHabits.dailyReadAloud}
                    readOnly
                    className="w-4 h-4 text-amber-600 rounded-sm"
                  />
                  <span className="text-xs font-semibold text-gray-700">Read aloud (5 mins)</span>
                </div>
                <span className="text-[10px] text-gray-400">Pace practice</span>
              </button>

              <button
                id="comm-habit-speak-practice"
                onClick={() => handleToggleHabit("dailySpeakPractice")}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100/50 border border-gray-100 text-left cursor-pointer transition-all"
              >
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={db.commHabits.dailySpeakPractice}
                    readOnly
                    className="w-4 h-4 text-amber-600 rounded-sm"
                  />
                  <span className="text-xs font-semibold text-gray-700">Speak (10 mins out loud)</span>
                </div>
                <span className="text-[10px] text-gray-400">Pretend teaching</span>
              </button>

              <button
                id="comm-habit-record"
                onClick={() => handleToggleHabit("dailyRecordSelf")}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100/50 border border-gray-100 text-left cursor-pointer transition-all"
              >
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={db.commHabits.dailyRecordSelf}
                    readOnly
                    className="w-4 h-4 text-amber-600 rounded-sm"
                  />
                  <span className="text-xs font-semibold text-gray-700">Record a short version</span>
                </div>
                <span className="text-[10px] text-gray-400">2-3 mins clip</span>
              </button>

              <button
                id="comm-habit-review"
                onClick={() => handleToggleHabit("dailyListenReview")}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100/50 border border-gray-100 text-left cursor-pointer transition-all"
              >
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={db.commHabits.dailyListenReview}
                    readOnly
                    className="w-4 h-4 text-amber-600 rounded-sm"
                  />
                  <span className="text-xs font-semibold text-gray-700">Listen & Review self</span>
                </div>
                <span className="text-[10px] text-gray-400">Clarity audit</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Interactive active day workspace */}
        <div className="lg:col-span-2 space-y-6">
          {selectedDay ? (
            <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-gray-50">
                <div className="flex items-center space-x-2">
                  <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full">
                    Day {selectedDay.day} Workspace
                  </span>
                  <span className="text-xs text-gray-400">Est: {selectedDay.estimatedStudyTime} mins</span>
                </div>
                {selectedDay.completed && (
                  <div className="flex items-center space-x-1.5 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-xs font-bold">
                    <CheckCircle2 size={13} className="fill-emerald-100" />
                    <span>Completed</span>
                  </div>
                )}
              </div>

              {/* Study Info */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Today's Speaking Objective</h3>
                  <p className="text-lg font-bold text-gray-900 mt-1">{selectedDay.objective}</p>
                </div>

                <div className="p-5 rounded-2xl bg-amber-50/30 border border-amber-100/50 space-y-3">
                  <div className="flex items-center space-x-2 text-amber-800">
                    <Compass size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Speaking Prompt Topic</span>
                  </div>
                  <p className="text-sm text-gray-700 font-medium leading-relaxed">
                    {selectedDay.speakingTopic}
                  </p>
                  <div className="text-[11px] text-amber-600 font-semibold italic">
                    Rule: DO NOT write an essay. DO NOT memorize. JUST TALK. If you get stuck: 1. Pause, 2. Think, 3. Continue.
                  </div>
                </div>

                {/* Reading exercise */}
                <div className="p-5 rounded-2xl bg-gray-50 border border-gray-100 space-y-3">
                  <div className="flex items-center space-x-2 text-gray-700">
                    <BookOpen size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Step 1: Reading Aloud (5 Minutes)</span>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed italic">
                    {selectedDay.readingExercise} Use rules: Read slowly. Pause at full stops. Speak clearly. Pretend you are teaching someone.
                  </p>
                </div>
              </div>

              {/* Recording Module */}
              <div className="border border-gray-100 rounded-2xl p-6 bg-gray-50/50 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-800">
                    <Mic size={18} className={isRecording ? "text-red-500 animate-pulse" : "text-gray-400"} />
                    <span className="text-xs font-bold uppercase tracking-wider">Step 2: Recording Reminder</span>
                  </div>
                  {isRecording && (
                    <span className="text-xs font-mono font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded animate-pulse">
                      Recording: {Math.floor(recordingSeconds / 60)}:{(recordingSeconds % 60).toString().padStart(2, "0")}
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-center justify-center py-6 space-y-4">
                  {/* Mock Visualizer */}
                  {isRecording ? (
                    <div className="flex items-center justify-center space-x-1.5 h-10 w-full max-w-xs">
                      {[1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 4, 5, 6, 5, 4, 3, 1, 2, 3].map((val, i) => (
                        <div
                          key={i}
                          className="bg-red-500 w-1 rounded-full animate-pulse transition-all duration-300"
                          style={{
                            height: `${val * 15}%`,
                            animationDelay: `${i * 0.05}s`,
                          }}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-xs">
                      <Mic size={24} />
                    </div>
                  )}

                  <div className="flex gap-3">
                    {!isRecording ? (
                      <button
                        id="comm-record-start-btn"
                        onClick={handleStartRecording}
                        className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-all cursor-pointer"
                      >
                        <Play size={12} className="mr-1.5" />
                        <span>Start Recording</span>
                      </button>
                    ) : (
                      <button
                        id="comm-record-stop-btn"
                        onClick={handleStopRecording}
                        className="flex items-center bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-all cursor-pointer animate-pulse"
                      >
                        <Square size={12} className="mr-1.5" />
                        <span>Finish & Listen</span>
                      </button>
                    )}
                  </div>

                  {recordingResultUrl && (
                    <div className="text-center space-y-1.5 pt-2">
                      <div className="text-xs text-emerald-600 font-bold flex items-center justify-center">
                        <CheckCircle2 size={12} className="mr-1 fill-emerald-50" />
                        <span>Recorded Successfully (0:42 minutes saved)</span>
                      </div>
                      <div className="flex items-center justify-center space-x-2 bg-white px-4 py-1.5 rounded-full border border-gray-100 text-xs text-gray-500">
                        <Play size={10} className="text-indigo-600" />
                        <span>Listen to voice playback</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Step 3: Self Reflection Checklist */}
              <div className="space-y-4 pt-2">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Step 3: Self Observation Checklist</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <label className="flex items-center p-3 rounded-xl border border-gray-100 bg-gray-50/50 text-xs text-gray-700 cursor-pointer hover:bg-gray-100/50">
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-amber-600 border-gray-300 rounded-sm focus:ring-amber-500 mr-2.5"
                    />
                    <span>Was I clear and articulate?</span>
                  </label>
                  <label className="flex items-center p-3 rounded-xl border border-gray-100 bg-gray-50/50 text-xs text-gray-700 cursor-pointer hover:bg-gray-100/50">
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-amber-600 border-gray-300 rounded-sm focus:ring-amber-500 mr-2.5"
                    />
                    <span>Did I speak slowly and finish sentences?</span>
                  </label>
                  <label className="flex items-center p-3 rounded-xl border border-gray-100 bg-gray-50/50 text-xs text-gray-700 cursor-pointer hover:bg-gray-100/50">
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-amber-600 border-gray-300 rounded-sm focus:ring-amber-500 mr-2.5"
                    />
                    <span>Did I pause naturally when thinking?</span>
                  </label>
                  <label className="flex items-center p-3 rounded-xl border border-gray-100 bg-gray-50/50 text-xs text-gray-700 cursor-pointer hover:bg-gray-100/50">
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-amber-600 border-gray-300 rounded-sm focus:ring-amber-500 mr-2.5"
                      checked={fillerCheck}
                      onChange={(e) => setFillerCheck(e.target.checked)}
                    />
                    <span>Avoided overusing "um", "eh", or "you know"?</span>
                  </label>
                </div>

                {/* Narrative comments */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-600 block">Write Down Reflection Notes</label>
                  <textarea
                    id="comm-reflection-textarea"
                    placeholder="Enter what went well, what was difficult, or specific filler words you want to eliminate next..."
                    value={reflectionAnswers[0]}
                    onChange={(e) => {
                      const updated = [...reflectionAnswers];
                      updated[0] = e.target.value;
                      setReflectionAnswers(updated);
                    }}
                    className="w-full h-24 p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs text-gray-700 focus:bg-white focus:outline-hidden transition-all"
                  />
                </div>

                <button
                  id="comm-submit-day-btn"
                  onClick={handleCompleteDay}
                  className="w-full flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm py-3 rounded-xl shadow-md shadow-amber-100 cursor-pointer"
                >
                  <CheckCircle2 size={16} className="mr-2" />
                  <span>Log Practice Day & Complete Lesson</span>
                </button>
              </div>

            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 text-gray-400 text-sm">
              Select a Day from the selector grid to begin.
            </div>
          )}

          {/* Additional Trackers: Books and TED Talks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* TED Talk Tracker */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-gray-900 flex items-center justify-between">
                <span>Weekly TED Talk Tracker</span>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">+50 XP Reward</span>
              </h3>
              
              <div className="space-y-3">
                <input
                  id="comm-ted-title-input"
                  type="text"
                  placeholder="TED Talk title watched..."
                  value={tedTitle}
                  onChange={(e) => setTedTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs placeholder-gray-400 focus:outline-hidden focus:bg-white focus:border-indigo-200"
                />
                <textarea
                  id="comm-ted-notes-input"
                  placeholder="Bullet down 2 key storytelling or delivery lessons learned..."
                  value={tedNotes}
                  onChange={(e) => setTedNotes(e.target.value)}
                  className="w-full h-16 p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs placeholder-gray-400 focus:outline-hidden focus:bg-white focus:border-indigo-200 resize-none"
                />
                <button
                  id="comm-add-ted-btn"
                  onClick={handleAddTedTalk}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 rounded-xl transition-all cursor-pointer"
                >
                  Log Watched TED Talk
                </button>
              </div>

              {db.tedTalks.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-gray-50">
                  <span className="text-[11px] font-bold text-gray-400 block">Watch Log History</span>
                  {db.tedTalks.slice(0, 2).map((t) => (
                    <div key={t.id} className="p-2.5 bg-gray-50 rounded-lg text-xs space-y-1">
                      <div className="font-bold text-gray-800 flex justify-between">
                        <span>{t.title}</span>
                        <span className="font-mono text-[9px] text-gray-400">{t.date}</span>
                      </div>
                      <p className="text-[11px] text-gray-500">{t.notes}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Books progress sliders */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-gray-900">Communication Book Stack</h3>
              <div className="space-y-4">
                {commBooks.map((b) => (
                  <div key={b.id} className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-gray-800 leading-none">{b.title}</h4>
                        <span className="text-[10px] text-gray-400 mt-0.5 block">By {b.author}</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                        {b.progress}%
                      </span>
                    </div>
                    <input
                      id={`comm-book-slider-${b.id}`}
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={b.progress}
                      onChange={(e) => handleBookProgressChange(b.id, parseInt(e.target.value))}
                      className="w-full accent-indigo-600 bg-gray-100 rounded-lg cursor-pointer h-1.5"
                    />
                    <p className="text-[10px] text-gray-500 italic leading-relaxed">
                      Focus: {b.notes}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Reference Static Cards: public speaking tips */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2.5">
              <span className="text-[10px] text-amber-400 font-extrabold uppercase tracking-widest">Listening Core Rules</span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Do not interrupt.</li>
                <li>Focus fully, avoid side noises.</li>
                <li>Understand before replying.</li>
                <li>Ask clarifying follow-up questions.</li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <span className="text-[10px] text-amber-400 font-extrabold uppercase tracking-widest">Public Speaking Pacing</span>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>Stand upright, relax shoulders.</li>
                <li>Breathe slowly before you begin.</li>
                <li>Focus purely on helping the audience.</li>
                <li>Make natural, balanced eye contact.</li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <span className="text-[10px] text-amber-400 font-extrabold uppercase tracking-widest">Mastery Mindset</span>
              <p className="text-xs text-slate-300 leading-relaxed">
                You do NOT need perfect grammar, a fancy vocabulary, or a perfect accent to deliver impact. You DO need absolute clarity, simple structure, raw practice, and confidence.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
