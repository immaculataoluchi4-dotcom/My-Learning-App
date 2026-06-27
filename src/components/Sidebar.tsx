/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  LayoutDashboard,
  Volume2,
  TrendingUp,
  Layers,
  Calendar,
  ClipboardList,
  BookOpen,
  Heart,
  Flame,
  Award,
  Settings,
  Sparkles,
  Menu,
  X,
} from "lucide-react";

interface SidebarProps {
  appName: string;
  currentView: string;
  setCurrentView: (view: string) => void;
  xp: number;
  level: number;
  streak: number;
}

export default function Sidebar({
  appName,
  currentView,
  setCurrentView,
  xp,
  level,
  streak,
}: SidebarProps) {
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "communication", label: "Communication", icon: Volume2 },
    { id: "finance", label: "Finance", icon: TrendingUp },
    { id: "design", label: "Product Design", icon: Layers },
    { id: "calendar", label: "Calendar", icon: Calendar },
    { id: "journal", label: "Journal", icon: Heart },
    { id: "notes", label: "Notes", icon: BookOpen },
    { id: "progress", label: "Progress", icon: ClipboardList },
    { id: "achievements", label: "Achievements", icon: Award },
    { id: "assistant", label: "AI Companion", icon: Sparkles },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  // Calculate XP progress percentage
  const xpForCurrentLevel = xp % 1000;
  const xpProgress = (xpForCurrentLevel / 1000) * 100;

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 lg:hidden shadow-xs">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
            P
          </div>
          <span className="font-semibold text-gray-800 tracking-tight">{appName}</span>
        </div>
        <button
          id="mobile-menu-toggle"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-hidden"
        >
          {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Sidebar overlay for mobile */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-gray-900/30 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:h-screen ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-gray-50 bg-gray-50/20">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-black shadow-md shadow-indigo-200">
              L
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-gray-900 tracking-tight leading-none text-base">
                {appName}
              </span>
              <span className="text-[10px] text-gray-400 font-medium uppercase mt-0.5 tracking-wider">
                Personal Mastery
              </span>
            </div>
          </div>
        </div>

        {/* User Level Dashboard Card */}
        <div className="p-4 mx-4 mt-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-lg shadow-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-1.5 bg-white/10 px-2.5 py-0.5 rounded-full">
              <Sparkles size={11} className="text-yellow-400 fill-yellow-400 animate-pulse" />
              <span className="text-xs font-bold tracking-wider">Lvl {level}</span>
            </div>
            <div className="flex items-center space-x-1 text-orange-400">
              <Flame size={14} className="fill-orange-500 text-orange-500" />
              <span className="text-xs font-black">{streak} Day Streak</span>
            </div>
          </div>

          <div className="mb-1 flex justify-between text-[11px] text-slate-300">
            <span>XP Progress</span>
            <span className="font-semibold">{xpForCurrentLevel} / 1000 XP</span>
          </div>

          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-400 to-cyan-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
          <div className="mt-2 text-right text-[10px] text-slate-400">
            Total Earned: <span className="text-slate-200 font-bold">{xp} XP</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                id={`sidebar-nav-${item.id}`}
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  setIsMobileOpen(false);
                }}
                className={`w-full flex items-center px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 shadow-xs"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <IconComponent
                  size={18}
                  className={`mr-3 transition-transform ${
                    isActive ? "text-indigo-600 scale-105" : "text-gray-400"
                  }`}
                />
                <span className="truncate">{item.label}</span>
                {item.id === "assistant" && (
                  <span className="ml-auto bg-indigo-100 text-indigo-700 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md tracking-wider scale-95">
                    AI
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-50 bg-gray-50/30 flex items-center justify-between text-xs text-gray-400">
          <span>Target: Beginner to Pro</span>
          <span className="font-mono text-[10px]">v1.0.0</span>
        </div>
      </aside>
    </>
  );
}
