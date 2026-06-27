/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Settings,
  User,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  Moon,
  Sun,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { DbSchema } from "../types.js";

interface SettingsViewProps {
  db: DbSchema;
  updateDb: (newDb: DbSchema) => void;
  appName: string;
  setAppName: (name: string) => void;
}

export default function SettingsView({ db, updateDb, appName, setAppName }: SettingsViewProps) {
  const [profileName, setProfileName] = useState(db.settings.profile.name);
  const [profileEmail, setProfileEmail] = useState(db.settings.profile.email);
  const [themeMode, setThemeMode] = useState<"light" | "dark" | "classy">(
    (db.settings.theme as any) || (db.settings.darkMode ? "dark" : "light")
  );

  // Backup restore status indicators
  const [actionStatus, setActionStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Export database backup file
  const handleExportBackup = () => {
    try {
      const backupData = JSON.stringify(db, null, 2);
      const blob = new Blob([backupData], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `personal-mastery-logs-backup-${new Date().toISOString().split("T")[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);

      setActionStatus({
        type: "success",
        message: "Your learning database backup file was compiled and downloaded successfully!",
      });
    } catch (err: any) {
      setActionStatus({
        type: "error",
        message: "Failed to compile database backup file: " + err.message,
      });
    }
  };

  // Import / restore backup file
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;

    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        
        // Simple property existence validations
        if (!parsed.commDays || !parsed.financeDays || !parsed.notes || !parsed.settings) {
          throw new Error("Invalid schema format. The uploaded JSON is not a compatible mastery backup file.");
        }

        // Synchronize backend with REST API
        const response = await fetch("/api/settings/restore", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(parsed),
        });

        if (response.ok) {
          updateDb(parsed);
          setAppName(parsed.settings.appName);
          setActionStatus({
            type: "success",
            message: "System data restored and synchronized successfully! The dashboard has updated.",
          });
        } else {
          throw new Error("Backend synchronization rejected the backup schema.");
        }
      } catch (err: any) {
        setActionStatus({
          type: "error",
          message: "Failed to restore backup file: " + err.message,
        });
      }
    };

    reader.readAsText(file);
  };

  // Save general settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();

    const updatedDb: DbSchema = {
      ...db,
      settings: {
        ...db.settings,
        appName: appName,
        darkMode: themeMode === "dark",
        theme: themeMode,
        profile: {
          name: profileName,
          email: profileEmail,
          avatarUrl: db.settings.profile.avatarUrl || "",
        },
      },
    };

    updateDb(updatedDb);

    setActionStatus({
      type: "success",
      message: "System settings and profile cards saved successfully!",
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-8 animate-fade-in" id="settings-container">
      {/* Page Header */}
      <div>
        <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">Preferences</span>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-1">System Customization & Backup</h1>
        <p className="text-sm text-gray-500 mt-2">
          Change your dynamic application name, edit your personal profile cards, and manage durable backups of your logs.
        </p>
      </div>

      {/* Action alerts */}
      {actionStatus && (
        <div className={`p-4 rounded-xl flex items-start space-x-3 border ${
          actionStatus.type === "success"
            ? "bg-emerald-50 border-emerald-100 text-emerald-800"
            : "bg-red-50 border-red-100 text-red-800"
        }`} id="settings-status-indicator">
          {actionStatus.type === "success" ? <CheckCircle2 size={18} className="mt-0.5" /> : <AlertCircle size={18} className="mt-0.5" />}
          <p className="text-xs font-bold leading-relaxed">{actionStatus.message}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Col: Main Settings Form (2/3 width) */}
        <form onSubmit={handleSaveSettings} className="md:col-span-2 bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-xs space-y-6">
          <h3 className="text-sm font-bold text-gray-900 flex items-center">
            <User size={16} className="text-indigo-600 mr-2" />
            <span>Profile & General Brand Settings</span>
          </h3>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Dynamic Application Name</label>
              <input
                id="settings-appname-input"
                type="text"
                placeholder="Personal Learning System"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold focus:bg-white focus:border-indigo-200"
                required
              />
              <span className="text-[10px] text-gray-400 mt-1 block">
                Editing this value immediately updates branding elements across the sidebar, header, and metadata.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Your Full Name</label>
                <input
                  id="settings-profilename-input"
                  type="text"
                  placeholder="Your Name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs focus:bg-white focus:border-indigo-200"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Your Contact Email</label>
                <input
                  id="settings-profileemail-input"
                  type="email"
                  placeholder="you@example.com"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs focus:bg-white focus:border-indigo-200"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Visual Display Theme (Preset)</label>
              <div className="flex gap-2 mt-1">
                <button
                  id="settings-theme-light"
                  type="button"
                  onClick={() => setThemeMode("light")}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center space-x-1.5 ${
                    themeMode === "light"
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                      : "bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50/50"
                  }`}
                >
                  <Sun size={14} />
                  <span>Brilliant Light</span>
                </button>
                <button
                  id="settings-theme-dark"
                  type="button"
                  onClick={() => setThemeMode("dark")}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center space-x-1.5 ${
                    themeMode === "dark"
                      ? "bg-slate-900 border-slate-900 text-white shadow-xs"
                      : "bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50/50"
                  }`}
                >
                  <Moon size={14} />
                  <span>Classic Slate</span>
                </button>
                <button
                  id="settings-theme-classy"
                  type="button"
                  onClick={() => setThemeMode("classy")}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center space-x-1.5 ${
                    themeMode === "classy"
                      ? "bg-amber-900 border-amber-900 text-amber-50 shadow-xs"
                      : "bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50/50"
                  }`}
                >
                  <Sparkles size={14} />
                  <span>Classy Mode</span>
                </button>
              </div>
            </div>
          </div>

          <button
            id="settings-save-submit-btn"
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-100 transition-all hover:translate-y-0.5 cursor-pointer"
          >
            Save Profile & Preferences
          </button>
        </form>

        {/* Right Col: Backup & Restore Utilities (1/3 width) */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-900 flex items-center">
              <ShieldAlert size={16} className="text-indigo-600 mr-2" />
              <span>Durable JSON Storage Tools</span>
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Export and download a complete blueprint backup of your completed days, speaking recordings logs, money ledger receipts, design calendars, and wiki notes.
            </p>
          </div>

          <div className="space-y-3 pt-6 border-t border-gray-50">
            {/* Export trigger */}
            <button
              id="settings-export-backup-btn"
              onClick={handleExportBackup}
              className="w-full flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 text-xs font-bold py-2.5 rounded-xl cursor-pointer"
            >
              <Download size={14} className="mr-1.5" />
              <span>Download DB Backup File</span>
            </button>

            {/* Import Trigger */}
            <div className="relative">
              <input
                id="settings-restore-fileupload"
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
              <label
                id="settings-restore-fileupload-label"
                htmlFor="settings-restore-fileupload"
                className="w-full flex items-center justify-center bg-gray-900 hover:bg-black text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer text-center"
              >
                <Upload size={14} className="mr-1.5" />
                <span>Upload & Restore Backup</span>
              </label>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
