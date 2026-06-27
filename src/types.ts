/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Profile {
  name: string;
  email: string;
  avatarUrl: string;
}

export interface NotificationSettings {
  dailyStudy: boolean;
  weeklyReview: boolean;
  missedTasks: boolean;
  achievements: boolean;
}

export interface Settings {
  appName: string;
  darkMode: boolean;
  theme?: "light" | "dark" | "classy";
  notificationPreferences: NotificationSettings;
  dailyReminderTime: string;
  profile: Profile;
}

export interface CommDay {
  day: number;
  objective: string;
  speakingTopic: string;
  readingExercise: string;
  recordingReminder: string;
  reflectionQuestions: string[];
  completed: boolean;
  estimatedStudyTime: number; // in minutes
  recordingUrl?: string;
  reflectionAnswers?: string[];
  unlocked: boolean;
}

export interface CommHabits {
  dailyReadAloud: boolean;
  dailySpeakPractice: boolean;
  dailyRecordSelf: boolean;
  dailyListenReview: boolean;
  weeklyConversation: boolean;
  weeklyExplainIdea: boolean;
  weeklyTedTalk: boolean;
  weeklyCommVideo: boolean;
}

export interface TedTalk {
  id: string;
  title: string;
  date: string;
  notes: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  progress: number; // percentage
  notes: string;
  category: "communication" | "finance";
}

export interface YouTubeTracker {
  id: string;
  channel: string;
  videoTitle: string;
  date: string;
  notes: string;
}

export interface FinanceDay {
  day: number;
  topic: string;
  wordOfTheDay: string;
  wordDefinition: string;
  practiceExercise: string;
  completed: boolean;
  journalEntry?: FinanceJournalEntry;
}

export interface FinanceJournalEntry {
  didSpend: boolean;
  amount: number;
  spentOn: string;
  isNeed: boolean; // true = Need, false = Want
  worthIt: boolean;
  buyAgain: boolean;
  lessonLearned: string;
}

export interface Expense {
  id: string;
  date: string;
  amount: number;
  category: string;
  description: string;
  isNeed: boolean;
}

export interface SavingsGoal {
  id: string;
  title: string;
  target: number;
  current: number;
  targetDate: string;
}

export interface ProductDesignConcept {
  id: number;
  title: string;
  phase: string;
  completed: boolean;
}

export interface ProductDesignTask {
  id: string;
  title: string;
  completed: boolean;
  description: string;
}

export interface ProductDesignDay {
  dayIndex: number; // 1-7
  dayName: string; // e.g. Monday
  type: "Theory Day" | "Figma Practice Day" | "Hybrid Day";
  title: string;
  tasks: ProductDesignTask[];
  estimatedStudyTime: number; // minutes
  scheduleDetails: string;
  completed: boolean;
}

export interface ProductDesignWeeklyPlanner {
  weekId: string;
  guideName: string;
  uploadedAt: string;
  goals: string[];
  schedule: ProductDesignDay[];
  weeklyReviewQuestions: string[];
  weeklyReviewAnswers: string[];
  weeklyReviewCompleted: boolean;
  completedAt?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  type: "task" | "review" | "personal";
  completed: boolean;
  category: "communication" | "finance" | "design" | "general";
}

export interface Note {
  id: string;
  folderId: string;
  title: string;
  content: string; // Markdown supported
  tags: string[];
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NoteFolder {
  id: string;
  name: string;
  iconName: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  type: "daily" | "weekly" | "monthly";
  mood: "happy" | "calm" | "stressed" | "tired" | "motivated";
  reflectionText: string;
  wins: string[];
  mistakes: string[];
  lessons: string[];
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
  iconName: string;
  xpReward: number;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning";
  timestamp: string;
  read: boolean;
}

export interface DbSchema {
  settings: Settings;
  commDays: CommDay[];
  commHabits: CommHabits;
  tedTalks: TedTalk[];
  books: Book[];
  financeDays: FinanceDay[];
  expenses: Expense[];
  savingsGoals: SavingsGoal[];
  youtubeTracker: YouTubeTracker[];
  designConcepts: ProductDesignConcept[];
  designPlannersHistory: ProductDesignWeeklyPlanner[];
  currentDesignPlanner: ProductDesignWeeklyPlanner | null;
  calendarEvents: CalendarEvent[];
  noteFolders: NoteFolder[];
  notes: Note[];
  journalEntries: JournalEntry[];
  achievements: Achievement[];
  notifications: SystemNotification[];
  xp: number;
  level: number;
  streak: number;
  lastStudyDate: string; // YYYY-MM-DD
  totalHoursStudied: number;
}
