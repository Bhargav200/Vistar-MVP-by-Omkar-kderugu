// Imports are consolidated below
import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  MessageSquare,
  Layout,
  Settings,
  Plus,
  Search,
  Brain,
  Target,
  Clock,
  CheckCircle,
  Play,
  Pause,
  RotateCcw,
  Trash2,
  ExternalLink,
  Sparkles,
  ChevronRight,
  User,
  GraduationCap,
  Zap,
  HelpCircle,
  FileText,
  RefreshCw,
  LogOut,
  Save,
  Video,
  Mic,
  Image as ImageIcon,
  Link as LinkIcon,
  X,
  Filter,
  MoreVertical,
  Send,
  Youtube,
  ImageIcon as Picture,
  Film,
  Camera,
  Paperclip,
  Menu,
  Gamepad2,
  Trophy,
  ClipboardCheck,
  Code,
  Activity,
  Globe,
  DollarSign,
  Calendar,
  Wrench,
  Bot,
  BarChart2,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithCustomToken,
  signInAnonymously,
  onAuthStateChanged,
  signOut
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  getDoc
} from "firebase/firestore";
import { app, auth, db } from "./firebase";

/**
 * Vistar MVP - Complete Student Super App (Final Compiled Version)
 * * CORE FEATURES:
 * 1. Mobile-First Responsive Design (Sidebar/BottomNav)
 * 2. Smart Vision (Multimodal AI Chat)
 * 3. Practice Arena (Active Learning, Quizzes, Labs)
 * 4. Course Explorer (Global Search, Advisor, Direct Links)
 * 5. My Toolbox (Customizable Quick Links)
 * 6. Learner Insights (Stats, Weekly AI Report)
 * 7. Unified Dashboard & Library
 */

// --- Firebase Configuration & Init ---
// --- Firebase Configuration & Init ---
// Uses instances imported from ./firebase.js
const appId = 'vistar-app';

// --- AI API Integration ---
// Use environment variable or fallback to empty string
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";

// 1. Text & Image Generation (Gemini 2.5)
// 1. Text & Image Generation (Gemini 2.5) with Mock Fallback
const callGemini = async (prompt, systemInstruction = "", useSearch = false, base64Image = null) => {
  if (!apiKey) {
    console.warn("No API Key: Using Mock Response");
    await new Promise(r => setTimeout(r, 1000)); // Simulate delay

    // Identify request type based on prompt/system instruction
    const p = prompt.toLowerCase();
    const s = systemInstruction?.toLowerCase() || "";

    if (s.includes("learning analytics") || p.includes("analyze the study pattern")) {
      return JSON.stringify({
        strength: "Consistent daily engagement with high focus scores.",
        weakness: "Tendency to skip breaks during long sessions.",
        suggestion: "Implement the 5-minute break rule every hour."
      });
    }

    if (s.includes("practical skills mentor") || p.includes("practical task")) {
      return JSON.stringify({
        title: "Build a React Component",
        scenario: "You need to create a reusable Button component that accepts 'variant' and 'size' props.",
        requirements: "Use Tailwind CSS. Handle 'primary' and 'secondary' variants. Ensure it's accessible."
      });
    }

    if (s.includes("strict but fair professor")) {
      return JSON.stringify({ score: 88, feedback: "Great work! Your solution covers the main requirements.", improvements: "Consider adding prop-types for validation." });
    }

    if (s.includes("exam setter") || p.includes("multiple-choice")) {
      return JSON.stringify({
        question: "Which hook is used to perform side effects in React?",
        options: ["useState", "useEffect", "useContext", "useReducer"],
        correctIndex: 1,
        explanation: "useEffect is designed for data fetching, subscriptions, etc."
      });
    }

    if (s.includes("json generator") && p.includes("roadmap")) {
      return JSON.stringify([
        { title: "Understand the Basics", description: "Learn variables, loops, and functions." },
        { title: "Master DOM Manipulation", description: "Interact with HTML elements using JS." },
        { title: "Asynchronous JavaScript", description: "Promises, Async/Await, and Fetch API." },
        { title: "React Fundamentals", description: "Components, Props, and State." },
        { title: "Build a Project", description: "Create a portfolio app." } // Fixed JSON format
      ]);
    }

    if (useSearch && s.includes("course search")) {
      return JSON.stringify([
        { title: "Complete Python Bootcamp", platform: "Udemy", cost: "$12.99", duration: "22h", rating: 4.6, description: "Zero to Hero in Python.", link: "#" },
        { title: "Google Data Analytics", platform: "Coursera", cost: "Free", duration: "6mo", rating: 4.8, description: "Professional Certificate.", link: "#" },
        { title: "CS50's Introduction to CS", platform: "edX", cost: "Free", duration: "12w", rating: 4.9, description: "Havard's legendary course.", link: "#" }
      ]);
    }

    if (s.includes("advisor")) return "I recommend starting with free resources on YouTube like FreeCodeCamp, then moving to a structured course on Coursera. Focus on building projects!";

    return "I am Vistar (Demo Mode). I can help you learn! (Add an API Key to unlock my full brain).";
  }

  try {
    const parts = [{ text: prompt }];

    // Attach Image if provided (Vision Capabilities)
    if (base64Image) {
      const mimeType = base64Image.match(/data:([^;]+);base64,/)?.[1] || "image/png";
      const data = base64Image.split(',')[1];
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: data
        }
      });
    }

    const payload = {
      contents: [{ role: "user", parts: parts }],
      systemInstruction: { parts: [{ text: systemInstruction }] },
    };

    // Enable Google Search Grounding if requested and no image is present
    // (Search tools often conflict with multimodal inputs in some API versions)
    if (useSearch && !base64Image) {
      payload.tools = [{ google_search: {} }];
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) throw new Error("API call failed");

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Sorry, I'm having trouble connecting to the Vistar Brain right now. Please try again.";
  }
};

// 2. Image Generation (Imagen 3)
// 2. Image Generation (Imagen 3) with Fallback
const generateImage = async (prompt) => {
  if (!apiKey) {
    return "https://placehold.co/600x400/indigo/white?text=Vistar+Vision+Demo";
  }
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instances: [{ prompt: prompt }],
          parameters: { sampleCount: 1 }
        }),
      }
    );

    if (!response.ok) throw new Error("Image generation failed");
    const data = await response.json();
    if (data.predictions && data.predictions[0]) {
      return `data:image/png;base64,${data.predictions[0].bytesBase64Encoded}`;
    }
    return null;
  } catch (error) {
    console.error("Imagen Error:", error);
    return null;
  }
};

// 3. Animation Generation (SVG via Gemini)
// 3. Animation Generation (SVG via Gemini) with Fallback
const generateAnimation = async (topic) => {
  if (!apiKey) {
    return `<svg viewBox="0 0 500 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#f0f9ff" />
      <circle cx="250" cy="150" r="50" fill="#6366f1">
        <animate attributeName="r" values="50;70;50" dur="2s" repeatCount="indefinite" />
      </circle>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="white" font-weight="bold">Vistar Demo</text>
    </svg>`;
  }
  const prompt = `Create an educational, animated SVG diagram to explain: "${topic}".
  Requirements:
  1. Use standard SVG shapes (circle, rect, path, text).
  2. Use <animate>, <animateTransform>, or CSS keyframes inside <style> for animation.
  3. Make it visually clear, schematic, and colorful.
  4. Include labels (text) inside the SVG to explain parts.
  5. NO external resources (images/scripts).
  6. Return ONLY the raw <svg ...>...</svg> code. No markdown code blocks.
  7. Ensure the SVG has viewBox="0 0 500 300" (or similar aspect ratio) and width="100%" height="auto".`;

  try {
    const svgCode = await callGemini(prompt, "You are an expert technical illustrator who creates animated SVG diagrams.");
    return svgCode.replace(/```xml/g, '').replace(/```svg/g, '').replace(/```/g, '').trim();
  } catch (e) {
    console.error("Animation generation failed", e);
    return null;
  }
};

// --- Utility Functions & Components ---

const formatBold = (text) => {
  if (typeof text !== 'string') return '';
  const safeText = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // Basic markdown link parser [text](url) -> <a href="url">text</a>
  const linkedText = safeText.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-indigo-600 hover:underline font-medium">$1</a>'
  );
  return linkedText.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>');
};

const MarkdownRenderer = ({ content }) => {
  if (!content || typeof content !== 'string') return null;
  const lines = content.split('\n');

  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-2" />;

        if (trimmed.startsWith('### ')) {
          return <h3 key={idx} className="text-base font-bold text-slate-800 mt-2">{trimmed.replace(/^###\s+/, '')}</h3>;
        }
        if (trimmed.startsWith('## ')) {
          return <h2 key={idx} className="text-lg font-bold text-indigo-700 mt-3">{trimmed.replace(/^##\s+/, '')}</h2>;
        }

        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={idx} className="flex gap-2 ml-1">
              <span className="text-indigo-500 font-bold">•</span>
              <span dangerouslySetInnerHTML={{ __html: formatBold(trimmed.replace(/^[-*]\s+/, '')) }} />
            </div>
          );
        }

        const numberMatch = trimmed.match(/^(\d+)\.\s/);
        if (numberMatch) {
          const numberPart = numberMatch[1] + '.';
          const textPart = trimmed.replace(/^\d+\.\s+/, '');
          return (
            <div key={idx} className="flex gap-2 ml-1">
              <span className="text-indigo-500 font-bold min-w-[1.2rem]">{numberPart}</span>
              <span dangerouslySetInnerHTML={{ __html: formatBold(textPart) }} />
            </div>
          );
        }

        return <p key={idx} dangerouslySetInnerHTML={{ __html: formatBold(trimmed) }} />;
      })}
    </div>
  );
};

// --- Daily Quote Component ---
const DailyQuote = () => {
  const quotes = [
    { text: "The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice.", author: "Brian Herbert" },
    { text: "Live as if you were to die tomorrow. Learn as if you were to live forever.", author: "Mahatma Gandhi" },
    { text: "Education is not the filling of a pail, but the lighting of a fire.", author: "W.B. Yeats" },
    { text: "The beautiful thing about learning is that no one can take it away from you.", author: "B.B. King" },
    { text: "Spoon feeding in the long run teaches us nothing but the shape of the spoon.", author: "E.M. Forster" }
  ];

  // Use date to pick a consistent quote for the day
  const today = new Date();
  const index = (today.getDate() + today.getMonth()) % quotes.length;
  const quote = quotes[index];

  return (
    <div className="bg-gradient-to-r from-orange-400 to-pink-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden mb-6">
      <div className="absolute top-0 right-0 p-4 opacity-20">
        <Sparkles size={100} />
      </div>
      <div className="relative z-10">
        <h3 className="font-bold opacity-80 text-xs uppercase tracking-wider mb-2">Daily Motivation</h3>
        <p className="text-lg md:text-xl font-medium font-serif italic mb-2">"{quote.text}"</p>
        <p className="text-sm opacity-90 text-right">— {quote.author}</p>
      </div>
    </div>
  );
};

// --- Feature Components ---

const LearnerInsights = ({ userProfile }) => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  // Mock data for visualization
  const studyData = [
    { day: "M", hours: 2.5 },
    { day: "T", hours: 3.8 },
    { day: "W", hours: 1.2 },
    { day: "T", hours: 4.5 },
    { day: "F", hours: 2.0 },
    { day: "S", hours: 5.5 },
    { day: "S", hours: 3.0 },
  ];

  const maxHours = Math.max(...studyData.map(d => d.hours));

  const generateReport = async () => {
    setLoading(true);
    const prompt = `Analyze the study pattern of a student in ${userProfile.field}. 
    Context: They studied approx 22 hours this week.
    Generate a concise JSON report with:
    - "strength": What they are doing well.
    - "weakness": A common pitfall for students in this field they should watch out for.
    - "suggestion": One concrete actionable tip to improve next week.
    Return only JSON.`;

    try {
      const text = await callGemini(prompt, "You are a learning analytics expert. Return JSON.", false);
      const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      setReport(JSON.parse(cleanText));
    } catch (e) {
      console.error(e);
      setReport({
        strength: "Consistent effort across the week.",
        weakness: "Potential burnout from long sessions.",
        suggestion: "Try the Pomodoro technique in the Focus tab."
      });
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Learner Insights</h2>
          <p className="text-slate-500 text-sm">Track your growth & improve</p>
        </div>
        <button
          onClick={generateReport}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-70"
        >
          {loading ? <RefreshCw size={16} className="animate-spin" /> : <Sparkles size={16} />}
          <span>Analyze</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 text-indigo-600 mb-2">
            <Clock size={20} />
            <span className="font-bold">Total Hours</span>
          </div>
          <p className="text-2xl font-bold text-slate-800">22.5h</p>
          <p className="text-xs text-green-600 flex items-center mt-1"><TrendingUp size={12} className="mr-1" /> +12% this week</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 text-purple-600 mb-2">
            <Target size={20} />
            <span className="font-bold">Focus Score</span>
          </div>
          <p className="text-2xl font-bold text-slate-800">85/100</p>
          <p className="text-xs text-slate-500 mt-1">Based on quiz results</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
          <BarChart2 size={18} className="text-slate-500" /> Weekly Activity
        </h3>
        <div className="flex items-end justify-between h-40 gap-2">
          {studyData.map((d, i) => (
            <div key={i} className="flex flex-col items-center flex-1">
              <div
                className="w-full bg-indigo-100 rounded-t-lg hover:bg-indigo-200 transition-colors relative group"
                style={{ height: `${(d.hours / maxHours) * 100}%` }}
              >
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                  {d.hours} hrs
                </div>
              </div>
              <span className="text-xs text-slate-500 mt-2 font-medium">{d.day}</span>
            </div>
          ))}
        </div>
      </div>

      {report ? (
        <div className="bg-white rounded-2xl border border-indigo-100 shadow-sm overflow-hidden animate-slideUp">
          <div className="bg-indigo-50 p-4 border-b border-indigo-100">
            <h3 className="font-bold text-indigo-900 flex items-center gap-2">
              <Bot size={18} /> AI Progress Report
            </h3>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <h4 className="text-xs font-bold text-green-600 uppercase tracking-wide mb-1">Top Strength</h4>
              <p className="text-sm text-slate-700">{report.strength}</p>
            </div>
            <div>
              <h4 className="text-xs font-bold text-orange-500 uppercase tracking-wide mb-1">Focus Area (Weakness)</h4>
              <p className="text-sm text-slate-700">{report.weakness}</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100">
              <h4 className="text-xs font-bold text-yellow-700 uppercase tracking-wide mb-1 flex items-center gap-1">
                <Zap size={12} /> Suggestion
              </h4>
              <p className="text-sm text-slate-700">{report.suggestion}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-300">
          <Sparkles size={32} className="mx-auto text-slate-300 mb-2" />
          <p className="text-sm text-slate-500">Tap "Analyze" to generate your weekly report.</p>
        </div>
      )}
    </div>
  );
};

const QuickAccessTools = ({ user }) => {
  const [tools, setTools] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTool, setNewTool] = useState({ name: '', url: '' });

  useEffect(() => {
    if (!user) return;
    const q = collection(db, 'artifacts', appId, 'users', user.uid, 'tools');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTools(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [user]);

  const addTool = async (name, url) => {
    if (!name || !url) return;
    try {
      let safeUrl = url.trim();
      if (!safeUrl.startsWith('http')) safeUrl = 'https://' + safeUrl;

      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'tools'), {
        name,
        url: safeUrl,
        timestamp: serverTimestamp()
      });
      setNewTool({ name: '', url: '' });
      setIsAdding(false);
    } catch (e) { console.error(e); }
  };

  const deleteTool = async (id) => {
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'tools', id));
    } catch (e) { console.error(e); }
  };

  // Fixed presets to use direct URLs for redirection
  const presets = [
    { name: 'ChatGPT', url: '[https://chat.openai.com](https://chat.openai.com)', icon: <Bot size={18} /> },
    { name: 'YouTube', url: '[https://youtube.com](https://youtube.com)', icon: <Youtube size={18} /> },
    { name: 'Google', url: '[https://google.com](https://google.com)', icon: <Search size={18} /> },
    { name: 'Coursera', url: '[https://coursera.org](https://coursera.org)', icon: <BookOpen size={18} /> },
    { name: 'Udemy', url: '[https://udemy.com](https://udemy.com)', icon: <Video size={18} /> },
    { name: 'Khan Academy', url: '[https://khanacademy.org](https://khanacademy.org)', icon: <GraduationCap size={18} /> },
    { name: 'GitHub', url: '[https://github.com](https://github.com)', icon: <Code size={18} /> },
  ];

  const getIcon = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('youtube')) return <Youtube size={20} className="text-red-500" />;
    if (lower.includes('gpt') || lower.includes('ai')) return <Bot size={20} className="text-emerald-500" />;
    if (lower.includes('google')) return <Search size={20} className="text-blue-500" />;
    if (lower.includes('git') || lower.includes('code')) return <Code size={20} className="text-slate-800" />;
    if (lower.includes('course') || lower.includes('udemy') || lower.includes('khan')) return <GraduationCap size={20} className="text-purple-500" />;
    return <Globe size={20} className="text-indigo-500" />;
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <Wrench size={20} className="text-slate-500" /> My Toolbox
        </h3>
        <button
          onClick={() => setIsAdding(true)}
          className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full hover:bg-indigo-100 transition-colors"
        >
          + Add Tool
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {tools.map(tool => (
          <div key={tool.id} className="relative group">
            <a
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center p-4 bg-white border border-slate-200 rounded-xl hover:shadow-md hover:border-indigo-300 transition-all text-center h-full"
            >
              <div className="mb-2 p-2 bg-slate-50 rounded-lg group-hover:scale-110 transition-transform">
                {getIcon(tool.name)}
              </div>
              <span className="text-sm font-medium text-slate-700 truncate w-full">{tool.name}</span>
            </a>
            <button
              onClick={(e) => { e.preventDefault(); deleteTool(tool.id); }}
              className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md border border-slate-100 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity z-10"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {tools.length === 0 && (
          <div className="col-span-2 md:col-span-4 p-4 border border-dashed border-slate-300 rounded-xl text-center text-slate-400 text-sm">
            Add your favorite tools here for quick access!
          </div>
        )}
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scaleIn">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Add Quick Tool</h3>
              <button onClick={() => setIsAdding(false)}><X size={20} className="text-slate-400" /></button>
            </div>
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Popular Presets</label>
                <div className="flex flex-wrap gap-2">
                  {presets.map(p => (
                    <button
                      key={p.name}
                      onClick={() => addTool(p.name, p.url)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 rounded-lg text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                    >
                      {p.icon} {p.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative border-t border-slate-100 my-4">
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-xs text-slate-400">OR CUSTOM</span>
              </div>

              <input
                placeholder="Tool Name (e.g. My College Portal)"
                value={newTool.name}
                onChange={(e) => setNewTool({ ...newTool, name: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                placeholder="URL (e.g. portal.college.edu)"
                value={newTool.url}
                onChange={(e) => setNewTool({ ...newTool, url: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={() => addTool(newTool.name, newTool.url)}
                disabled={!newTool.name || !newTool.url}
                className="w-full py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50"
              >
                Add Tool
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CourseExplorer = ({ userProfile }) => {
  const [activeView, setActiveView] = useState('browser'); // 'browser' or 'advisor'
  const [searchQuery, setSearchQuery] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  // Advisor Chat State
  const [advisorInput, setAdvisorInput] = useState('');
  const [advisorHistory, setAdvisorHistory] = useState([
    { role: 'assistant', text: `Hi! I'm your Course Advisor. I can check current course listings, compare prices, and find the best direct links for you. What do you want to learn?` }
  ]);
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const advisorEndRef = useRef(null);

  useEffect(() => {
    if (activeView === 'advisor') {
      advisorEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [advisorHistory, activeView]);

  const searchCourses = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setRecommendations([]);

    const prompt = `Find 5 excellent online courses for "${searchQuery}" available right now. 
    Prioritize major platforms like Coursera, Udemy, edX, YouTube, Pluralsight, or official documentation.
    Tailor for a student interested in: ${userProfile.field}.
    
    Return a strictly valid JSON array of objects.
    Each object MUST have:
    - title: Course Name
    - platform: Provider Name
    - cost: Approx price (e.g., "Free", "$19.99", "$49/mo")
    - duration: Approx time (e.g., "10 hours", "4 weeks")
    - rating: A rating out of 5 (e.g., 4.8)
    - description: A short, 1-sentence sales pitch.
    - link: The direct URL to the course.
    
    Do not wrap in markdown code blocks. Just raw JSON.`;

    try {
      const text = await callGemini(prompt, "You are a course search engine with live internet access. Output purely JSON.", true);
      const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const data = JSON.parse(cleanText);
      if (Array.isArray(data)) setRecommendations(data);
    } catch (e) {
      console.error(e);
      setRecommendations([
        {
          title: "Search failed, try chatting with Advisor",
          platform: "Vistar",
          cost: "Free",
          duration: "N/A",
          rating: 5,
          description: "Please ask the Course Advisor chat for recommendations instead.",
          link: "https://www.google.com"
        }
      ]);
    }
    setLoading(false);
  };

  const handleAdvisorSend = async () => {
    if (!advisorInput.trim()) return;

    const userMsg = { role: 'user', text: advisorInput };
    setAdvisorHistory(prev => [...prev, userMsg]);
    setAdvisorInput('');
    setAdvisorLoading(true);

    const systemPrompt = `You are an expert Academic Advisor and Career Counselor with live internet access.
    User Context: Student in ${userProfile.field}.
    Goal: Help them choose the best learning resources.
    
    CRITICAL INSTRUCTION:
    - You MUST provide DIRECT, CLICKABLE LINKS to the courses or platforms you recommend.
    - Format links in Markdown: [Course Name](URL).
    - Compare options based on Budget, Duration, and Quality.
    - Suggest both Online (Coursera, Udemy, etc.) and Offline/University options if relevant to the query.
    - Be objective and helpful.`;

    try {
      const response = await callGemini(userMsg.text, systemPrompt, true);
      setAdvisorHistory(prev => [...prev, { role: 'assistant', text: response }]);
    } catch (e) {
      setAdvisorHistory(prev => [...prev, { role: 'assistant', text: "I'm having trouble connecting to course databases right now." }]);
    }
    setAdvisorLoading(false);
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 relative">
      <div className="flex bg-white p-2 border-b border-slate-200">
        <button
          onClick={() => setActiveView('browser')}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${activeView === 'browser' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500'}`}
        >
          <Search size={16} /> Course Browser
        </button>
        <button
          onClick={() => setActiveView('advisor')}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${activeView === 'advisor' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500'}`}
        >
          <MessageSquare size={16} /> Course Advisor
        </button>
      </div>

      {activeView === 'browser' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-100 text-center">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Find Your Next Skill</h2>
            <p className="text-slate-500 mb-6 text-sm">Search across Coursera, Udemy, YouTube & more</p>
            <div className="flex gap-2">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchCourses()}
                placeholder="E.g. Python for Beginners, Data Structures..."
                className="flex-1 px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
              />
              <button
                onClick={searchCourses}
                disabled={loading}
                className="px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-md"
              >
                {loading ? <RefreshCw className="animate-spin" /> : <Search />}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {recommendations.map((course, idx) => (
              <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all animate-slideUp">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">{course.title}</h3>
                    <span className="inline-block bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded mt-1 font-medium">{course.platform}</span>
                  </div>
                  <div className="flex items-center bg-yellow-50 text-yellow-700 px-2 py-1 rounded text-xs font-bold">
                    <Sparkles size={12} className="mr-1" /> {course.rating}
                  </div>
                </div>
                <p className="text-sm text-slate-600 mb-4 line-clamp-2">{course.description}</p>
                <div className="flex items-center gap-4 text-xs font-medium text-slate-500 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-1"><DollarSign size={14} /> {course.cost}</div>
                  <div className="flex items-center gap-1"><Clock size={14} /> {course.duration}</div>
                  <div className="flex-1 text-right">
                    <button
                      onClick={() => {
                        const targetUrl = course.link && course.link.startsWith('http')
                          ? course.link
                          : `https://www.google.com/search?q=${encodeURIComponent(course.title + " course " + course.platform)}`;
                        window.open(targetUrl, '_blank');
                      }}
                      className="text-indigo-600 hover:underline flex items-center justify-end gap-1 ml-auto"
                    >
                      View Course <ExternalLink size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {recommendations.length === 0 && !loading && (
              <div className="text-center text-slate-400 py-10">
                <Globe size={48} className="mx-auto mb-2 opacity-20" />
                <p>Search to explore the learning universe</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeView === 'advisor' && (
        <div className="flex-1 flex flex-col overflow-hidden pb-20">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {advisorHistory.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm text-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none'
                  }`}>
                  <MarkdownRenderer content={msg.text} />
                </div>
              </div>
            ))}
            {advisorLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-75"></span>
                    <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-150"></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={advisorEndRef} />
          </div>
          <div className="p-3 bg-white border-t border-slate-200">
            <div className="flex gap-2">
              <input
                value={advisorInput}
                onChange={(e) => setAdvisorInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAdvisorSend()}
                placeholder="Ask for advice (e.g. 'Best free python course?')..."
                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
              <button
                onClick={handleAdvisorSend}
                disabled={!advisorInput.trim() || advisorLoading}
                className="p-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 shadow-md"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PracticeArena = ({ userProfile }) => {
  const [activeMode, setActiveMode] = useState('menu'); // menu, quiz, lab
  const [xp, setXp] = useState(1250);
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);

  // Skill Lab State
  const [labTask, setLabTask] = useState(null); // { title, scenario, requirements }
  const [userSolution, setUserSolution] = useState('');
  const [labFeedback, setLabFeedback] = useState(null);

  // Quiz State
  const [quiz, setQuiz] = useState(null);
  const [quizResult, setQuizResult] = useState(null); // { score, explanation }

  const generateSkillLab = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setLabTask(null);
    setLabFeedback(null);
    setUserSolution('');

    const prompt = `Create a "Learning by Doing" practical task for a student in ${userProfile.field} about "${topic}".
    It should NOT be a multiple choice question. It should be a scenario, a coding challenge, a case study, or a problem-solving task.
    Return strictly JSON: { "title": "...", "scenario": "...", "requirements": "..." }`;

    try {
      const text = await callGemini(prompt, "You are a practical skills mentor. Output JSON only.");
      const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      setLabTask(JSON.parse(cleanText));
      setActiveMode('lab');
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const submitLabSolution = async () => {
    if (!userSolution.trim()) return;
    setLoading(true);

    const prompt = `Task: ${labTask.scenario}. 
    Student Solution: "${userSolution}".
    Grade this solution. Be constructive. 
    Return strictly JSON: { "score": 85, "feedback": "...", "improvements": "..." }`;

    try {
      const text = await callGemini(prompt, "You are a strict but fair professor. Output JSON only.");
      const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const feedback = JSON.parse(cleanText);
      setLabFeedback(feedback);
      if (feedback.score > 70) setXp(prev => prev + 50);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const generateQuiz = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setQuiz(null);
    setQuizResult(null);

    const prompt = `Create a hard multiple-choice question about '${topic}' for a ${userProfile.field} exam.
    Return strictly JSON: { "question": "...", "options": ["A", "B", "C", "D"], "correctIndex": 0, "explanation": "..." }`;

    try {
      const text = await callGemini(prompt, "You are an exam setter. Output JSON only.");
      const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      setQuiz(JSON.parse(cleanText));
      setActiveMode('quiz');
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleQuizAnswer = (idx) => {
    if (idx === quiz.correctIndex) {
      setQuizResult({ correct: true, text: "Correct! +20 XP" });
      setXp(prev => prev + 20);
    } else {
      setQuizResult({ correct: false, text: `Incorrect. The answer was ${quiz.options[quiz.correctIndex]}.` });
    }
  };

  const renderMenu = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-bold text-lg">Student Level {Math.floor(xp / 1000) + 1}</h3>
          <Trophy className="text-yellow-300" />
        </div>
        <div className="w-full bg-black/20 rounded-full h-2 mb-2">
          <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${(xp % 1000) / 10}%` }}></div>
        </div>
        <p className="text-xs opacity-80">{xp} XP / {Math.ceil(xp / 1000) * 1000} XP to next level</p>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <Activity size={20} className="text-indigo-600" /> Choose Activity
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setActiveMode('input-quiz')}
            className="p-4 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-all text-left group"
          >
            <div className="flex justify-between items-start mb-2">
              <div className="p-2 bg-blue-100 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <HelpCircle size={20} />
              </div>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">+20 XP</span>
            </div>
            <h4 className="font-bold text-slate-800">Quick Exam Quiz</h4>
            <p className="text-xs text-slate-500 mt-1">Test your knowledge with instant feedback.</p>
          </button>

          <button
            onClick={() => setActiveMode('input-lab')}
            className="p-4 bg-white border border-slate-200 rounded-xl hover:border-purple-400 hover:bg-purple-50 transition-all text-left group"
          >
            <div className="flex justify-between items-start mb-2">
              <div className="p-2 bg-purple-100 text-purple-600 rounded-lg group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <Code size={20} />
              </div>
              <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded">+50 XP</span>
            </div>
            <h4 className="font-bold text-slate-800">Skill Lab</h4>
            <p className="text-xs text-slate-500 mt-1">Solve real-world scenarios & case studies.</p>
          </button>
        </div>
      </div>
    </div>
  );

  const renderInput = (type) => (
    <div className="flex flex-col h-full justify-center max-w-md mx-auto">
      <button onClick={() => setActiveMode('menu')} className="mb-6 flex items-center text-slate-500 hover:text-indigo-600">
        <ChevronRight className="rotate-180 mr-1" size={16} /> Back to Arena
      </button>
      <h3 className="text-2xl font-bold text-slate-800 mb-2">
        {type === 'quiz' ? 'Exam Prep' : 'Skill Lab'}
      </h3>
      <p className="text-slate-500 mb-6">Enter a topic you want to practice today.</p>

      <input
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="E.g., Organic Chemistry, Python Lists, Tort Law..."
        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 mb-4"
      />
      <button
        onClick={type === 'quiz' ? generateQuiz : generateSkillLab}
        disabled={loading || !topic}
        className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 flex justify-center gap-2"
      >
        {loading ? <RefreshCw className="animate-spin" /> : <Zap />}
        {type === 'quiz' ? 'Start Quiz' : 'Enter Lab'}
      </button>
    </div>
  );

  if (activeMode === 'menu') return renderMenu();
  if (activeMode === 'input-quiz') return renderInput('quiz');
  if (activeMode === 'input-lab') return renderInput('lab');

  if (activeMode === 'quiz' && quiz) {
    return (
      <div className="max-w-xl mx-auto py-4">
        <button onClick={() => setActiveMode('menu')} className="mb-4 text-sm text-slate-500 hover:text-indigo-600">Quit Quiz</button>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-bold text-lg text-slate-800">{quiz.question}</h3>
          </div>
          <div className="space-y-3">
            {quiz.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => !quizResult && handleQuizAnswer(i)}
                className={`w-full p-4 text-left rounded-xl border transition-all ${quizResult
                  ? (i === quiz.correctIndex ? 'bg-green-100 border-green-500 text-green-800' : 'bg-slate-50 border-slate-200 opacity-50')
                  : 'bg-white border-slate-200 hover:border-indigo-500 hover:bg-indigo-50'
                  }`}
              >
                <span className="font-bold mr-2">{String.fromCharCode(65 + i)}.</span> {opt}
              </button>
            ))}
          </div>
          {quizResult && (
            <div className={`mt-6 p-4 rounded-xl ${quizResult.correct ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
              <p className="font-bold mb-1">{quizResult.text}</p>
              <p className="text-sm opacity-90">{quiz.explanation}</p>
              <button onClick={() => setActiveMode('input-quiz')} className="mt-3 text-sm font-bold underline">Next Question</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (activeMode === 'lab' && labTask) {
    return (
      <div className="max-w-2xl mx-auto py-4 h-full flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <button onClick={() => setActiveMode('menu')} className="text-sm text-slate-500 hover:text-indigo-600">Exit Lab</button>
          <div className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded-full">Skill Lab</div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6 pb-20">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-xl font-bold text-slate-800 mb-2">{labTask.title}</h3>
            <p className="text-slate-600 leading-relaxed mb-4">{labTask.scenario}</p>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h4 className="font-bold text-slate-700 text-sm mb-1">Requirements:</h4>
              <p className="text-sm text-slate-600">{labTask.requirements}</p>
            </div>
          </div>

          {!labFeedback ? (
            <div className="space-y-4">
              <textarea
                value={userSolution}
                onChange={(e) => setUserSolution(e.target.value)}
                placeholder="Type your solution, diagnosis, or code approach here..."
                className="w-full p-4 rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-500 h-40 resize-none"
              />
              <button
                onClick={submitLabSolution}
                disabled={loading || !userSolution.trim()}
                className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 disabled:opacity-50 flex justify-center gap-2"
              >
                {loading ? <RefreshCw className="animate-spin" /> : <ClipboardCheck />}
                Submit for Analysis
              </button>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-purple-100 animate-slideUp">
              <div className="flex items-center gap-3 mb-4">
                <div className={`text-2xl font-bold ${labFeedback.score >= 70 ? 'text-green-600' : 'text-orange-500'}`}>
                  {labFeedback.score}/100
                </div>
                <div className="text-sm text-slate-500">AI Assessment</div>
              </div>
              <p className="text-slate-700 mb-4">{labFeedback.feedback}</p>
              <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                <h4 className="font-bold text-yellow-800 text-sm mb-1">Improvements:</h4>
                <p className="text-sm text-yellow-700">{labFeedback.improvements}</p>
              </div>
              <button onClick={() => setActiveMode('input-lab')} className="mt-6 w-full py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200">
                Next Challenge
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};

const FocusTimer = () => {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('focus'); // focus | break

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setIsActive(false);
    setTimeLeft(newMode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center h-full">
      <div className="flex space-x-2 mb-6">
        <button
          onClick={() => switchMode('focus')}
          className={`px-4 py-1 rounded-full text-sm font-medium transition-colors ${mode === 'focus' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          Focus
        </button>
        <button
          onClick={() => switchMode('break')}
          className={`px-4 py-1 rounded-full text-sm font-medium transition-colors ${mode === 'break' ? 'bg-green-100 text-green-700' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          Break
        </button>
      </div>
      <div className="text-6xl font-bold text-slate-800 mb-8 font-mono tracking-tighter">
        {formatTime(timeLeft)}
      </div>
      <div className="flex space-x-4">
        <button onClick={toggleTimer} className="p-4 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
          {isActive ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
        </button>
        <button onClick={resetTimer} className="p-4 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors">
          <RotateCcw size={24} />
        </button>
      </div>
      <p className="mt-6 text-sm text-slate-400 italic">
        {isActive ? "Stay in the flow..." : "Ready to learn?"}
      </p>
    </div>
  );
};

const SmartLibrary = ({ user, userProfile }) => {
  const [resources, setResources] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [filterCategory, setFilterCategory] = useState('All');

  const [newItem, setNewItem] = useState({
    title: "",
    type: "Web Link",
    category: "General",
    content: "",
  });

  const [studyResource, setStudyResource] = useState(null);
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    const q = collection(db, 'artifacts', appId, 'users', user.uid, 'resources');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      items.sort((a, b) => new Date(b.date) - new Date(a.date));
      setResources(items);
    }, (error) => console.error("Error fetching resources:", error));
    return () => unsubscribe();
  }, [user]);

  const addResource = async () => {
    if (!newItem.title.trim() || !user) return;
    try {
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'resources'), {
        ...newItem,
        date: new Date().toISOString(),
        timestamp: serverTimestamp()
      });
      setNewItem({ title: "", type: "Web Link", category: "General", content: "" });
      setIsAdding(false);
    } catch (error) {
      console.error("Error adding resource:", error);
    }
  };

  const deleteResource = async (id) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'resources', id));
      if (studyResource?.id === id) setStudyResource(null);
    } catch (error) {
      console.error("Error deleting resource:", error);
    }
  };

  const handleStudyChat = async () => {
    if (!chatInput.trim() || !studyResource) return;

    const userMsg = { role: 'user', text: chatInput };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput("");
    setChatLoading(true);

    const isUrl = studyResource.content && (typeof studyResource.content === 'string') && (studyResource.content.startsWith('http') || studyResource.content.startsWith('www'));

    const systemPrompt = `You are Vistar's intelligent resource companion. 
    RESOURCE DETAILS:
    - Title: "${studyResource.title}"
    - Type: "${studyResource.type}"
    - Category: "${studyResource.category}"
    ${isUrl ? `- URL: ${studyResource.content}` : `- Content: ${studyResource.content || 'N/A'}`}

    INSTRUCTIONS:
    1. Answer the user's question specifically about this resource.
    2. If it's a URL, search for context.
    3. Be concise and helpful.`;

    try {
      const useSearch = isUrl || !studyResource.content;
      const response = await callGemini(chatInput, systemPrompt, useSearch);
      setChatHistory(prev => [...prev, { role: 'assistant', text: response }]);
    } catch (e) {
      setChatHistory(prev => [...prev, { role: 'assistant', text: "I had trouble analyzing that resource." }]);
    }
    setChatLoading(false);
  };

  const openStudyMode = (res) => {
    setStudyResource(res);
    setChatHistory([{ role: 'assistant', text: `I'm ready to study **"${res.title}"**. Ask me anything!` }]);
  };

  const resourceTypes = [
    { label: "Web Link", icon: LinkIcon, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "PDF", icon: FileText, color: "text-red-600", bg: "bg-red-50" },
    { label: "Video", icon: Video, color: "text-red-500", bg: "bg-red-50" },
    { label: "Note", icon: FileText, color: "text-emerald-600", bg: "bg-emerald-50" },
  ];

  const getIcon = (type) => {
    const found = resourceTypes.find(t => t.label === type);
    return found ? found.icon : BookOpen;
  };

  const categories = ['All', ...new Set(resources.map(r => r.category))];
  const filteredResources = filterCategory === 'All'
    ? resources
    : resources.filter(r => r.category === filterCategory);

  return (
    <div className="h-full flex flex-col relative">
      <div className="flex justify-between items-center mb-4 px-1">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800">Smart Library</h2>
          <p className="text-slate-500 text-xs md:text-sm">Manage your knowledge base</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center space-x-2 px-3 py-2 bg-indigo-600 text-white rounded-full md:rounded-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
        >
          <Plus size={18} />
          <span className="hidden md:inline">Add Resource</span>
        </button>
      </div>

      <div className="flex-1 flex flex-col md:flex-row gap-4 overflow-hidden pb-20 md:pb-0">
        <div className={`flex-1 flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden ${studyResource ? 'hidden md:flex md:w-1/2' : 'w-full'}`}>
          <div className="p-3 border-b border-slate-100 overflow-x-auto no-scrollbar">
            <div className="flex space-x-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${filterCategory === cat
                    ? 'bg-slate-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-50/50">
            {filteredResources.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <BookOpen size={48} className="mb-4 opacity-20" />
                <p>No resources found.</p>
              </div>
            ) : (
              filteredResources.map(res => {
                const Icon = getIcon(res.type);
                return (
                  <div key={res.id} onClick={() => openStudyMode(res)} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-300 transition-all shadow-sm active:scale-95 duration-100 cursor-pointer">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3 items-center">
                        <div className={`p-2 rounded-lg bg-indigo-50 text-indigo-600`}>
                          <Icon size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-slate-800 truncate">{res.title}</h3>
                          <div className="text-xs text-slate-500 truncate">
                            {res.category} • {res.type}
                          </div>
                        </div>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); deleteResource(res.id); }} className="text-slate-300 hover:text-red-500 p-2">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {studyResource && (
          <div className="flex-1 flex flex-col bg-white rounded-xl border border-indigo-100 shadow-xl overflow-hidden animate-slideUp md:animate-slideLeft fixed inset-0 z-20 md:static">
            <div className="p-4 border-b border-indigo-100 bg-indigo-50/50 flex justify-between items-center safe-top">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg border border-indigo-100 text-indigo-600 shadow-sm">
                  <Brain size={18} />
                </div>
                <div className="overflow-hidden">
                  <h3 className="font-bold text-slate-800 truncate max-w-[150px]">{studyResource.title}</h3>
                  <p className="text-xs text-indigo-600">Smart Analysis</p>
                </div>
              </div>
              <button onClick={() => setStudyResource(null)} className="p-2 bg-white rounded-full shadow-sm text-slate-600">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl p-3 shadow-sm text-sm ${msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-white text-slate-700 border border-indigo-50 rounded-tl-none'
                    }`}>
                    <MarkdownRenderer content={msg.text} />
                  </div>
                </div>
              ))}
              {chatLoading && <div className="text-slate-400 text-xs italic ml-4">Vistar is thinking...</div>}
            </div>

            <div className="p-3 border-t border-indigo-50 bg-white safe-bottom">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleStudyChat()}
                  placeholder="Ask about this resource..."
                  className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
                <button onClick={handleStudyChat} className="p-2 bg-indigo-600 text-white rounded-full">
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scaleIn">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">Add Resource</h3>
              <button onClick={() => setIsAdding(false)} className="text-slate-400">
                <X size={24} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <input
                type="text"
                value={newItem.title}
                onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                placeholder="Resource Title (e.g. React Docs)"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="grid grid-cols-2 gap-4">
                <select
                  value={newItem.type}
                  onChange={(e) => setNewItem({ ...newItem, type: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white"
                >
                  {resourceTypes.map(t => <option key={t.label}>{t.label}</option>)}
                </select>
                <input
                  type="text"
                  placeholder="Category"
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl"
                />
              </div>
              <textarea
                value={newItem.content}
                onChange={(e) => setNewItem({ ...newItem, content: e.target.value })}
                placeholder="Paste URL or Notes here..."
                className="w-full px-4 py-3 border border-slate-200 rounded-xl h-32 resize-none"
              />
              <button
                onClick={addResource}
                disabled={!newItem.title.trim()}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 disabled:opacity-50"
              >
                Save Resource
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Smart Vision Chat Component ---
const AIChat = ({ user, userProfile }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null); // Base64 image
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    const chatDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'chat', 'main');

    const unsubscribe = onSnapshot(chatDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data && Array.isArray(data.messages)) {
          setMessages(data.messages);
        } else {
          setMessages([]);
        }
      } else {
        setMessages([{ role: 'assistant', text: `Hi **${userProfile.name}**! I'm Vistar with **Smart Vision**.\n\nYou can upload images or ask me anything!` }]);
      }
    }, error => console.error("Chat sync error:", error));

    return () => unsubscribe();
  }, [user, userProfile.field, userProfile.name]);

  const saveMessages = async (newMessages) => {
    if (!user) return;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'chat', 'main'), {
        messages: newMessages,
        lastUpdated: serverTimestamp()
      });
    } catch (e) {
      console.error("Failed to save chat", e);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if (!input.trim() && !selectedImage) return;

    const userMsg = {
      role: 'user',
      text: input,
      image: selectedImage // Store locally for display
    };

    // Clear input immediately
    const tempImage = selectedImage;
    setInput('');
    setSelectedImage(null);
    setIsTyping(true);

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    saveMessages(updatedMessages);

    const systemPrompt = `You are Vistar, an advanced AI tutor with Vision capabilities. 
    User Profile: ${userProfile.field}.
    
    CAPABILITIES:
    1. IMAGE ANALYSIS: If an image is provided, analyze it deeply.
       - If it's a math problem, solve it step-by-step.
       - If it's a diagram, explain it.
       - If it's code, debug or explain it.
    2. VISUALS: You can generate images using <<GENERATE_IMAGE: prompt>> or animations using <<GENERATE_ANIMATION: topic>>.
    3. FORMAT: Use Markdown (bold, lists). Be concise and encouraging.`;

    try {
      const responseText = await callGemini(input || "Analyze this image", systemPrompt, true, tempImage);

      let finalResponse = responseText;
      let generatedImageUrl = null;
      let generatedAnimationSvg = null;

      // Handle generation tags
      if (responseText.includes("<<GENERATE_IMAGE:")) {
        const match = responseText.match(/<<GENERATE_IMAGE:\s*(.*?)>>/);
        if (match) {
          finalResponse = finalResponse.replace(match[0], "").trim();
          generatedImageUrl = await generateImage(match[1]);
        }
      }
      if (finalResponse.includes("<<GENERATE_ANIMATION:")) {
        const match = finalResponse.match(/<<GENERATE_ANIMATION:\s*(.*?)>>/);
        if (match) {
          finalResponse = finalResponse.replace(match[0], "").trim();
          generatedAnimationSvg = await generateAnimation(match[1]);
        }
      }

      const assistantMsg = {
        role: 'assistant',
        text: finalResponse,
        image: generatedImageUrl,
        animation: generatedAnimationSvg
      };

      const finalMessages = [...updatedMessages, assistantMsg];
      setMessages(finalMessages);
      saveMessages(finalMessages);
    } catch (error) {
      console.error("Chat error:", error);
    }

    setIsTyping(false);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(scrollToBottom, [messages, isTyping, selectedImage]);

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden relative">
      <div className="p-4 border-b border-slate-100 bg-indigo-50 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-md">
            <Camera size={16} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">Vistar Vision</h3>
            <p className="text-xs text-indigo-600 font-medium">Lens & Mentor</p>
          </div>
        </div>
        <button onClick={() => saveMessages([])} className="text-indigo-400 hover:text-indigo-700">
          <RotateCcw size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-32 md:pb-4 bg-slate-50/50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] md:max-w-[70%] rounded-2xl p-4 shadow-sm ${msg.role === 'user'
              ? 'bg-indigo-600 text-white rounded-tr-none'
              : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
              }`}>
              {/* User Uploaded Image */}
              {msg.role === 'user' && msg.image && (
                <div className="mb-2 rounded-lg overflow-hidden border border-white/20">
                  <img src={msg.image} alt="User upload" className="max-h-48 w-full object-cover" />
                </div>
              )}

              <MarkdownRenderer content={msg.text} />

              {/* AI Generated Content */}
              {msg.image && msg.role === 'assistant' && (
                <div className="mt-3 rounded-lg overflow-hidden border border-slate-200">
                  <img src={msg.image} alt="AI Generated" className="w-full h-auto" />
                </div>
              )}
              {msg.animation && (
                <div className="mt-3 rounded-lg overflow-hidden border border-slate-200 bg-white p-2">
                  <div dangerouslySetInnerHTML={{ __html: msg.animation }} />
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none p-4 shadow-sm flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-75"></span>
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-150"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area - Mobile Optimized */}
      <div className="absolute bottom-20 md:bottom-0 left-0 right-0 p-3 bg-white border-t border-slate-100 safe-bottom">
        {selectedImage && (
          <div className="mb-2 flex items-center gap-2 p-2 bg-slate-100 rounded-lg max-w-max animate-scaleIn">
            <img src={selectedImage} alt="Selected" className="h-10 w-10 object-cover rounded-md" />
            <button onClick={() => setSelectedImage(null)} className="text-slate-500 hover:text-red-500"><X size={16} /></button>
          </div>
        )}
        <div className="flex items-end gap-2 bg-slate-50 border border-slate-200 rounded-3xl p-2 px-4 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 transition-all">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleImageSelect}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-slate-400 hover:text-indigo-600 transition-colors mb-0.5"
            title="Upload Image (Lens)"
          >
            <Camera size={22} />
          </button>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
            placeholder="Ask anything or share an image..."
            className="flex-1 bg-transparent border-none focus:ring-0 resize-none py-2.5 max-h-32 text-sm md:text-base"
            rows={1}
          />

          <button
            onClick={handleSend}
            disabled={(!input.trim() && !selectedImage) || isTyping}
            className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:scale-95 transition-all shadow-md mb-0.5"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const Roadmap = ({ user, userProfile }) => {
  const [roadmap, setRoadmap] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'roadmap', 'current');
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data().steps;
        if (Array.isArray(data)) setRoadmap(data);
      }
    });
    return () => unsubscribe();
  }, [user]);

  const generateRoadmap = async () => {
    setLoading(true);
    const prompt = `Generate a 5-step detailed learning roadmap for a student in ${userProfile.field}. Format as JSON array.`;
    try {
      const text = await callGemini(prompt, "You are a JSON generator. Return strictly a JSON array of objects with 'title' and 'description'.");
      const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const data = JSON.parse(cleanText);

      if (user) {
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'roadmap', 'current'), {
          steps: data,
          updatedAt: serverTimestamp()
        });
      }
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800">Learning Roadmap</h2>
          <p className="text-slate-500 text-xs md:text-sm">Your path to mastery</p>
        </div>
        <button
          onClick={generateRoadmap}
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-70 flex items-center space-x-2 shadow-lg shadow-indigo-200"
        >
          {loading ? <RefreshCw size={18} className="animate-spin" /> : <Sparkles size={18} />}
          <span className="hidden md:inline">Generate</span>
        </button>
      </div>

      <div className="space-y-4">
        {roadmap.length === 0 && !loading && (
          <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
            <Target size={32} className="mx-auto text-slate-300 mb-2" />
            <p className="text-slate-500 text-sm">No roadmap yet. Click Generate!</p>
          </div>
        )}
        {roadmap.map((step, index) => (
          <div key={index} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold border-2 border-white shadow-sm z-10">
                {index + 1}
              </div>
              {index !== roadmap.length - 1 && <div className="w-0.5 h-full bg-slate-200 -my-1" />}
            </div>
            <div className="flex-1 pb-6">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-1">{step.title}</h3>
                <p className="text-slate-600 text-sm">{step.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Main App Component ---

const VistarMVP = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [userProfile, setUserProfile] = useState({ name: "Student", field: "General Studies", goal: "Learn" });
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        await signInWithCustomToken(auth, __initial_auth_token);
      } else {
        await signInAnonymously(auth);
      }
    };
    initAuth();
    return onAuthStateChanged(auth, (u) => { setUser(u); setAuthLoading(false); });
  }, []);

  useEffect(() => {
    if (!user) return;
    return onSnapshot(doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'profile'), (s) => {
      if (s.exists()) setUserProfile(s.data());
    });
  }, [user]);

  const saveProfile = async () => {
    if (user) await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'profile'), userProfile);
    setShowSettings(false);
  };

  const renderContent = () => {
    if (authLoading) return <div className="flex h-screen items-center justify-center text-indigo-500 animate-pulse"><Brain size={48} /></div>;
    if (!user) return <div className="p-8 text-center text-red-500">Authentication Error</div>;

    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6 pb-20 md:pb-0 animate-fadeIn">
            <DailyQuote />
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 md:p-8 text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
              <div className="absolute -top-10 -right-10 opacity-10"><Brain size={200} /></div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2 relative z-10">Hi, {userProfile.name}!</h1>
              <p className="opacity-90 text-sm md:text-lg mb-6 relative z-10">Ready to master <span className="font-semibold text-yellow-300">{userProfile.field}</span>?</p>
              <div className="flex gap-3 relative z-10 flex-wrap">
                <button onClick={() => setActiveTab('focus')} className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-lg font-medium text-sm hover:bg-white/30 transition-colors">Start Focus</button>
                <button onClick={() => setActiveTab('practice')} className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-50 shadow-sm">Skill Labs</button>
                <button onClick={() => setActiveTab('explore')} className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-50 shadow-sm flex items-center gap-1"><Search size={14} /> Find Courses</button>
              </div>
            </div>

            <QuickAccessTools user={user} />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
                <div className="p-3 rounded-lg bg-blue-100 text-blue-600"><Clock size={24} /></div>
                <div><p className="text-slate-500 text-xs font-bold uppercase">Focus Time</p><p className="text-xl font-bold text-slate-800">12.5h</p></div>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
                <div className="p-3 rounded-lg bg-purple-100 text-purple-600"><BookOpen size={24} /></div>
                <div><p className="text-slate-500 text-xs font-bold uppercase">Resources</p><p className="text-xl font-bold text-slate-800">24</p></div>
              </div>
            </div>
          </div>
        );
      case 'insights': return <LearnerInsights userProfile={userProfile} />;
      case 'explore': return <CourseExplorer userProfile={userProfile} />;
      case 'resources': return <SmartLibrary user={user} userProfile={userProfile} />;
      case 'chat': return <AIChat user={user} userProfile={userProfile} />;
      case 'roadmap': return <Roadmap user={user} userProfile={userProfile} />;
      case 'practice': return <PracticeArena userProfile={userProfile} />;
      case 'focus': return <div className="h-full pb-20 md:pb-0"><FocusTimer /></div>;
      default: return null;
    }
  };

  const navItems = [
    { id: 'dashboard', icon: Layout, label: 'Home' },
    { id: 'insights', icon: BarChart2, label: 'Insights' },
    { id: 'chat', icon: MessageSquare, label: 'Vision' },
    { id: 'practice', icon: Gamepad2, label: 'Practice' },
    { id: 'resources', icon: BookOpen, label: 'Library' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-20 lg:w-64 bg-white border-r border-slate-200 flex-col justify-between z-20">
        <div>
          <div className="p-6 flex items-center space-x-3 text-indigo-600">
            <Brain size={32} strokeWidth={2.5} />
            <span className="text-2xl font-bold tracking-tight hidden lg:block">Vistar</span>
          </div>
          <nav className="mt-8 px-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === item.id ? 'bg-indigo-50 text-indigo-600 font-medium shadow-sm' : 'text-slate-500 hover:bg-slate-50'
                  }`}
              >
                <item.icon size={22} />
                <span className="hidden lg:block">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="p-4 border-t border-slate-100">
          <button onClick={() => setShowSettings(true)} className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50">
            <Settings size={20} />
            <span className="hidden lg:block">Settings</span>
          </button>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-2 py-2 flex justify-between items-center z-50 safe-bottom">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center p-2 rounded-lg transition-all ${activeTab === item.id ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400'
              }`}
          >
            <item.icon size={22} />
            <span className="text-[10px] font-medium mt-1">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <div className="md:hidden flex justify-between items-center p-4 bg-white border-b border-slate-100 safe-top">
          <div className="flex items-center space-x-2 text-indigo-600">
            <Brain size={24} strokeWidth={2.5} />
            <span className="text-xl font-bold">Vistar</span>
          </div>
          <button onClick={() => setShowSettings(true)}><Settings size={20} className="text-slate-500" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="max-w-5xl mx-auto h-full">
            {renderContent()}
          </div>
        </div>

        {/* Settings Modal */}
        {showSettings && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-end">
            <div className="w-full max-w-sm bg-white h-full shadow-2xl p-6 animate-slideLeft flex flex-col">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold text-slate-800">Settings</h2>
                <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-slate-100 rounded-full"><ChevronRight /></button>
              </div>
              <div className="space-y-4 flex-1">
                <input
                  value={userProfile.name}
                  onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
                  placeholder="Name"
                  className="w-full px-4 py-3 rounded-lg border border-slate-200"
                />
                <select
                  value={userProfile.field}
                  onChange={(e) => setUserProfile({ ...userProfile, field: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white"
                >
                  <option>General Studies</option>
                  <option>Computer Science</option>
                  <option>Medicine</option>
                  <option>Business</option>
                </select>
                <button onClick={saveProfile} className="w-full py-3 bg-indigo-600 text-white rounded-lg font-medium shadow-md">Save Changes</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VistarMVP;