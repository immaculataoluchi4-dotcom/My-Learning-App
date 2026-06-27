/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle2,
  Clock,
  Filter,
} from "lucide-react";
import { DbSchema, CalendarEvent } from "../types.js";

interface CalendarViewProps {
  db: DbSchema;
  updateDb: (newDb: DbSchema) => void;
}

export default function CalendarView({ db, updateDb }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventCat, setNewEventCat] = useState<"communication" | "finance" | "design" | "general">("general");

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // Add event manually
  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle || !newEventDate) return;

    const newEvent: CalendarEvent = {
      id: `ev_manual_${Date.now()}`,
      title: newEventTitle,
      date: newEventDate,
      type: "personal",
      completed: false,
      category: newEventCat,
    };

    updateDb({
      ...db,
      calendarEvents: [...db.calendarEvents, newEvent],
      xp: db.xp + 20,
      notifications: [
        {
          id: `notif_ev_${Date.now()}`,
          title: "Calendar Event Scheduled",
          message: `Added event "${newEventTitle}" to calendar. +20 XP awarded!`,
          type: "success",
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...db.notifications,
      ],
    });

    setNewEventTitle("");
    setNewEventDate("");
  };

  // Filter events
  const filteredEvents = db.calendarEvents.filter((ev) => {
    if (selectedCategory === "all") return true;
    return ev.category === selectedCategory;
  });

  // Calculate monthly days
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();

  // Create grid cells
  const gridCells = [];
  // Blank cells before first day
  for (let i = 0; i < firstDayIndex; i++) {
    gridCells.push(null);
  }
  // Days of month
  for (let d = 1; d <= daysInMonth; d++) {
    gridCells.push(d);
  }

  // Group events by date (string matching format YYYY-MM-DD)
  const getEventsForDay = (day: number) => {
    const dateStr = `${currentYear}-${(currentMonth + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
    return filteredEvents.filter((ev) => ev.date === dateStr);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fade-in" id="calendar-container">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">Interactive Logs</span>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-1">Calendar & Schedule Tracker</h1>
          <p className="text-sm text-gray-500 mt-2">
            View completed and upcoming tasks across all study tracks. Keep tags updated and filter by categories.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex items-center space-x-2">
          <Filter size={14} className="text-gray-400" />
          <span className="text-xs text-gray-400 font-bold uppercase mr-1">Filter:</span>
          <select
            id="calendar-filter-dropdown"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 bg-white border border-gray-100 rounded-xl text-xs font-bold text-gray-700 focus:outline-hidden"
          >
            <option value="all">All Channels</option>
            <option value="communication">Communication</option>
            <option value="finance">Finance</option>
            <option value="design">Product Design</option>
            <option value="general">Personal Events</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Month Grid Board (3/4 Width) */}
        <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CalendarIcon className="text-indigo-600" size={20} />
              <h2 className="text-base font-bold text-gray-900 tracking-tight">
                {monthNames[currentMonth]} {currentYear}
              </h2>
            </div>

            <div className="flex items-center space-x-2">
              <button
                id="calendar-prev-month"
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg border border-gray-100 bg-gray-50 text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                id="calendar-next-month"
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg border border-gray-100 bg-gray-50 text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-px bg-gray-100 rounded-2xl overflow-hidden border border-gray-100">
            {/* Week Headers */}
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="bg-gray-50 text-center py-2.5 text-xs font-bold text-gray-400 uppercase">
                {day}
              </div>
            ))}

            {/* Days Grid Cells */}
            {gridCells.map((cell, idx) => {
              const dayEvents = cell ? getEventsForDay(cell) : [];
              return (
                <div
                  key={idx}
                  className="bg-white min-h-[90px] p-2 flex flex-col justify-between hover:bg-gray-50/50 transition-all group"
                >
                  <div className="flex justify-between items-center">
                    <span className={`text-xs font-bold font-mono ${cell ? "text-gray-800" : "text-transparent"}`}>
                      {cell || ""}
                    </span>
                  </div>

                  <div className="space-y-1 mt-2 flex-1 overflow-y-auto max-h-[60px] scrollbar-none">
                    {dayEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md truncate leading-relaxed ${
                          ev.completed
                            ? "bg-emerald-50 text-emerald-700 line-through"
                            : ev.category === "communication"
                            ? "bg-amber-50 text-amber-700 border-l-2 border-amber-500"
                            : ev.category === "finance"
                            ? "bg-emerald-50 text-emerald-700 border-l-2 border-emerald-500"
                            : ev.category === "design"
                            ? "bg-purple-50 text-purple-700 border-l-2 border-purple-500"
                            : "bg-indigo-50 text-indigo-700 border-l-2 border-indigo-500"
                        }`}
                        title={ev.title}
                      >
                        {ev.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Schedule panel & New event form (1/4 Width) */}
        <div className="lg:col-span-1 space-y-6">
          {/* Create new event manual form */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Add Event Card</h3>
            <form onSubmit={handleAddEvent} className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Title</label>
                <input
                  id="calendar-newevent-title"
                  type="text"
                  placeholder="e.g., Weekly Review reflection"
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs focus:bg-white focus:border-indigo-200"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Date</label>
                <input
                  id="calendar-newevent-date"
                  type="date"
                  value={newEventDate}
                  onChange={(e) => setNewEventDate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs focus:bg-white focus:border-indigo-200 font-bold"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Category</label>
                <select
                  id="calendar-newevent-cat"
                  value={newEventCat}
                  onChange={(e) => setNewEventCat(e.target.value as any)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs focus:bg-white"
                >
                  <option value="general">Personal / General</option>
                  <option value="communication">Communication Challenge</option>
                  <option value="finance">Financial Literacy</option>
                  <option value="design">Product Design</option>
                </select>
              </div>
              <button
                id="calendar-save-event-btn"
                type="submit"
                className="w-full bg-gray-900 hover:bg-black text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
              >
                Schedule Task
              </button>
            </form>
          </div>

          {/* Agenda view list */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-900">Agenda & Study Tasks</h3>
            <div className="space-y-3 overflow-y-auto max-h-64 pr-1 scrollbar-thin">
              {filteredEvents.length > 0 ? (
                filteredEvents.slice(0, 5).map((ev) => (
                  <div key={ev.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100/50 space-y-1.5">
                    <div className="flex justify-between items-start">
                      <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm ${
                        ev.category === "communication"
                          ? "bg-amber-100 text-amber-800"
                          : ev.category === "finance"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-purple-100 text-purple-800"
                      }`}>
                        {ev.category}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono font-medium">{ev.date}</span>
                    </div>
                    <span className="text-xs font-bold text-gray-800 block">{ev.title}</span>
                  </div>
                ))
              ) : (
                <div className="text-xs text-gray-400 italic text-center py-4">No scheduled agenda items found.</div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
