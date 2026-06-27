/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { getInitialDbState } from "./src/dbInit.js";
import { DbSchema, ProductDesignWeeklyPlanner, CalendarEvent } from "./src/types.js";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

export const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

// Middleware
app.use(express.json({ limit: "25mb" }));

// Initialize DB if not exists
function readDb(): DbSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading db file, regenerating defaults", error);
  }
  const defaultState = getInitialDbState();
  writeDb(defaultState);
  return defaultState;
}

function writeDb(data: DbSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing db file", error);
  }
}

// Ensure database file is initialized on startup
let db = readDb();

// Shared Gemini SDK client
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// API Routes

// Get full DB state
app.get("/api/db", (req, res) => {
  db = readDb();
  res.json(db);
});

// Update entire/part of DB state
app.post("/api/db", (req, res) => {
  db = req.body;
  writeDb(db);
  res.json({ success: true, db });
});

// Export database backup as direct JSON download
app.get("/api/db/export", (req, res) => {
  db = readDb();
  res.setHeader("Content-disposition", "attachment; filename=learning_system_backup.json");
  res.setHeader("Content-type", "application/json");
  res.send(JSON.stringify(db, null, 2));
});

// Import database backup
app.post("/api/db/import", (req, res) => {
  try {
    const importedData = req.body;
    if (importedData && typeof importedData === "object" && importedData.settings && importedData.commDays) {
      db = importedData;
      writeDb(db);
      res.json({ success: true, db });
    } else {
      res.status(400).json({ error: "Invalid backup format. Missing required fields." });
    }
  } catch (err: any) {
    res.status(500).json({ error: "Failed to parse and import backup data." });
  }
});

// AI upload endpoint for Product Design Guide
app.post("/api/design/upload", async (req, res) => {
  const { fileName, fileType, fileContent, rawText } = req.body;

  if (!ai) {
    return res.status(500).json({
      error: "Gemini API key is missing. Please add your GEMINI_API_KEY in Settings > Secrets.",
    });
  }

  try {
    let extractedText = rawText || "";
    let imagePart: any = null;

    if (fileContent && fileType.startsWith("image/")) {
      imagePart = {
        inlineData: {
          mimeType: fileType,
          data: fileContent, // base64 string
        },
      };
    } else if (fileContent && fileType === "application/pdf") {
      // Gemini models support native PDF document ingestion directly via base64 inlineData!
      imagePart = {
        inlineData: {
          mimeType: "application/pdf",
          data: fileContent,
        },
      };
    } else if (fileContent && !extractedText) {
      // Decode text-based base64 (txt, markdown, csv)
      extractedText = Buffer.from(fileContent, "base64").toString("utf-8");
    }

    const systemInstruction = `You are an expert Senior UX Designer, Product Designer, and AI Educational Planner.
Your job is to read an uploaded learning material/weekly guide and generate a complete, structured, highly professional weekly study schedule matching the provided JSON format.

A week consists of EXACTLY 7 days (Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday).
You MUST classify each day into one of three Modes:
1. "Theory Day" (no Figma, focusing on UX concepts, design psychology, product thinking, or app teardowns)
2. "Figma Practice Day" (practical work, recreating UI, building grids, auto-layout, or design systems in Figma)
3. "Hybrid Day" (mixed study and practice: e.g. reading a concept for 45 mins then prototyping in Figma for 2 hours)

Format the response EXACTLY as a JSON object with this schema:
{
  "guideName": "A descriptive name for this week's guide",
  "goals": ["Goal 1", "Goal 2", "Goal 3"],
  "schedule": [
    {
      "dayIndex": 1,
      "dayName": "Monday",
      "type": "Theory Day" | "Figma Practice Day" | "Hybrid Day",
      "title": "A highly descriptive, engaging title for today's topic",
      "tasks": [
        { "id": "task_1", "title": "Specific action-oriented study task", "completed": false, "description": "Short explanation of what to study/do." }
      ],
      "estimatedStudyTime": 60, // estimate in minutes (e.g. 60, 90, 120, 150)
      "scheduleDetails": "A short recommended daily timeline (e.g., '10:00 AM - read theory, 11:00 AM - summarize notes')",
      "completed": false
    }
  ],
  "weeklyReviewQuestions": ["Question 1", "Question 2", "Question 3"]
}

Ensure to make tasks precise, highly practical, and tailored to the uploaded material. Generate exactly 7 days of schedule, in order from Monday to Sunday. Do not return any other text besides the JSON object.`;

    const contents: any[] = [];
    if (imagePart) {
      contents.push(imagePart);
    }
    contents.push({
      text: `Analyze the following file (${fileName}) and construct a comprehensive 7-day personalized study schedule following the guidelines.
      
      File textual content or context:
      ${extractedText}
      
      Output the structured JSON format precisely.`,
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            guideName: { type: Type.STRING },
            goals: { type: Type.ARRAY, items: { type: Type.STRING } },
            schedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayIndex: { type: Type.INTEGER },
                  dayName: { type: Type.STRING },
                  type: { type: Type.STRING },
                  title: { type: Type.STRING },
                  tasks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        completed: { type: Type.BOOLEAN },
                        description: { type: Type.STRING },
                      },
                      required: ["id", "title", "completed", "description"],
                    },
                  },
                  estimatedStudyTime: { type: Type.INTEGER },
                  scheduleDetails: { type: Type.STRING },
                  completed: { type: Type.BOOLEAN },
                },
                required: ["dayIndex", "dayName", "type", "title", "tasks", "estimatedStudyTime", "scheduleDetails", "completed"],
              },
            },
            weeklyReviewQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["guideName", "goals", "schedule", "weeklyReviewQuestions"],
        },
      },
    });

    const plannerData = JSON.parse(response.text || "{}");

    // Add unique IDs and server timestamps
    const weekId = `week_${Date.now()}`;
    const newPlanner: ProductDesignWeeklyPlanner = {
      weekId,
      guideName: plannerData.guideName || "Custom Weekly Product Design Guide",
      uploadedAt: new Date().toISOString(),
      goals: plannerData.goals || ["Master current concepts"],
      schedule: (plannerData.schedule || []).map((day: any) => ({
        ...day,
        completed: false,
        tasks: (day.tasks || []).map((task: any, index: number) => ({
          ...task,
          id: `design_${weekId}_d${day.dayIndex}_t${index}`,
          completed: false,
        })),
      })),
      weeklyReviewQuestions: plannerData.weeklyReviewQuestions || ["What was the most important concept?", "Where did you struggle?", "What is next?"],
      weeklyReviewAnswers: ["", "", ""],
      weeklyReviewCompleted: false,
    };

    // Update DB
    db = readDb();
    if (db.currentDesignPlanner) {
      db.designPlannersHistory.push(db.currentDesignPlanner);
    }
    db.currentDesignPlanner = newPlanner;

    // Create Calendar Events for newly scheduled days
    const today = new Date();
    newPlanner.schedule.forEach((day, index) => {
      const eventDate = new Date(today);
      eventDate.setDate(today.getDate() + index);
      const dateString = eventDate.toISOString().split("T")[0];

      const newEvent: CalendarEvent = {
        id: `ev_design_${newPlanner.weekId}_d${day.dayIndex}`,
        title: `PD Day ${day.dayIndex}: ${day.title} (${day.type})`,
        date: dateString,
        type: "task",
        completed: false,
        category: "design",
      };
      db.calendarEvents.push(newEvent);
    });

    // Add notification
    db.notifications.unshift({
      id: `notif_${Date.now()}`,
      title: "New AI Study Planner Ready!",
      message: `Successfully parsed "${newPlanner.guideName}" and generated a custom 7-day Product Design study track. Check your dashboard!`,
      type: "success",
      timestamp: new Date().toISOString(),
      read: false,
    });

    // Award XP for uploading
    db.xp += 150;
    const unlockedAch = db.achievements.find((ach) => ach.id === "design-upload");
    if (unlockedAch && !unlockedAch.unlocked) {
      unlockedAch.unlocked = true;
      unlockedAch.unlockedAt = new Date().toISOString();
      db.xp += unlockedAch.xpReward;
      db.notifications.unshift({
        id: `notif_${Date.now() + 1}`,
        title: "Achievement Unlocked: " + unlockedAch.title,
        message: unlockedAch.description,
        type: "success",
        timestamp: new Date().toISOString(),
        read: false,
      });
    }

    writeDb(db);
    res.json({ success: true, planner: newPlanner, db });
  } catch (error: any) {
    console.error("Error generating planner via Gemini", error);
    res.status(500).json({ error: error.message || "Failed to generate weekly planner using AI." });
  }
});

// AI Assistant Endpoint - smart, context grounded assistant
app.post("/api/assistant/chat", async (req, res) => {
  const { message, chatHistory } = req.body;

  if (!ai) {
    return res.status(500).json({
      error: "Gemini API key is missing. Please add your GEMINI_API_KEY in Settings > Secrets.",
    });
  }

  try {
    db = readDb();

    // Collect rich system context
    const appName = db.settings.appName || "Personal Learning System";
    const userProfile = db.settings.profile;
    const currentCommDay = db.commDays.find((d) => !d.completed) || db.commDays[db.commDays.length - 1];
    const currentFinDay = db.financeDays.find((d) => !d.completed) || db.financeDays[db.financeDays.length - 1];
    const activePlanner = db.currentDesignPlanner;

    const notesSummary = db.notes
      .slice(0, 5)
      .map((n) => `Note: "${n.title}"\nContent Preview: ${n.content.slice(0, 150)}...`)
      .join("\n\n");

    const journalSummary = db.journalEntries
      .slice(0, 3)
      .map((j) => `Reflect Date: ${j.date}\nWins: ${j.wins.join(", ")}\nLessons: ${j.lessons.join(", ")}`)
      .join("\n\n");

    const systemInstruction = `You are the core AI Learning Companion inside ${userProfile.name}'s highly customized "${appName}".
You are an expert Senior Full-Stack Software Engineer, Product Designer, Financial Educator, and Elite Communications Coach.

Your job is to answer questions, explain concepts, and suggest daily study outlines.
Always be encouraging, insightful, precise, and practical. Use a clean Apple/Notion style aesthetic in your writing: structured lists, bold key points, and readable layout.

Ground all your answers using ${userProfile.name}'s real current progress in this application:
- User Name: ${userProfile.name}
- Email: ${userProfile.email}
- Current Level: ${db.level} (XP: ${db.xp})
- Daily Streak: ${db.streak} days
- Current Communication Challenge: Day ${currentCommDay?.day || 30} ("${currentCommDay?.objective || "Mastery"}")
- Current Finance Challenge: Day ${currentFinDay?.day || 30} ("${currentFinDay?.topic || "Final Review"}")
- Current Active Product Design Guide: "${activePlanner?.guideName || "None uploaded yet"}"
  Goals: ${activePlanner?.goals.join(", ") || "No current goals"}

Here are some of their recent Notes:
${notesSummary || "None created yet."}

Here are some of their recent Journal entries (wins/lessons):
${journalSummary || "No reflections logged yet."}

Use this rich personal state to respond deeply. E.g. if asked "What should I learn today?", review their Day ${currentCommDay?.day || 1} Communication, Day ${currentFinDay?.day || 1} Finance, and today's active Product Design schedule, and lay out an elegant daily routine.
Explain any UX design, finance, or speaking formula using clear models (like Point-Reason-Example, Needs vs Wants, or Theory-Practice-Hybrid). Maintain professional elegance.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: message,
      config: {
        systemInstruction,
      },
    });
    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Error in AI Companion chat", error);
    res.status(500).json({ error: error.message || "Failed to communicate with AI Companion." });
  }
});

// Start standalone server in production or if not loaded as a Vite dev middleware module
if (process.env.NODE_ENV === "production" || !process.env.VITE_DEV) {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  
  // API routes are defined above, so this acts as the client-side SPA fallback
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
