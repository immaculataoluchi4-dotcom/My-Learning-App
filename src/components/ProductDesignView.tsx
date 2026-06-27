/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import {
  Sparkles,
  Layers,
  UploadCloud,
  FileText,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Cpu,
  Bookmark,
  Share2,
  Info,
  Calendar,
} from "lucide-react";
import { DbSchema, ProductDesignWeeklyPlanner, ProductDesignConcept } from "../types.js";

interface ProductDesignViewProps {
  db: DbSchema;
  updateDb: (newDb: DbSchema) => void;
}

export default function ProductDesignView({ db, updateDb }: ProductDesignViewProps) {
  const [dragActive, setDragActive] = useState(false);
  const [guideText, setGuideText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  // Weekly review answers
  const [reviewAnswers, setReviewAnswers] = useState<string[]>(["", "", ""]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activePlanner = db.currentDesignPlanner;

  // Loading quotes cycle
  const loadingMessages = [
    "Uploading curriculum guides to system cloud...",
    "Contacting Gemini AI cognitive parser...",
    "Deconstructing document contents into core concepts...",
    "Separating Theory Days from interactive Figma Practice Days...",
    "Drafting daily timelines and action checklists...",
    "Structuring 3-column Auto Layout grid schedules...",
    "Finalizing customized 7-day dashboard bento..."
  ];

  // Quick simulation timer for loading visual feedback
  const startLoadingAnimation = () => {
    setIsLoading(true);
    setLoadingStep(0);
    const interval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev >= loadingMessages.length - 1) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 2500);
    return interval;
  };

  // Pure canvas confetti generator
  const triggerConfetti = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#4F46E5", "#06B6D4", "#F59E0B", "#10B981", "#EC4899"];
    const particles: any[] = [];

    for (let i = 0; i < 150; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height + 20,
        vx: (Math.random() - 0.5) * 15,
        vy: -Math.random() * 20 - 10,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: Math.random() * 10 - 5,
        gravity: 0.4,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      particles.forEach((p) => {
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;

        if (p.y < canvas.height && p.x > 0 && p.x < canvas.width) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
      });

      if (alive) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    animate();
  };

  // Drag and drop event handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await processUploadedFile(file);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await processUploadedFile(file);
    }
  };

  // Convert and send file to backend
  const processUploadedFile = async (file: File) => {
    const loadingInterval = startLoadingAnimation();

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Content = (reader.result as string).split(",")[1];
        
        const response = await fetch("/api/design/upload", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type,
            fileContent: base64Content,
          }),
        });

        const data = await response.json();
        clearInterval(loadingInterval);
        setIsLoading(false);

        if (response.ok) {
          updateDb(data.db);
          triggerConfetti();
        } else {
          alert(data.error || "Failed to generate schedule from the document.");
        }
      } catch (err: any) {
        clearInterval(loadingInterval);
        setIsLoading(false);
        alert("Failed to process file upload: " + err.message);
      }
    };

    if (file.type.startsWith("image/") || file.type === "application/pdf") {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
  };

  // Upload manual raw guide text
  const handleUploadRawText = async () => {
    if (!guideText.trim()) return;
    const loadingInterval = startLoadingAnimation();

    try {
      const response = await fetch("/api/design/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileName: "Manual-Paste-Guide.md",
          fileType: "text/markdown",
          rawText: guideText,
        }),
      });

      const data = await response.json();
      clearInterval(loadingInterval);
      setIsLoading(false);

      if (response.ok) {
        updateDb(data.db);
        setGuideText("");
        triggerConfetti();
      } else {
        alert(data.error || "Failed to generate guide.");
      }
    } catch (err: any) {
      clearInterval(loadingInterval);
      setIsLoading(false);
      alert("Failed to run cognitive planner: " + err.message);
    }
  };

  // Toggle tasks inside Product Design view
  const handleToggleTask = (dayIndex: number, taskIndex: number) => {
    if (!activePlanner) return;

    const updatedSchedule = activePlanner.schedule.map((day) => {
      if (day.dayIndex === dayIndex) {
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

    const isAllScheduleComplete = updatedSchedule.every((day) => day.completed);

    const updatedPlanner: ProductDesignWeeklyPlanner = {
      ...activePlanner,
      schedule: updatedSchedule,
    };

    const taskVal = !activePlanner.schedule.find((d) => d.dayIndex === dayIndex)?.tasks[taskIndex].completed;
    const xpReward = taskVal ? 30 : -30;

    const updatedDb = {
      ...db,
      currentDesignPlanner: updatedPlanner,
      xp: db.xp + xpReward,
    };

    updateDb(updatedDb);

    if (taskVal) {
      triggerConfetti();
    }
  };

  // Complete weekly review answers
  const handleSubmitWeeklyReview = () => {
    if (!activePlanner) return;
    
    const updatedPlanner: ProductDesignWeeklyPlanner = {
      ...activePlanner,
      weeklyReviewAnswers: reviewAnswers,
      weeklyReviewCompleted: true,
      completedAt: new Date().toISOString(),
    };

    // Huge XP Reward for grading!
    const newXp = db.xp + 500;
    
    // Add calendar event completion
    const updatedEvents = db.calendarEvents.map((ev) => {
      if (ev.id.startsWith(`ev_design_${activePlanner.weekId}`)) {
        return { ...ev, completed: true };
      }
      return ev;
    });

    // Check achievement for design completed tasks
    const updatedAchievements = db.achievements.map((ach) => {
      if (ach.id === "design-tasks" && !ach.unlocked) {
        return { ...ach, unlocked: true, unlockedAt: new Date().toISOString() };
      }
      return ach;
    });

    updateDb({
      ...db,
      currentDesignPlanner: null, // archives from dashboard
      designPlannersHistory: [updatedPlanner, ...db.designPlannersHistory],
      calendarEvents: updatedEvents,
      achievements: updatedAchievements,
      xp: newXp,
      notifications: [
        {
          id: `notif_pd_review_${Date.now()}`,
          title: "Week Review Graduated! 🎉",
          message: `Incredible work completing the design guide review answers. +500 XP rewarded! Guide has been saved to your completed History.`,
          type: "success",
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...db.notifications,
      ],
    });

    setReviewAnswers(["", "", ""]);
    triggerConfetti();
  };

  // Toggle Curriculum Phases 1-12 Checklist
  const handleToggleConcept = (conceptId: number) => {
    const updatedConcepts = db.designConcepts.map((c) => {
      if (c.id === conceptId) {
        return { ...c, completed: !c.completed };
      }
      return c;
    });

    const isCompleted = !db.designConcepts.find((c) => c.id === conceptId)?.completed;
    const xpReward = isCompleted ? 50 : -50;

    updateDb({
      ...db,
      designConcepts: updatedConcepts,
      xp: db.xp + xpReward,
    });

    if (isCompleted) {
      triggerConfetti();
    }
  };

  // Curriculums grouped by phase
  const groupedCurriculum: { [key: string]: ProductDesignConcept[] } = {};
  db.designConcepts.forEach((c) => {
    if (!groupedCurriculum[c.phase]) {
      groupedCurriculum[c.phase] = [];
    }
    groupedCurriculum[c.phase].push(c);
  });

  const designConceptsCompleted = db.designConcepts.filter((c) => c.completed).length;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fade-in relative" id="design-container">
      
      {/* Global canvas overlays for confetti animation */}
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-50 w-full h-full" />

      {/* Page Header */}
      <div>
        <span className="text-xs font-bold tracking-widest text-purple-600 uppercase">AI Learning Planner</span>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-1">Product Design Master Workspace</h1>
        <p className="text-sm text-gray-500 mt-2 max-w-2xl">
          Upload any text, syllabus, weekly guides, images, or PDFs. Our AI companion will instantly organize structured checklists on your dashboard, categorizing days into theory, Figma practice, or hybrid sessions.
        </p>
      </div>

      {/* Loading overlay when Gemini is parsing */}
      {isLoading && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-white animate-fade-in">
          <div className="max-w-md w-full text-center space-y-6">
            {/* Spinning Indicator */}
            <div className="w-16 h-14 mx-auto relative flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-lg text-white">Generating AI Blueprint</h3>
              <p className="text-sm text-slate-200 tracking-wide font-mono h-12">
                "{loadingMessages[loadingStep]}"
              </p>
            </div>
            <div className="text-[10px] text-slate-400">
              This process utilizes cognitive Gemini reasoning to layout perfect study days. Please hold on.
            </div>
          </div>
        </div>
      )}

      {/* Main grids: AI schedule builder, interactive planner, Phase ladder */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Document uploader & Static guidelines */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* File Upload drag card */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-900">Upload Weekly Guide</h3>
            
            <div
              id="drag-drop-zone"
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                dragActive
                  ? "border-indigo-500 bg-indigo-50/30"
                  : "border-gray-200 bg-gray-50/50 hover:bg-gray-50 hover:border-gray-300"
              }`}
            >
              <input
                id="pd-file-upload-input"
                type="file"
                multiple={false}
                onChange={handleFileChange}
                className="hidden"
                accept="application/pdf,image/*,text/plain,text/markdown"
              />
              <label htmlFor="pd-file-upload-input" className="cursor-pointer space-y-3 block">
                <UploadCloud size={32} className="mx-auto text-gray-400" />
                <div className="text-xs text-gray-600">
                  <span className="font-bold text-indigo-600 hover:text-indigo-800">Click to upload</span> or drag & drop
                </div>
                <div className="text-[10px] text-gray-400 font-medium">
                  Supports PDF, Markdown, Plain Text, or images
                </div>
              </label>
            </div>

            {/* Paste guide fallback */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-gray-700">Or Paste Weekly syllabus details:</div>
              <textarea
                id="pd-rawtext-textarea"
                placeholder="Paste guide contents, bullet goals, or daily theory text here..."
                value={guideText}
                onChange={(e) => setGuideText(e.target.value)}
                className="w-full h-24 p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs placeholder-gray-400 focus:outline-hidden focus:bg-white focus:border-indigo-200 resize-none"
              />
              <button
                id="pd-generate-planner-btn"
                onClick={handleUploadRawText}
                className="w-full flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer shadow-xs"
              >
                <span>Let Gemini AI Build Schedule</span>
              </button>
            </div>
          </div>

          {/* Core system guidelines */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-900">Weekly System Rules</h3>
            <div className="space-y-3 text-xs text-gray-600">
              <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl">
                <span className="font-bold text-blue-800 block">Consistency Rule (Non-Negotiable)</span>
                Even on bad days: complete at least 30 minutes of theory learning or app analysis. Never break the study chain entirely.
              </div>
              <div className="p-3 bg-purple-50/50 border border-purple-100 rounded-xl">
                <span className="font-bold text-purple-800 block">Daily Output Rule</span>
                Every single day, produce exactly one tangible artifact: a mockup screen, a case study review, or a simple learning summary.
              </div>
              <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                <span className="font-bold text-emerald-800 block">Feedback Systems</span>
                To evolve, seek continuous feedback. Use self-checklists, AI audits, design portfolios, and post online on LinkedIn.
              </div>
            </div>
          </div>

        </div>

        {/* Right Columns - 2/3 wide for planner grid & phase checklist */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Active Planner schedule */}
          {activePlanner ? (
            <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-xs space-y-6 animate-fade-in">
              <div className="flex items-center justify-between pb-4 border-b border-gray-50">
                <div>
                  <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">Active Planner schedule</span>
                  <h2 className="text-lg font-black text-gray-900 mt-1">{activePlanner.guideName}</h2>
                </div>
                <span className="text-[10px] text-gray-400 font-mono">
                  Uploaded: {new Date(activePlanner.uploadedAt).toLocaleDateString()}
                </span>
              </div>

              {/* Goals list */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Weekly Goals Targets</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {activePlanner.goals.map((goal, i) => (
                    <div key={i} className="flex items-center text-xs text-gray-700 bg-gray-50 px-3 py-2.5 rounded-xl border border-gray-100">
                      <Bookmark size={12} className="text-indigo-600 mr-2 flex-shrink-0" />
                      <span>{goal}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 7 Days scheduled list */}
              <div className="space-y-4 pt-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Daily study outlines & deliverables</span>
                
                <div className="space-y-4">
                  {activePlanner.schedule.map((day) => {
                    const isTheory = day.type === "Theory Day";
                    const isFigma = day.type === "Figma Practice Day";
                    
                    return (
                      <div key={day.dayIndex} className="border border-gray-100 rounded-2xl overflow-hidden shadow-2xs">
                        {/* Day Header */}
                        <div className={`px-4 py-3 flex items-center justify-between ${
                          isTheory ? "bg-blue-50/50" : isFigma ? "bg-purple-50/50" : "bg-emerald-50/50"
                        }`}>
                          <div className="flex items-center space-x-2">
                            <span className={`text-xs font-black uppercase ${
                              isTheory ? "text-blue-700" : isFigma ? "text-purple-700" : "text-emerald-700"
                            }`}>
                              {day.dayName}
                            </span>
                            <span className="text-gray-400 text-xs">|</span>
                            <span className="text-xs font-semibold text-gray-800">{day.title}</span>
                          </div>

                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] text-gray-400 font-mono">Est: {day.estimatedStudyTime}m</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isTheory ? "bg-blue-100/50 text-blue-800" : isFigma ? "bg-purple-100/50 text-purple-800" : "bg-emerald-100/50 text-emerald-800"
                            }`}>
                              {day.type}
                            </span>
                          </div>
                        </div>

                        {/* Day Tasks checklist */}
                        <div className="p-4 bg-white space-y-2">
                          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Action Checklist</span>
                          {day.tasks.map((task, taskIdx) => (
                            <div
                              id={`pd-planner-day-${day.dayIndex}-task-${taskIdx}`}
                              key={task.id}
                              onClick={() => handleToggleTask(day.dayIndex, taskIdx)}
                              className="flex items-start p-3 bg-gray-50 hover:bg-gray-100/50 border border-gray-100/50 rounded-xl cursor-pointer transition-all"
                            >
                              <div className="pt-0.5 mr-2.5">
                                <input
                                  type="checkbox"
                                  checked={task.completed}
                                  readOnly
                                  className="w-4 h-4 text-indigo-600 border-gray-300 rounded-sm"
                                />
                              </div>
                              <div className="flex-1">
                                <span className={`text-xs font-bold text-gray-800 ${task.completed ? "line-through text-gray-400" : ""}`}>
                                  {task.title}
                                </span>
                                <span className="text-[11px] text-gray-400 block leading-tight mt-0.5">{task.description}</span>
                              </div>
                            </div>
                          ))}
                          <div className="text-[10px] text-gray-400 italic pt-1">
                            Recommended Timeline: {day.scheduleDetails}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Weekly review Answers Form */}
              <div className="pt-4 border-t border-gray-50 space-y-4">
                <div>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Weekly Review Questions</span>
                  <p className="text-xs text-gray-500 mt-1">Reflect deeply on what you did, mistakes made, and concepts learned before complete graduation.</p>
                </div>

                <div className="space-y-3">
                  {activePlanner.weeklyReviewQuestions.map((q, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 block">{idx + 1}. {q}</label>
                      <textarea
                        id={`pd-review-answer-textarea-${idx}`}
                        placeholder="Write down your reflection notes or summary details..."
                        value={reviewAnswers[idx]}
                        onChange={(e) => {
                          const updated = [...reviewAnswers];
                          updated[idx] = e.target.value;
                          setReviewAnswers(updated);
                        }}
                        className="w-full h-16 p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs placeholder-gray-400 focus:outline-hidden focus:bg-white focus:border-indigo-200"
                      />
                    </div>
                  ))}
                </div>

                <button
                  id="pd-submit-weeklyreview-btn"
                  onClick={handleSubmitWeeklyReview}
                  className="w-full flex items-center justify-center bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm py-3 rounded-xl shadow-md shadow-purple-100 cursor-pointer"
                >
                  <CheckCircle2 size={16} className="mr-2" />
                  <span>Submit Weekly Reflection & Archive Plan (+500 XP)</span>
                </button>
              </div>

            </div>
          ) : (
            <div className="bg-indigo-50/50 border border-dashed border-indigo-200 rounded-2xl p-10 text-center space-y-3">
              <UploadCloud size={40} className="mx-auto text-indigo-400" />
              <h4 className="font-bold text-gray-900 text-base">Generate Weekly Design Schedule</h4>
              <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
                Upload your study materials (or paste syllabus text in the card on the left). The cognitive AI companion will deconstruct everything and populate your schedule.
              </p>
            </div>
          )}

          {/* Curriculum Phase ladder (63 concepts total) */}
          <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-50">
              <div>
                <h3 className="text-lg font-black text-gray-900 tracking-tight">Personal Curriculum Phase Ladder</h3>
                <p className="text-xs text-gray-400 mt-1">Beginner to Job Ready Roadmap. Toggle concepts you master to gain +50 XP each!</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-black text-purple-600 block">Status: {designConceptsCompleted} / 63 Completed</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Progress track</span>
              </div>
            </div>

            <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
              {Object.keys(groupedCurriculum).map((phaseName) => (
                <div key={phaseName} className="space-y-2.5">
                  <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">{phaseName}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {groupedCurriculum[phaseName].map((c) => (
                      <div
                        id={`pd-curriculum-concept-${c.id}`}
                        key={c.id}
                        onClick={() => handleToggleConcept(c.id)}
                        className={`flex items-center p-3 rounded-xl border transition-all cursor-pointer ${
                          c.completed
                            ? "bg-emerald-50/30 border-emerald-100 text-emerald-800"
                            : "bg-gray-50/50 border-gray-100 text-gray-700 hover:border-gray-200"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={c.completed}
                          readOnly
                          className="w-4 h-4 text-emerald-600 border-gray-300 rounded-sm focus:ring-emerald-500 mr-2.5"
                        />
                        <span className={`text-xs font-bold ${c.completed ? "line-through text-gray-400" : ""}`}>
                          {c.id}. {c.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
