/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  TrendingUp,
  DollarSign,
  Plus,
  Trash,
  CheckCircle2,
  Lock,
  ArrowRight,
  TrendingDown,
  Target,
  HelpCircle,
  Video,
} from "lucide-react";
import { DbSchema, FinanceDay, Expense, SavingsGoal, Book, YouTubeTracker } from "../types.js";

interface FinanceViewProps {
  db: DbSchema;
  updateDb: (newDb: DbSchema) => void;
}

export default function FinanceView({ db, updateDb }: FinanceViewProps) {
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);

  // Daily Money Journal state
  const [didSpend, setDidSpend] = useState(false);
  const [spentOn, setSpentOn] = useState("");
  const [spentAmount, setSpentAmount] = useState<number>(0);
  const [isNeed, setIsNeed] = useState(true);
  const [worthIt, setWorthIt] = useState(true);
  const [buyAgain, setBuyAgain] = useState(true);
  const [lessonLearned, setLessonLearned] = useState("");

  // Add custom expense state
  const [newExpAmount, setNewExpAmount] = useState<number>(0);
  const [newExpCategory, setNewExpCategory] = useState("Food & Drinks");
  const [newExpDesc, setNewExpDesc] = useState("");
  const [newExpIsNeed, setNewExpIsNeed] = useState(true);

  // Contribute savings state
  const [contribGoalId, setContribGoalId] = useState<string | null>(null);
  const [contribAmount, setContribAmount] = useState<number>(0);

  // Add savings goal state
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalTarget, setNewGoalTarget] = useState<number>(0);
  const [newGoalDate, setNewGoalDate] = useState("");

  // Select first active day on mount
  useEffect(() => {
    const incomplete = db.financeDays.find((d) => !d.completed);
    if (incomplete) {
      setSelectedDayNum(incomplete.day);
    }
  }, [db.financeDays]);

  const selectedDay = db.financeDays.find((d) => d.day === selectedDayNum) || db.financeDays[0];

  const handleDaySelect = (dayNum: number) => {
    const day = db.financeDays.find((d) => d.day === dayNum);
    if (day) {
      setSelectedDayNum(dayNum);
      // Populate fields if already completed
      if (day.completed && day.journalEntry) {
        setDidSpend(day.journalEntry.didSpend);
        setSpentOn(day.journalEntry.spentOn);
        setSpentAmount(day.journalEntry.amount);
        setIsNeed(day.journalEntry.isNeed);
        setWorthIt(day.journalEntry.worthIt);
        setBuyAgain(day.journalEntry.buyAgain);
        setLessonLearned(day.journalEntry.lessonLearned);
      } else {
        // Reset states
        setDidSpend(false);
        setSpentOn("");
        setSpentAmount(0);
        setIsNeed(true);
        setWorthIt(true);
        setBuyAgain(true);
        setLessonLearned("");
      }
    }
  };

  // Submit daily challenge + Money Journal
  const handleCompleteDay = () => {
    const journalEntry = {
      didSpend,
      amount: didSpend ? spentAmount : 0,
      spentOn: didSpend ? spentOn : "None",
      isNeed,
      worthIt,
      buyAgain,
      lessonLearned: lessonLearned || "None",
    };

    const updatedDays = db.financeDays.map((d) => {
      if (d.day === selectedDayNum) {
        return {
          ...d,
          completed: true,
          journalEntry,
        };
      }
      return d;
    });

    // If spent money, auto-add to expense table
    let updatedExpenses = [...db.expenses];
    if (didSpend && spentAmount > 0 && spentOn) {
      const newExp: Expense = {
        id: `exp_journal_${selectedDayNum}_${Date.now()}`,
        date: new Date().toISOString().split("T")[0],
        amount: spentAmount,
        category: isNeed ? "Essential Need" : "Want Spending",
        description: `Day ${selectedDayNum} Journal: ${spentOn}`,
        isNeed,
      };
      updatedExpenses = [newExp, ...updatedExpenses];
    }

    // Award XP
    const newXp = db.xp + 150;
    
    // Check achievements
    const completedCount = updatedDays.filter((d) => d.completed).length;
    const updatedAchievements = db.achievements.map((ach) => {
      if (ach.id === "fin-10" && completedCount >= 10 && !ach.unlocked) {
        return { ...ach, unlocked: true, unlockedAt: new Date().toISOString() };
      }
      if (ach.id === "fin-30" && completedCount >= 30 && !ach.unlocked) {
        return { ...ach, unlocked: true, unlockedAt: new Date().toISOString() };
      }
      return ach;
    });

    updateDb({
      ...db,
      financeDays: updatedDays,
      expenses: updatedExpenses,
      achievements: updatedAchievements,
      xp: newXp,
      notifications: [
        {
          id: `notif_fin_${Date.now()}`,
          title: `Day ${selectedDayNum} Complete!`,
          message: `Saved Money Journal entries and checked off finance. You earned +150 XP!`,
          type: "success",
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...db.notifications,
      ],
    });
  };

  // Add custom expense manual form
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (newExpAmount <= 0 || !newExpDesc) return;

    const newExp: Expense = {
      id: `exp_${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      amount: newExpAmount,
      category: newExpCategory,
      description: newExpDesc,
      isNeed: newExpIsNeed,
    };

    updateDb({
      ...db,
      expenses: [newExp, ...db.expenses],
      xp: db.xp + 25,
      notifications: [
        {
          id: `notif_exp_${Date.now()}`,
          title: "Expense Logged",
          message: `Recorded ${newExpDesc} ($${newExpAmount}). +25 XP awarded!`,
          type: "success",
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...db.notifications,
      ],
    });

    setNewExpAmount(0);
    setNewExpDesc("");
  };

  // Delete expense
  const handleDeleteExpense = (id: string) => {
    const filtered = db.expenses.filter((e) => e.id !== id);
    updateDb({ ...db, expenses: filtered });
  };

  // Contribute savings goal
  const handleContributeSavings = (goalId: string) => {
    if (contribAmount <= 0) return;
    const updatedGoals = db.savingsGoals.map((g) => {
      if (g.id === goalId) {
        const nextVal = Math.min(g.target, g.current + contribAmount);
        return { ...g, current: nextVal };
      }
      return g;
    });

    updateDb({
      ...db,
      savingsGoals: updatedGoals,
      xp: db.xp + 40,
      notifications: [
        {
          id: `notif_save_add_${Date.now()}`,
          title: "Savings Contributed",
          message: `Successfully contributed $${contribAmount} to your goals. Keep saving! +40 XP`,
          type: "success",
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...db.notifications,
      ],
    });

    setContribAmount(0);
    setContribGoalId(null);
  };

  // Create new savings goal
  const handleCreateSavingsGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle || newGoalTarget <= 0) return;

    const newGoal: SavingsGoal = {
      id: `goal_${Date.now()}`,
      title: newGoalTitle,
      target: newGoalTarget,
      current: 0,
      targetDate: newGoalDate || new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString().split("T")[0],
    };

    updateDb({
      ...db,
      savingsGoals: [...db.savingsGoals, newGoal],
      xp: db.xp + 50,
      notifications: [
        {
          id: `notif_goal_new_${Date.now()}`,
          title: "Savings Goal Added",
          message: `Added new savings goal "${newGoalTitle}" with a target of $${newGoalTarget}.`,
          type: "success",
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...db.notifications,
      ],
    });

    setNewGoalTitle("");
    setNewGoalTarget(0);
    setNewGoalDate("");
  };

  // Calculate totals
  const totalSpent = db.expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalSaved = db.savingsGoals.reduce((sum, g) => sum + g.current, 0);
  const estimatedIncome = 850; // Mock student income baseline
  const balance = estimatedIncome - totalSpent - totalSaved;

  // Book progress change
  const handleBookProgressChange = (bookId: string, value: number) => {
    const updatedBooks = db.books.map((b) => {
      if (b.id === bookId) {
        return { ...b, progress: value };
      }
      return b;
    });
    updateDb({ ...db, books: updatedBooks });
  };

  const financeBooks = db.books.filter((b) => b.category === "finance");

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fade-in" id="finance-container">
      {/* Page Header */}
      <div>
        <span className="text-xs font-bold tracking-widest text-emerald-600 uppercase">Financial Literacy Master Plan</span>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-1">30-Day Financial Literacy Challenge</h1>
        <p className="text-sm text-gray-500 mt-2 max-w-2xl">
          Learn how money works, master budgeting, and track cash flows. Accumulate emergency funds, study investments (Stocks, Bonds, ETFs), and avoid fraud traps.
        </p>
      </div>

      {/* Cash Flow Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Baseline Monthly Income</span>
            <h3 className="text-2xl font-black text-gray-900 mt-1">${estimatedIncome}</h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign size={20} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Total Expenses Logged</span>
            <h3 className="text-2xl font-black text-red-600 mt-1">${totalSpent.toFixed(2)}</h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
            <TrendingDown size={20} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Total Savings Accumulated</span>
            <h3 className="text-2xl font-black text-indigo-600 mt-1">${totalSaved.toFixed(2)}</h3>
          </div>
          <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Target size={20} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Day selection and challenge details */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center justify-between">
              <span>Day Navigator (30 Days)</span>
              <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full font-bold">
                {db.financeDays.filter((d) => d.completed).length}/30 Done
              </span>
            </h2>

            <div className="grid grid-cols-5 gap-2.5" id="finance-days-grid">
              {db.financeDays.map((d) => {
                const isSelected = selectedDayNum === d.day;
                return (
                  <button
                    id={`finance-day-btn-${d.day}`}
                    key={d.day}
                    onClick={() => handleDaySelect(d.day)}
                    className={`h-11 rounded-xl text-xs font-bold flex flex-col items-center justify-center transition-all ${
                      d.completed
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100/50"
                        : isSelected
                        ? "bg-emerald-500 text-white shadow-md shadow-emerald-100 scale-105 border border-emerald-500"
                        : "bg-white text-gray-700 border border-gray-200 hover:border-emerald-200 hover:bg-emerald-50/20"
                    }`}
                  >
                    <span>D{d.day}</span>
                    {d.completed && <CheckCircle2 size={9} className="mt-0.5 fill-emerald-100" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Expense Add */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Quick Log Cash Flow</h3>
            <form onSubmit={handleAddExpense} className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Amount ($)</label>
                <input
                  id="finance-expense-amount"
                  type="number"
                  placeholder="e.g. 15.50"
                  value={newExpAmount || ""}
                  onChange={(e) => setNewExpAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs focus:bg-white focus:border-indigo-200"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Description</label>
                <input
                  id="finance-expense-desc"
                  type="text"
                  placeholder="What did you buy?"
                  value={newExpDesc}
                  onChange={(e) => setNewExpDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs focus:bg-white focus:border-indigo-200"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Category</label>
                  <select
                    id="finance-expense-cat"
                    value={newExpCategory}
                    onChange={(e) => setNewExpCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs focus:bg-white focus:outline-hidden"
                  >
                    <option>Food & Drinks</option>
                    <option>Education</option>
                    <option>Utilities</option>
                    <option>Transit</option>
                    <option>Entertainment</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Label</label>
                  <select
                    id="finance-expense-label"
                    value={newExpIsNeed ? "need" : "want"}
                    onChange={(e) => setNewExpIsNeed(e.target.value === "need")}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs focus:bg-white focus:outline-hidden font-bold"
                  >
                    <option value="need">Essential Need</option>
                    <option value="want">Discretionary Want</option>
                  </select>
                </div>
              </div>
              <button
                id="finance-add-expense-btn"
                type="submit"
                className="w-full bg-gray-900 hover:bg-black text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
              >
                Log Transaction
              </button>
            </form>
          </div>
        </div>

        {/* Workspace column */}
        <div className="lg:col-span-2 space-y-6">
          {selectedDay ? (
            <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-gray-50">
                <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                  Day {selectedDay.day} Finance Challenge
                </span>
                {selectedDay.completed && (
                  <span className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full font-bold flex items-center">
                    <CheckCircle2 size={12} className="mr-1 fill-emerald-100" /> Done
                  </span>
                )}
              </div>

              {/* Day Study Topic */}
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Today's Topic</span>
                  <h3 className="text-lg font-black text-gray-900 mt-1">{selectedDay.topic}</h3>
                </div>

                {/* Word of the day */}
                <div className="p-5 rounded-2xl bg-emerald-50/20 border border-emerald-100/50 space-y-2">
                  <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest block">Word of the Day</span>
                  <span className="text-base font-black text-gray-900">{selectedDay.wordOfTheDay}</span>
                  <p className="text-xs text-gray-600 leading-relaxed italic">{selectedDay.wordDefinition}</p>
                </div>

                {/* Exercise instruction */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-xs font-bold text-gray-700">Practice Task:</span>
                  <p className="text-xs text-gray-600">{selectedDay.practiceExercise}</p>
                </div>
              </div>

              {/* Money Journal interactive section */}
              <div className="pt-4 border-t border-gray-50 space-y-4">
                <h4 className="text-sm font-black text-gray-900 flex items-center">
                  <span>Step 2: Today's Money Journal (5 Minutes)</span>
                </h4>

                <div className="space-y-4 p-5 rounded-2xl bg-gray-50/50 border border-gray-100">
                  <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-gray-50">
                    <span className="text-xs font-semibold text-gray-700">Did you spend any money today?</span>
                    <div className="flex gap-2">
                      <button
                        id="journal-spend-yes"
                        onClick={() => setDidSpend(true)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all ${
                          didSpend ? "bg-red-500 text-white" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        Yes
                      </button>
                      <button
                        id="journal-spend-no"
                        onClick={() => setDidSpend(false)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all ${
                          !didSpend ? "bg-emerald-500 text-white" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        No
                      </button>
                    </div>
                  </div>

                  {didSpend && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                      <div>
                        <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">What did you spend it on?</label>
                        <input
                          id="journal-spent-on-input"
                          type="text"
                          placeholder="e.g. Starbucks Latte"
                          value={spentOn}
                          onChange={(e) => setSpentOn(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:border-indigo-200"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Amount Spent ($)</label>
                        <input
                          id="journal-spent-amount-input"
                          type="number"
                          placeholder="e.g. 5.50"
                          value={spentAmount || ""}
                          onChange={(e) => setSpentAmount(parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:border-indigo-200"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Was it a Need or Want?</label>
                        <div className="flex gap-2 mt-1">
                          <button
                            id="journal-label-need"
                            onClick={() => setIsNeed(true)}
                            className={`text-xs font-bold flex-1 py-2 rounded-xl transition-all ${
                              isNeed ? "bg-indigo-600 text-white" : "bg-white text-gray-600 border border-gray-200"
                            }`}
                          >
                            Need (Essential)
                          </button>
                          <button
                            id="journal-label-want"
                            onClick={() => setIsNeed(false)}
                            className={`text-xs font-bold flex-1 py-2 rounded-xl transition-all ${
                              !isNeed ? "bg-indigo-600 text-white" : "bg-white text-gray-600 border border-gray-200"
                            }`}
                          >
                            Want (Desire)
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Was it truly worth it?</label>
                        <div className="flex gap-2 mt-1">
                          <button
                            id="journal-worth-yes"
                            onClick={() => setWorthIt(true)}
                            className={`text-xs font-bold flex-1 py-2 rounded-xl transition-all ${
                              worthIt ? "bg-gray-800 text-white" : "bg-white text-gray-600 border border-gray-200"
                            }`}
                          >
                            Yes, valued
                          </button>
                          <button
                            id="journal-worth-no"
                            onClick={() => setWorthIt(false)}
                            className={`text-xs font-bold flex-1 py-2 rounded-xl transition-all ${
                              !worthIt ? "bg-gray-800 text-white" : "bg-white text-gray-600 border border-gray-200"
                            }`}
                          >
                            No, waste
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">What financial lesson or reflection did you learn today?</label>
                    <textarea
                      id="journal-lesson-textarea"
                      placeholder="e.g., Inflation diminishes my purchasing power if I sit on pure cash. Compound interest is extremely powerful over decades."
                      value={lessonLearned}
                      onChange={(e) => setLessonLearned(e.target.value)} // wait we can reuse state or bind to a local state. Actually let's just make it a local text area
                      className="w-full p-3 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 h-16 focus:outline-hidden focus:border-indigo-200"
                    />
                  </div>
                </div>

                <button
                  id="finance-submit-day-btn"
                  onClick={handleCompleteDay}
                  className="w-full flex items-center justify-center bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm py-3 rounded-xl shadow-md shadow-emerald-100 cursor-pointer"
                >
                  <CheckCircle2 size={16} className="mr-2" />
                  <span>Log Money Journal & Complete Challenge</span>
                </button>
              </div>

            </div>
          ) : null}

          {/* Transactions, savings, and books */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Expense Transaction History */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-gray-900">Recent Spending Ledger</h3>
              <div className="space-y-2 overflow-y-auto max-h-64 pr-1 scrollbar-thin">
                {db.expenses.map((e) => (
                  <div key={e.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl border border-gray-100 text-xs">
                    <div>
                      <span className="font-bold text-gray-800">{e.description}</span>
                      <div className="flex items-center space-x-1.5 mt-0.5 text-[10px] text-gray-400">
                        <span>{e.category}</span>
                        <span>•</span>
                        <span className={`font-semibold ${e.isNeed ? "text-indigo-600" : "text-amber-600"}`}>
                          {e.isNeed ? "Need" : "Want"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-red-600">-${e.amount.toFixed(2)}</span>
                      <button
                        onClick={() => handleDeleteExpense(e.id)}
                        className="text-gray-300 hover:text-red-500 p-1"
                      >
                        <Trash size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Savings Goals Stacks */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-gray-900">Savings Target Stacks</h3>
              
              <div className="space-y-4">
                {db.savingsGoals.map((g) => {
                  const percent = Math.round((g.current / g.target) * 100);
                  const isContributing = contribGoalId === g.id;

                  return (
                    <div key={g.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-bold text-xs text-gray-800 block">{g.title}</span>
                          <span className="text-[10px] text-gray-400 mt-0.5 block">Target Date: {g.targetDate}</span>
                        </div>
                        <span className="text-xs font-bold text-indigo-600">${g.current} / ${g.target}</span>
                      </div>

                      <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-indigo-600 h-full rounded-full transition-all" style={{ width: `${percent}%` }} />
                      </div>

                      {isContributing ? (
                        <div className="flex items-center gap-2 pt-2 animate-fade-in">
                          <input
                            type="number"
                            placeholder="Amount ($)"
                            value={contribAmount || ""}
                            onChange={(e) => setContribAmount(parseFloat(e.target.value) || 0)}
                            className="bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs w-24"
                          />
                          <button
                            onClick={() => handleContributeSavings(g.id)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setContribGoalId(null)}
                            className="text-gray-400 text-xs hover:underline"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="text-right">
                          <button
                            id={`contrib-save-btn-${g.id}`}
                            onClick={() => {
                              setContribGoalId(g.id);
                              setContribAmount(0);
                            }}
                            className="text-[10px] font-bold text-indigo-600 bg-white border border-indigo-100 px-2 py-1 rounded-lg hover:bg-indigo-50"
                          >
                            Contribute savings
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Book lists */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-gray-900">Financial Mastery Library</h3>
              <div className="space-y-4">
                {financeBooks.map((b) => (
                  <div key={b.id} className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-gray-800 leading-none">{b.title}</h4>
                        <span className="text-[10px] text-gray-400 mt-0.5 block">By {b.author}</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                        {b.progress}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={b.progress}
                      onChange={(e) => handleBookProgressChange(b.id, parseInt(e.target.value))}
                      className="w-full accent-emerald-500 bg-gray-100 rounded-lg cursor-pointer h-1.5"
                    />
                    <p className="text-[10px] text-gray-500 italic leading-relaxed">
                      Core Lesson: {b.notes}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* YouTube Tracker summary */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-gray-900 flex items-center justify-between">
                <span>YouTube Study Journals</span>
                <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">Videos</span>
              </h3>
              <div className="space-y-3">
                {db.youtubeTracker.map((v) => (
                  <div key={v.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
                    <div className="flex items-center space-x-2 text-[10px] font-bold text-emerald-600">
                      <Video size={12} />
                      <span>{v.channel} Channel</span>
                    </div>
                    <h4 className="text-xs font-bold text-gray-800 mt-0.5">{v.videoTitle}</h4>
                    <p className="text-[10px] text-gray-500 italic mt-1 leading-relaxed">
                      "Notes: {v.notes}"
                    </p>
                  </div>
                ))}
                <div className="text-xs text-gray-400 leading-relaxed text-center py-2 italic">
                  "Watch Humphrey Yang, Nischa, or The Plain Bagel. Focus on core lessons, not high speed video play."
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
