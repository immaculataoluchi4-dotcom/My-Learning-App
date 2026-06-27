/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Bell,
  Sparkles,
  Flame,
  CheckCircle2,
  Trash2,
  Menu,
} from "lucide-react";
import Sidebar from "./components/Sidebar.js";
import DashboardView from "./components/DashboardView.js";
import CommunicationView from "./components/CommunicationView.js";
import FinanceView from "./components/FinanceView.js";
import ProductDesignView from "./components/ProductDesignView.js";
import CalendarView from "./components/CalendarView.js";
import NotesView from "./components/NotesView.js";
import JournalView from "./components/JournalView.js";
import ProgressView from "./components/ProgressView.js";
import AchievementsView from "./components/AchievementsView.js";
import AIAssistantView from "./components/AIAssistantView.js";
import SettingsView from "./components/SettingsView.js";
import { DbSchema } from "./types.js";

export default function App() {
  const [db, setDb] = useState<DbSchema | null>(null);
  const [currentView, setCurrentView] = useState<string>("dashboard");
  
  // Header state
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [appName, setAppName] = useState("Personal Mastery Logs");
  const [showNotifications, setShowNotifications] = useState(false);

  // Fetch initial db on mount
  useEffect(() => {
    async function loadDb() {
      try {
        const res = await fetch("/api/db");
        if (res.ok) {
          const data: DbSchema = await res.json();
          setDb(data);
          setXp(data.xp);
          setLevel(data.level);
          setAppName(data.settings.appName);
        } else {
          console.error("Failed to fetch initial database state.");
        }
      } catch (err) {
        console.error("Database fetch exception:", err);
      }
    }
    loadDb();
  }, []);

  if (!db) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-semibold font-mono text-gray-500">Initializing database schema...</span>
      </div>
    );
  }

  // Update DB and synchronize with Express server-side
  const updateDb = async (newDb: DbSchema) => {
    // Check and trigger Level up gamification
    const calculatedLevel = Math.floor(newDb.xp / 1000) + 1;
    if (calculatedLevel > newDb.level) {
      newDb.level = calculatedLevel;
      newDb.notifications = [
        {
          id: `level_up_${Date.now()}`,
          title: "Level Up! 🎉",
          message: `Incredible progress! You earned enough XP to advance to Level ${calculatedLevel}. Keep training!`,
          type: "success",
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...newDb.notifications,
      ],
      // Log an unlocked badge on reaching Level 5
      newDb.achievements = newDb.achievements.map((ach) => {
        if (ach.id === "comm-10" && calculatedLevel >= 5 && !ach.unlocked) {
          return { ...ach, unlocked: true, unlockedAt: new Date().toISOString() };
        }
        return ach;
      });
    }

    setDb(newDb);
    setXp(newDb.xp);
    setLevel(newDb.level);
    setAppName(newDb.settings.appName);

    try {
      await fetch("/api/db", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newDb),
      });
    } catch (err) {
      console.error("Failed to sync database to backend server:", err);
    }
  };

  // Clear or dismiss individual notification
  const handleDismissNotification = (id: string) => {
    const updatedNotifs = db.notifications.filter((n) => n.id !== id);
    updateDb({
      ...db,
      notifications: updatedNotifs,
    });
  };

  // Clear all notifications
  const handleClearAllNotifications = () => {
    updateDb({
      ...db,
      notifications: [],
    });
  };

  const unreadNotifCount = db.notifications.filter((n) => !n.read).length;

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row bg-gray-50/50 ${db.settings.theme === "dark" ? "theme-dark" : db.settings.theme === "classy" ? "theme-classy" : ""}`} id="app-workspace-root">
      
      {/* Sidebar navigation panel */}
      <Sidebar
        appName={appName}
        currentView={currentView}
        setCurrentView={setCurrentView}
        xp={xp}
        level={level}
        streak={db.streak}
      />

      {/* Main workspace container */}
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        
        {/* Global System Header */}
        <header className="h-16 border-b border-gray-100 bg-white/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center space-x-2">
            <h2 className="text-sm font-black text-gray-800 tracking-tight capitalize">
              {currentView === "dashboard" ? "System Dashboard" : currentView}
            </h2>
          </div>

          <div className="flex items-center space-x-4">
            {/* XP and Level Mini Badge */}
            <div className="flex items-center space-x-2 bg-indigo-50 px-3 py-1.5 rounded-full text-indigo-700">
              <Sparkles size={13} className="animate-pulse" />
              <span className="text-[11px] font-black tracking-wider uppercase">Lvl {level} ({xp} XP)</span>
            </div>

            {/* Notifications Dropdown Drawer */}
            <div className="relative">
              <button
                id="header-notification-bell"
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-1.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-600 hover:bg-gray-100 relative cursor-pointer"
              >
                <Bell size={16} />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] font-black text-white flex items-center justify-center animate-pulse">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div
                  className="absolute right-0 mt-3 w-80 bg-white border border-gray-100 rounded-2xl shadow-xl p-4 space-y-3 z-50 animate-fade-in"
                  id="notifications-dropdown-menu"
                >
                  <div className="flex justify-between items-center pb-2 border-b border-gray-50">
                    <span className="text-xs font-bold text-gray-900">Notifications logs</span>
                    {db.notifications.length > 0 && (
                      <button
                        id="notifications-clear-all"
                        onClick={handleClearAllNotifications}
                        className="text-[10px] text-gray-400 hover:text-red-500 flex items-center"
                      >
                        <Trash2 size={10} className="mr-1" />
                        Clear All
                      </button>
                    )}
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto scrollbar-thin">
                    {db.notifications.length > 0 ? (
                      db.notifications.map((notif) => (
                        <div key={notif.id} className="p-2.5 bg-gray-50 rounded-xl flex items-start justify-between text-xs border border-gray-100/30">
                          <div>
                            <span className="font-bold text-gray-800 block leading-tight">{notif.title}</span>
                            <span className="text-[10px] text-gray-500 mt-1 block leading-relaxed">{notif.message}</span>
                            <span className="text-[8px] text-gray-400 block mt-1 font-mono font-medium">
                              {new Date(notif.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <button
                            onClick={() => handleDismissNotification(notif.id)}
                            className="text-gray-300 hover:text-gray-600 text-[10px] font-bold p-1 ml-1"
                          >
                            ×
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6 text-xs text-gray-400 italic">No unread notifications logs in vault.</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Route View rendering */}
        <main className="flex-1 bg-gray-50/20 pb-16">
          {currentView === "dashboard" && (
            <DashboardView db={db} setCurrentView={setCurrentView} updateDb={updateDb} />
          )}
          {currentView === "communication" && (
            <CommunicationView db={db} updateDb={updateDb} />
          )}
          {currentView === "finance" && (
            <FinanceView db={db} updateDb={updateDb} />
          )}
          {currentView === "design" && (
            <ProductDesignView db={db} updateDb={updateDb} />
          )}
          {currentView === "calendar" && (
            <CalendarView db={db} updateDb={updateDb} />
          )}
          {currentView === "notes" && (
            <NotesView db={db} updateDb={updateDb} />
          )}
          {currentView === "journal" && (
            <JournalView db={db} updateDb={updateDb} />
          )}
          {currentView === "progress" && (
            <ProgressView db={db} />
          )}
          {currentView === "achievements" && (
            <AchievementsView db={db} updateDb={updateDb} />
          )}
          {currentView === "assistant" && (
            <AIAssistantView db={db} />
          )}
          {currentView === "settings" && (
            <SettingsView db={db} updateDb={updateDb} appName={appName} setAppName={setAppName} />
          )}
        </main>

      </div>
    </div>
  );
}
