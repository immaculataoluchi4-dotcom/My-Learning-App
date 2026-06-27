/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Send,
  User,
  Cpu,
  Bookmark,
  Compass,
  FileText,
  Clock,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import { DbSchema } from "../types.js";

interface AIAssistantViewProps {
  db: DbSchema;
}

interface ChatMessage {
  sender: "user" | "ai";
  text: string;
}

export default function AIAssistantView({ db }: AIAssistantViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "ai",
      text: `Hello ${db.settings.profile.name}! I am your Personal Learning Assistant, powered by Gemini.

I am fully grounded on your actual completed days, active product design goals, notes, and money journal reflections.

How can I help you optimize your training today? Choose a query below or type your own question.`,
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Suggestions
  const SUGGESTIONS = [
    "What should I learn today?",
    "What are tomorrow's tasks?",
    "What did I complete this week?",
    "Summarize my Product Design syllabus.",
    "What should I revise today?",
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Send message to Express API
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    // Add user message
    const updatedMessages = [...messages, { sender: "user", text: textToSend }];
    setMessages(updatedMessages as any);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: textToSend }),
      });

      const data = await response.json();
      setIsLoading(false);

      if (response.ok) {
        setMessages((prev) => [...prev, { sender: "ai", text: data.reply }]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            text: `Failed to contact server companion: ${data.error || "Unknown Error"}. Please check your GEMINI_API_KEY settings inside Secrets.`,
          },
        ]);
      }
    } catch (err: any) {
      setIsLoading(false);
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: `A connection error occurred: ${err.message}. Please verify the backend dev server is fully compiled.`,
        },
      ]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 h-screen flex flex-col justify-between" id="assistant-container">
      {/* Top Brand Banner */}
      <div className="pb-4 border-b border-gray-50 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">Grounded Smart Companion</span>
          <h1 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight mt-1">Syllabus Tutor</h1>
        </div>
        <div className="flex items-center space-x-1.5 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">
          <Sparkles size={12} className="animate-pulse" />
          <span>Gemini AI Cognitive Unit</span>
        </div>
      </div>

      {/* Chat Messages Log Area */}
      <div className="flex-1 overflow-y-auto py-6 space-y-4 pr-1 scrollbar-thin max-h-[460px]" id="chat-messages-container">
        {messages.map((m, idx) => {
          const isAi = m.sender === "ai";
          return (
            <div
              key={idx}
              className={`flex items-start max-w-2xl ${
                isAi ? "mr-auto space-x-3 text-left" : "ml-auto space-x-3 flex-row-reverse text-right"
              }`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                isAi ? "bg-indigo-50 text-indigo-600" : "bg-gray-900 text-white"
              }`}>
                {isAi ? <Cpu size={14} /> : <User size={14} />}
              </div>

              <div className={`p-4 rounded-2xl text-xs md:text-sm leading-relaxed ${
                isAi
                  ? "bg-white text-gray-800 border border-gray-100 whitespace-pre-wrap"
                  : "bg-indigo-600 text-white text-left"
              }`}>
                {m.text}
              </div>
            </div>
          );
        })}

        {/* Loading Bubble */}
        {isLoading && (
          <div className="flex items-start space-x-3 mr-auto max-w-md">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Cpu size={14} className="animate-pulse" />
            </div>
            <div className="bg-white text-gray-500 border border-gray-100 p-4 rounded-2xl text-xs flex items-center space-x-2">
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0s" }} />
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0.15s" }} />
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }} />
              <span className="font-mono text-[10px] pl-2 font-medium">Assistant is thinking...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompts click list */}
      <div className="space-y-2 pt-4 border-t border-gray-50 bg-white">
        <span className="text-[10px] font-bold uppercase text-gray-400 block tracking-wider">Quick Suggestions</span>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s, i) => (
            <button
              id={`assistant-suggest-btn-${i}`}
              key={i}
              onClick={() => handleSendMessage(s)}
              className="text-[11px] font-bold text-gray-600 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-700 px-3 py-1.5 rounded-xl border border-gray-100 transition-all cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Chat input form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="flex items-center gap-2 pt-2"
        >
          <input
            id="assistant-chat-input"
            type="text"
            value={inputText}
            placeholder="Type your question about your schedule, notes, goals, or financial entries here..."
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100 text-xs focus:outline-hidden focus:bg-white focus:border-indigo-200"
            required
            disabled={isLoading}
          />
          <button
            id="assistant-send-btn"
            type="submit"
            className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-md shadow-indigo-100 transition-all hover:translate-x-0.5 cursor-pointer"
            disabled={isLoading}
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
