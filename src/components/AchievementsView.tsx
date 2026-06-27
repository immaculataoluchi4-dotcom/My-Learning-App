/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  Award,
  Lock,
  CheckCircle2,
} from "lucide-react";
import { DbSchema } from "../types.js";

interface AchievementsViewProps {
  db: DbSchema;
  updateDb: (newDb: DbSchema) => void;
}

export default function AchievementsView({ db }: AchievementsViewProps) {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fade-in" id="achievements-container">
      {/* Page Header */}
      <div>
        <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">Milestones Ledger</span>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-1">Syllabus Badges & Achievements</h1>
        <p className="text-sm text-gray-500 mt-2 max-w-xl">
          Track unlocked badges. Earn rewards and watch your level evolve as you complete daily routines.
        </p>
      </div>

      {/* Grid: Listing all achievements */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="achievements-grid-list">
        {db.achievements.map((ach) => {
          const isUnlocked = ach.unlocked;

          return (
            <div
              key={ach.id}
              className={`p-6 rounded-2xl border transition-all flex flex-col justify-between space-y-4 relative overflow-hidden ${
                isUnlocked
                  ? "bg-white border-indigo-200 shadow-md shadow-indigo-50/50"
                  : "bg-gray-50/50 border-gray-100"
              }`}
            >
              {/* Badge Top Icons */}
              <div className="flex items-start justify-between">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  isUnlocked
                    ? "bg-indigo-50 text-indigo-600"
                    : "bg-gray-100 text-gray-400"
                }`}>
                  {isUnlocked ? <Award size={24} className="animate-bounce" style={{ animationDuration: "3s" }} /> : <Lock size={20} />}
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-black tracking-wider text-gray-400 block">Reward</span>
                  <span className="text-xs font-black text-indigo-600">+{ach.xpReward} XP</span>
                </div>
              </div>

              {/* Text content details */}
              <div className="space-y-1.5">
                <h4 className={`text-sm font-bold text-gray-900 ${!isUnlocked ? "text-gray-500" : ""}`}>
                  {ach.title}
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {ach.description}
                </p>
                {isUnlocked && ach.unlockedAt && (
                  <span className="text-[9px] text-emerald-600 font-bold block">
                    Unlocked: {new Date(ach.unlockedAt).toLocaleDateString()}
                  </span>
                )}
              </div>

              {/* Call to action trigger */}
              <div>
                {isUnlocked ? (
                  <div className="w-full flex items-center justify-center py-2 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-xl space-x-1 border border-indigo-100">
                    <CheckCircle2 size={12} />
                    <span>Completed & Claimed</span>
                  </div>
                ) : (
                  <div className="w-full flex items-center justify-center py-2.5 bg-gray-50 border border-gray-100 text-gray-400 text-xs font-bold rounded-xl space-x-1">
                    <Lock size={12} />
                    <span>Milestone Locked</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
