import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, HelpCircle, Code2, Play, ChevronRight, Terminal, 
  Github, Heart, Cpu, FileCode, CheckCircle, RefreshCcw, 
  ArrowLeft, Clock, ShieldCheck, Gamepad2, Award, Download, 
  Copy, Layers, ArrowUpRight, Check, BookOpen, Key, Zap, Flame, Lock, Unlock, Eye, Search, Tag, Filter, Bookmark,
  User, Package, FileText, Video, Target, MessageSquare
} from "lucide-react";
import { ProjectItem, UserSession } from "../types";
import ReviewCommentsSection from "./ReviewCommentsSection";
import { sanitizeHtml } from "../utils/sanitize";

interface ProjectsPageProps {
  initialProjects: ProjectItem[];
  currentUser?: UserSession;
  onBookmark?: (id: string) => void;
  setActivePage?: (page: string) => void;
  navKey?: number;
  defaultProjectId?: string;
  onClearDefault?: () => void;
  isLoading?: boolean;
}

// ==========================================
// AUTO-PLAYING / INTERACTIVE COMPONENT DETAILS FOR CARDS
// ==========================================

// Simple Auto-typing or state morphing loop for Card Preview: RPG Arena
function MiniRPGLoop() {
  const [frame, setFrame] = useState(0);
  const logs = [
    "⚔️ Guido swings sword!",
    "💥 Red Slime takes 15 DMG",
    "👾 Red Slime attacks back!",
    "🛡️ Guido blocks! -4 HP",
    "🧪 Guido uses Health Potion",
    "✨ Regenerated +50 HP",
    "🏆 Guido defeats Red Slime!"
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame((prev) => (prev + 1) % logs.length);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full h-full bg-[#0c101d] p-4 font-mono text-[11px] text-slate-100 flex flex-col justify-between overflow-hidden relative">
      {/* Visual RPG Representation */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
        <div className="flex flex-col items-start gap-1">
          <span className="text-peach font-bold flex items-center gap-1">
            <Flame className="w-3 h-3 text-peach animate-pulse" /> Guido (LVL 5)
          </span>
          <div className="w-16 h-1 bg-slate-800 rounded">
            <div className="bg-emerald-500 h-full rounded transition-all duration-500" style={{ width: frame === 3 ? "50%" : frame === 4 ? "90%" : "80%" }} />
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-slate-400">Slime (HP: 40)</span>
          <div className="w-16 h-1 bg-slate-800 rounded">
            <div className="bg-rose-500 h-full rounded transition-all duration-500" style={{ width: frame === 1 ? "40%" : frame >= 6 ? "0%" : "100%" }} />
          </div>
        </div>
      </div>

      <div className="flex-grow flex flex-col justify-center space-y-1 bg-[#121829] rounded p-2 border border-slate-800/40 min-h-[60px]">
        <div className="text-slate-500 text-[9px] uppercase tracking-wider text-left">Active Console Stream</div>
        <div className="text-[#FF9B6A] font-bold text-left text-xs animate-fade-in key={frame}">
          {logs[frame]}
        </div>
      </div>

      <div className="absolute right-2 bottom-2 text-[9px] text-[#5F8F97] font-bold uppercase select-none opacity-40">
        Demo Loop
      </div>
    </div>
  );
}

// Simple Auto-playing countdown visual timer for Card Preview: Pomodoro
function MiniTimerLoop() {
  const [seconds, setSeconds] = useState(1500); // 25:00
  const [isBreak, setIsBreak] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          let nextBreak = false;
          setIsBreak((b) => {
            nextBreak = !b;
            return nextBreak;
          });
          return nextBreak ? 300 : 1500; // Shift: Break is 5 min (300s), Work is 25 min (1500s)
        }
        return prev - 80; // Speed up countdown for visual aesthetics
      });
    }, 300);
    return () => clearInterval(timer);
  }, []);

  const progressPct = (seconds / 1500) * 100;
  const minutesLabel = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secondsLabel = (seconds % 60).toString().padStart(2, "0");

  return (
    <div className="w-full h-full bg-[#090D16] p-4 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="relative w-24 h-24 rounded-full border-4 border-slate-800 flex items-center justify-center">
        {/* Animated Radial SVG Border to represent progress */}
        <svg className="absolute inset-0 -rotate-90 w-full h-full" viewBox="0 0 100 100">
          <circle 
            cx="50" 
            cy="50" 
            r="44" 
            fill="transparent" 
            stroke="#5F8F97" 
            strokeWidth="4" 
            strokeDasharray="276"
            strokeDashoffset={276 - (276 * progressPct) / 100}
            className="transition-all duration-300"
          />
        </svg>
        <div className="text-center font-mono text-white text-base font-bold flex flex-col items-center leading-none">
          <span>{minutesLabel}:{secondsLabel}</span>
          <span className="text-[8px] text-[#FF9B6A] font-bold uppercase tracking-widest mt-1">
            {isBreak ? "Break" : "Working"}
          </span>
        </div>
      </div>
      
      {/* Decorative slider trace */}
      <div className="w-full mt-3 h-1 bg-slate-800 rounded overflow-hidden">
        <div className="bg-peach h-full transition-all duration-300" style={{ width: `${progressPct}%` }} />
      </div>
    </div>
  );
}

// Simple Auto-scrolling ASCII lock representation for Card Preview: Crypt
function MiniCryptLoop() {
  const [stage, setStage] = useState(0); // 0 = plain, 1 = encrypting, 2 = ciphered
  const plains = ["SecretsVault", "PythonCode", "SecureSalt"];
  const ciphers = ["GyvshgfKnbyf", "ClgubaPbqr", "FspasfFnyg"];

  useEffect(() => {
    const interval = setInterval(() => {
      setStage((prev) => (prev + 1) % 3);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const activeIndex = 0; // consistent file preview label

  return (
    <div className="w-full h-full bg-[#0a0e1a] p-4 flex flex-col justify-between font-mono text-[11px] text-slate-300 overflow-hidden relative">
      <div className="text-slate-500 text-[10px] uppercase flex items-center justify-between border-b border-slate-800 pb-2 mb-1">
        <span>Cryptex System</span>
        <span>AES-Salt v2</span>
      </div>

      <div className="space-y-1.5 py-1">
        <div className="flex justify-between items-center bg-[#13192c] p-1.5 rounded">
          <span className="text-slate-400">INPUT:</span>
          <span className="text-white font-bold">{plains[activeIndex]}</span>
        </div>

        <div className="flex items-center justify-center py-0.5">
          {stage === 0 && <span className="text-emerald-400 text-[10px] flex items-center gap-1"><Unlock className="w-3.5 h-3.5" /> Plain Mode</span>}
          {stage === 1 && <span className="text-amber-400 text-[10px] flex items-center gap-1 animate-pulse"><Zap className="w-3.5 h-3.5 animate-spin" /> Salt Shift Running...</span>}
          {stage === 2 && <span className="text-peach text-[10px] flex items-center gap-1"><Lock className="w-3.5 h-3.5 text-peach" /> Sealed Crypt Payload</span>}
        </div>

        <div className="flex justify-between items-center bg-[#13192c] p-1.5 rounded border border-slate-800/80">
          <span className="text-[#5F8F97] font-bold">OUTPUT:</span>
          <span className={`font-bold transition-all duration-500 ${stage === 2 ? "text-peach" : "text-slate-500"}`}>
            {stage === 0 ? "......" : stage === 1 ? "xZ-8#m@9" : ciphers[activeIndex]}
          </span>
        </div>
      </div>
    </div>
  );
}

// Component to dynamically mount correct animation loop on main project cards
export function ProjectCardPreview({ projectId }: { projectId: string }) {
  if (projectId === "proj-rpg") return <MiniRPGLoop />;
  if (projectId === "proj-pomodoro") return <MiniTimerLoop />;
  if (projectId === "proj-crypt") return <MiniCryptLoop />;
  
  // Standard generic fallback layout if additional mock-data projects enter
  return (
    <div className="w-full h-full bg-[#0F172A] p-6 flex flex-col justify-center items-center text-slate-400 space-y-2">
      <Terminal className="w-8 h-8 text-peach" />
      <span className="text-xs font-mono">Python Code Terminal Output</span>
    </div>
  );
}

// ==========================================
// DETAILED HIGH-FIDELITY ACTIVE INTERACTIVE PLAYGROUNDS
// ==========================================

// RPG Arena Detailed Game Simulator
function RPGArenaPlayground({ onLogUpdate }: { onLogUpdate: (step: string) => void }) {
  const [playerHp, setPlayerHp] = useState(100);
  const [slimeHp, setSlimeHp] = useState(40);
  const [goldCount, setGoldCount] = useState(30);
  const [activeWeapon, setActiveWeapon] = useState("Broadsword");
  const [gameLog, setGameLog] = useState<string[]>([
    "🧙 Welcome, Guido! An aggressive Level 1 Red Slime blocks your trail!"
  ]);
  const [isDead, setIsDead] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [isDamaging, setIsDamaging] = useState(false);

  const resetGame = () => {
    setPlayerHp(100);
    setSlimeHp(40);
    setGoldCount(30);
    setGameLog(["⚔️ Arena restored. A wild Red Slime emerges (HP: 40, ATK: 8)"]);
    setIsDead(false);
    setIsWon(false);
  };

  const logMessage = (msg: string) => {
    setGameLog(prev => [msg, ...prev.slice(0, 7)]);
    onLogUpdate(msg);
  };

  const handleSlash = () => {
    if (isDead || isWon) return;
    setIsDamaging(true);

    // Deal damage to slime
    const damage = Math.floor(Math.random() * 12) + 10; // 10-22 damage
    const nextSlimeHp = Math.max(0, slimeHp - damage);
    setSlimeHp(nextSlimeHp);
    logMessage(`⚔️ You swing your ${activeWeapon} and deal ${damage} damage to the Slime!`);

    if (nextSlimeHp <= 0) {
      setIsWon(true);
      const lootedGold = Math.floor(Math.random() * 15) + 10;
      setGoldCount(prev => prev + lootedGold);
      logMessage(`🏆 Victory! Red Slime defeated. You searched the sludge and looted ${lootedGold} gold!`);
      setIsDamaging(false);
      return;
    }

    // Slime response strike after small timeout
    setTimeout(() => {
      const counterAtk = Math.floor(Math.random() * 6) + 4; // 4-10 attack
      const nextPlayerHp = Math.max(0, playerHp - counterAtk);
      setPlayerHp(nextPlayerHp);
      logMessage(`💥 Slime strikes you with its acidic blob! You lost ${counterAtk} HP.`);

      if (nextPlayerHp <= 0) {
        setIsDead(true);
        logMessage("💀 Your HP hit 0. You collapsed into a pile of bones. Refresh to restart!");
      }
      setIsDamaging(false);
    }, 800);
  };

  const handleUsePotion = () => {
    if (isDead || isWon) return;
    if (playerHp >= 100) {
      logMessage("❌ Your HP is already topped off. No need to waste potions!");
      return;
    }
    const healed = Math.min(100 - playerHp, 45);
    setPlayerHp(prev => prev + healed);
    logMessage(`🧪 You chug a red potion. Replenished +${healed} HP!`);
  };

  return (
    <div className="bg-[#0c101d] border border-slate-800 text-slate-100 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-1.5">
          <Gamepad2 className="w-4 h-4 text-peach" />
          <span className="font-mono text-xs font-bold text-slate-300">Terminal RPG Console (GUI Layer)</span>
        </div>
        <button 
          onClick={resetGame}
          className="text-slate-400 hover:text-white transition hover:bg-slate-800/80 p-1.5 rounded-lg text-xs flex items-center gap-1"
        >
          <RefreshCcw className="w-3.5 h-3.5" /> Re-trigger Battle
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Guido Stats */}
        <div className={`p-3 rounded-xl border transition-all ${isDead ? "bg-red-950/20 border-red-900/60" : "bg-slate-900/40 border-slate-800"}`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-bold text-sm text-peach">🧙 Guido</span>
            <span className="text-[10px] font-mono text-[#5F8F97] font-semibold">{playerHp}/100 HP</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="bg-emerald-500 h-full transition-all duration-300" 
              style={{ width: `${playerHp}%` }} 
            />
          </div>
          <div className="mt-2 text-[10px] text-slate-400 text-left flex justify-between font-mono">
            <span>Attack: 15-25 ATK</span>
            <span className="text-amber-400">💰 {goldCount} G</span>
          </div>
        </div>

        {/* Slime Stats */}
        <div className={`p-3 rounded-xl border transition-all ${isWon ? "bg-emerald-950/20 border-emerald-900/60" : "bg-slate-900/40 border-slate-800"}`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-bold text-sm text-slate-200">👾 Red Slime</span>
            <span className="text-[10px] font-mono text-slate-400">{(slimeHp / 40 * 100).toFixed(0)}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`bg-rose-500 h-full transition-all duration-300 ${isDamaging ? "animate-pulse" : ""}`} 
              style={{ width: `${(slimeHp / 40) * 100}%` }} 
            />
          </div>
          <div className="mt-2 text-[10px] text-slate-400 text-left flex justify-between font-mono">
            <span>Type: Acid Slime</span>
            <span className="text-rose-400">Lvl: 1 Danger</span>
          </div>
        </div>
      </div>

      {/* Retro combat stream visual */}
      <div className="bg-slate-950/80 p-3 rounded-xl h-28 overflow-y-auto font-mono text-[11px] text-left border border-slate-900 space-y-1.5">
        {gameLog.map((log, idx) => (
          <div key={idx} className={`leading-relaxed ${idx === 0 ? "text-white font-bold" : "text-slate-500"}`}>
            {log}
          </div>
        ))}
      </div>

      {/* Commands Actions controllers */}
      <div className="flex flex-wrap gap-2 pt-1.5">
        <button
          onClick={handleSlash}
          disabled={isDead || isWon || isDamaging}
          className="flex-1 bg-gradient-to-r from-peach to-[#F8854B] hover:opacity-95 text-white py-2 px-3.5 rounded-xl font-bold text-xs transition active:scale-95 disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Flame className="w-4 h-4 text-white" />
          Attack Slime
        </button>
        <button
          onClick={handleUsePotion}
          disabled={isDead || isWon || isDamaging}
          className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-2 px-3.5 rounded-xl font-bold text-xs transition active:scale-95 disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-1.5 border border-slate-700"
        >
          <Sparkles className="w-4 h-4 text-[#FF9B6A]" />
          Drink potion
        </button>
      </div>
    </div>
  );
}

// Pomodoro Countdown Clock Simulator
function PomodoroArenaPlayground({ onLogUpdate }: { onLogUpdate: (step: string) => void }) {
  const [timeLeft, setTimeLeft] = useState(1500); // 25 mins
  const [isRunning, setIsRunning] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [mode, setMode] = useState<"Work" | "Break">("Work");
  const [isTickFast, setIsTickFast] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (mode === "Work") {
              setMode("Break");
              setSessionCount(s => s + 1);
              onLogUpdate("🔔 Work session finished! Text logs saved to study_records.txt. Starting 5-minute deep-breath Break.");
              return 300; // Break 5 mins
            } else {
              setMode("Work");
              onLogUpdate("⏱️ Break over! Transitioning state back to Concentration mode. Get focused.");
              return 1500; // Work 25 mins
            }
          }
          return prev - (isTickFast ? 15 : 1); // allow 15x simulation speed
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, mode, isTickFast]);

  const handleStartStop = () => {
    setIsRunning(!isRunning);
    onLogUpdate(isRunning ? "⏸️ Study Clock paused. Countdown state preserved." : `⏱️ Focus timer started in ${mode} mode.`);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(mode === "Work" ? 1500 : 300);
    onLogUpdate("🔄 Timer reset. Buffers refreshed.");
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainSecs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainSecs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="bg-[#090D16] border border-slate-800 text-slate-100 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-[#5F8F97]" />
          <span className="font-mono text-xs font-bold text-slate-300">Live Study Clock Control</span>
        </div>
        <div className="flex gap-1">
          <button 
            onClick={() => setIsTickFast(!isTickFast)}
            className={`px-2 py-0.5 rounded text-[10px] font-mono border transition ${
              isTickFast 
                ? "bg-peach text-slate-900 border-transparent font-bold" 
                : "bg-slate-900 text-slate-400 border-slate-700 hover:text-white"
            }`}
          >
            {isTickFast ? "⚡ 15x Sim Speed" : "🐢 Normal Speed"}
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center py-4 relative">
        <div className="w-32 h-32 rounded-full border-4 border-slate-800 flex flex-col items-center justify-center bg-slate-950/40 relative shadow-inner">
          <span className="text-2xl font-mono text-white font-black tracking-wide">{formatTimer(timeLeft)}</span>
          <span className="text-[10px] font-mono mt-1 font-bold text-slate-400 tracking-widest uppercase">
            {mode === "Work" ? " сосредоточение" : " РЕКРЕАЦИЯ"}
          </span>
          <span className="text-[9px] text-[#5F8F97] font-sans font-medium mt-1">
            Status: {isRunning ? "Ticking" : "Paused"}
          </span>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleStartStop}
          className={`flex-1 font-bold text-xs py-2 px-4 rounded-xl transition ${
            isRunning 
              ? "bg-amber-600 text-white" 
              : "bg-[#5F8F97] text-white hover:bg-[#4f787f]"
          }`}
        >
          {isRunning ? "Pause Timer" : "Commence Focus Timer"}
        </button>
        <button
          onClick={handleReset}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs py-2 px-3 rounded-xl transition"
        >
          Reset Hour
        </button>
      </div>

      <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-900 flex justify-between items-center text-xs font-mono text-left">
        <div>
          <span className="text-slate-400 block text-[9px] uppercase tracking-wider">Active Mode</span>
          <span className="text-peach font-bold">{mode === "Work" ? "📚 Work Loop (25 Min)" : "☕ Rest Loop (5 Min)"}</span>
        </div>
        <div className="text-right">
          <span className="text-slate-400 block text-[9px] uppercase tracking-wider">Cycles Cleared</span>
          <span className="text-white font-bold">{sessionCount} Completed 🔥</span>
        </div>
      </div>
    </div>
  );
}

// Cryptography salt offset encryptor simulator
function CypherPadArenaPlayground({ onLogUpdate }: { onLogUpdate: (step: string) => void }) {
  const [inputText, setInputText] = useState("Python is creative");
  const [passSalt, setPassSalt] = useState("FunWithTurtle");
  const [encryptedOutput, setEncryptedOutput] = useState("");
  const [isLocked, setIsLocked] = useState(false);

  const calculateShift = (salt: string) => {
    let charSum = 0;
    for (let i = 0; i < salt.length; i++) {
      charSum += salt.charCodeAt(i);
    }
    return charSum % 26;
  };

  const handleCryptToggle = () => {
    const shift = calculateShift(passSalt);
    if (!isLocked) {
      // Encrypt text logic matching Python modular cipher
      let cipherText = "";
      for (let i = 0; i < inputText.length; i++) {
        const char = inputText[i];
        if (/[a-zA-Z]/.test(char)) {
          const isUpper = char === char.toUpperCase();
          const startCode = isUpper ? 65 : 97;
          const rotated = ((char.charCodeAt(0) - startCode + shift) % 26) + startCode;
          cipherText += String.fromCharCode(rotated);
        } else {
          cipherText += char;
        }
      }
      setEncryptedOutput(cipherText);
      setIsLocked(true);
      onLogUpdate(`🔒 Salt key evaluated (ASCII code summation). Encryption shift established: ${shift}. Encrypted Payload write to binary stream completed.`);
    } else {
      setIsLocked(false);
      onLogUpdate("🔓 Decoding payload. Verified passcode signature. Decrypted source plain text successfully restored.");
    }
  };

  return (
    <div className="bg-[#0a0e1a] border border-slate-800 text-slate-100 rounded-2xl p-5 space-y-4 shadow-xl text-left">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-peach" />
          <span className="font-mono text-xs font-bold text-slate-300">Cypher Keyboard Console</span>
        </div>
        <span className="text-[10px] bg-peach/10 text-peach px-2 py-0.5 rounded border border-peach/20 font-bold">
          AES-Salt Active
        </span>
      </div>

      <div className="space-y-3.5">
        <div>
          <label className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1">Source Message Plaintext</label>
          <input 
            type="text"
            value={inputText}
            onChange={(e) => {
              if (!isLocked) setInputText(e.target.value);
            }}
            disabled={isLocked}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-peach focus:outline-none transition text-slate-200"
          />
        </div>

        <div>
          <label className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1">Passcode Salt Key</label>
          <input 
            type="text"
            value={passSalt}
            onChange={(e) => {
              if (!isLocked) setPassSalt(e.target.value);
            }}
            disabled={isLocked}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-peach focus:outline-none transition text-slate-200 font-mono"
          />
        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 relative overflow-hidden flex flex-col justify-center min-h-[50px]">
          <span className="text-[9px] text-[#5F8F97] block font-mono">ENCRYPTED CIPHER OUT</span>
          <span className={`text-sm font-mono font-bold mt-1 tracking-wide ${isLocked ? "text-peach" : "text-slate-600 font-light"}`}>
            {isLocked ? encryptedOutput : "Payload Unsealed - Ready for Encryption"}
          </span>
        </div>

        <button
          onClick={handleCryptToggle}
          className={`w-full font-bold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer ${
            isLocked 
              ? "bg-slate-800 text-white hover:bg-slate-700 border border-slate-700" 
              : "bg-gradient-to-r from-peach to-[#F8854B] text-white hover:opacity-95 shadow-md shadow-peach/10"
          }`}
        >
          {isLocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          <span>{isLocked ? "Decrypt Database Payload" : "Cryptographically Seal Text"}</span>
        </button>
      </div>
    </div>
  );
}

// Controller to load the proper detailed sandbox screen inside Detail workspace panel
function ActiveProjectSandbox({ projectId, onLogUpdate }: { projectId: string; onLogUpdate: (step: string) => void }) {
  if (projectId === "proj-rpg") return <RPGArenaPlayground onLogUpdate={onLogUpdate} />;
  if (projectId === "proj-pomodoro") return <PomodoroArenaPlayground onLogUpdate={onLogUpdate} />;
  if (projectId === "proj-crypt") return <CypherPadArenaPlayground onLogUpdate={onLogUpdate} />;
  
  return (
    <div className="bg-[#0c101d] p-6 rounded-2xl border border-slate-800 flex items-center justify-center text-slate-400 font-mono text-xs h-64">
      ❌ Interactive Sandbox not implemented for this project id.
    </div>
  );
}

// ==========================================
// PRIMARY COMPONENT LOGIC
// ==========================================

export default function ProjectsPage({ initialProjects, currentUser, onBookmark, setActivePage, navKey, defaultProjectId, onClearDefault, isLoading = false }: ProjectsPageProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"aim" | "assets" | "walkthrough" | "documents" | "code" | "preview" | "discussion">("aim");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // Custom interactive states for detailed modules
  const [downloadingFileId, setDownloadingFileId] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(true);
  const [videoProgress, setVideoProgress] = useState<number>(38);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(true);
  const [activeCodeFile, setActiveCodeFile] = useState<string>("main.py");
  
  const getAttachedDocuments = (id: string) => {
    const pObj = initialProjects.find(p => p.id === id);
    if (pObj?.documents && pObj.documents.length > 0) {
      return pObj.documents;
    }
    if (id === "proj-rpg") {
      return [
        { id: "rpg-pdf", title: "RPG Battle Engine - Architecture Handbook", filename: "rpg_architecture_handbook.pdf", size: "3.2 MB", type: "PDF" },
        { id: "rpg-sheet", title: "Python Standard OOP Quick Reference Cheatsheet", filename: "python_oop_cheatsheet.pdf", size: "1.4 MB", type: "PDF" },
        { id: "rpg-bundle", title: "RPG Battle Game Production Package (.zip)", filename: "rpg_battle_game_source.zip", size: "12.6 MB", type: "ZIP" }
      ];
    }
    if (id === "proj-pomodoro") {
      return [
        { id: "pomo-pdf", title: "Terminal Buffer & Clock Optimization Secrets", filename: "terminal_clock_optimization.pdf", size: "2.8 MB", type: "PDF" },
        { id: "pomo-sheet", title: "Focus Timer State Transitions Flowchart", filename: "pomodoro_sessions_flow.pdf", size: "0.9 MB", type: "PDF" },
        { id: "pomo-bundle", title: "Desktop Pomodoro Executable Offline Bundle", filename: "pomodoro_timer_offline.zip", size: "8.4 MB", type: "ZIP" }
      ];
    }
    return [
      { id: "cipher-pdf", title: "File AES-Salt Permutation & Offset Mathematics Guide", filename: "cryptography_offsets_maths.pdf", size: "3.7 MB", type: "PDF" },
      { id: "cipher-sheet", title: "Modular Shift MOD-26 Cypher Reference Tables", filename: "cypher_offsets_table.pdf", size: "1.1 MB", type: "PDF" },
      { id: "cipher-bundle", title: "AES Secure Cypher Keys Integration Library", filename: "cipher_encryption_vault.zip", size: "6.2 MB", type: "ZIP" }
    ];
  };

  const getRequiredAssets = (id: string) => {
    const pObj = initialProjects.find(p => p.id === id);
    if (pObj?.assets && pObj.assets.length > 0) {
      return pObj.assets;
    }
    if (id === "proj-rpg") {
      return [
        { path: "assets/monsters_db.json", size: "3.4 KB", type: "JSON Data", purpose: "Contains structural schemas specifying default health stats and critical ratios for procedural Slime, Goblin, Dragon, and Wizard opponents." },
        { path: "sounds/combat_soundtrack.wav", size: "4.8 MB", type: "Wave Audio", purpose: "Continuous looping CLI game background melodies mapping battle intensity changes." },
        { path: "graphics/art_banners.txt", size: "12 KB", type: "Raw ASCII Art", purpose: "Custom ASCII borders rendering dungeon gates and dramatic sword-hit splash headers." }
      ];
    }
    if (id === "proj-pomodoro") {
      return [
        { path: "configs/pomodoro_rules.yaml", size: "1.2 KB", type: "YAML Rules", purpose: "User-defined presets specifying working sessions, small breaks, and long breaks timings." },
        { path: "audio/alarm_buzz.wav", size: "350 KB", type: "Wave Audio", purpose: "Auditory alarm effect triggered right as working clocks hit zero." },
        { path: "logs/sessions_template.csv", size: "180B", type: "CSV Template", purpose: "Columns preset map matching index logging records for documenting finished work periods offline." }
      ];
    }
    return [
      { path: "keys/default_salts.bin", size: "512B", type: "Binary Salts Array", purpose: "Dynamic base coordinate values utilized as offset sums for rotation complexity computations." },
      { path: "documents/sample_plain.txt", size: "1.8 KB", type: "Unencrypted Text", purpose: "Standard unencrypted sandbox test case file used for integrity validation procedures." },
      { path: "configs/aes_specs.json", size: "900B", type: "JSON Spec Schema", purpose: "Validation bounds schema defining key pad lengths and modular arithmetic limits." }
    ];
  };

  const handleDocumentDownload = (docId: string, filename: string) => {
    if (downloadingFileId) return;
    setDownloadingFileId(docId);
    setDownloadProgress(0);
    
    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setDownloadingFileId(null);
            // Simulate direct local download trigger safely
            const link = document.createElement("a");
            link.href = "data:text/plain;charset=utf-8," + encodeURIComponent(`Educational companion code file download for filename: ${filename}\nCompiled with love by Guido.`);
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showCopiedToast(`Downloaded ${filename} successfully!`);
          }, 300);
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };
  
  useEffect(() => {
    if (defaultProjectId) {
      setSelectedProjectId(defaultProjectId);
      setActiveTab("aim");
      window.scrollTo(0, 0);
      if (onClearDefault) {
        onClearDefault();
      }
    }
  }, [defaultProjectId, onClearDefault]);
  
  useEffect(() => {
    if (selectedProjectId) {
      window.scrollTo(0, 0);
    }
  }, [selectedProjectId]);
  
  const handleCardCopy = (id: string, code: string, e: React.MouseEvent) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };
  
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const difficultyOptions = ["All", "Beginner", "Intermediate", "Advanced"];
  
  // Filter logic
  const filteredProjects = initialProjects.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "All" || p.category === activeCategory;
    const matchesDifficulty = selectedDifficulty === "All" || p.difficulty === selectedDifficulty;
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  // Backwards compatibility safety in case selections are triggered
  const selectedProjObj = initialProjects.find(p => p.id === selectedProjectId) || null;

  // Track Likes system locally with persistence in LocalStorage
  const [likedProjects, setLikedProjects] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem("lovedProjects");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [likesCount, setLikesCount] = useState<Record<string, number>>(() => {
    // populate initial defaults corresponding to metadata mockup
    const map: Record<string, number> = {};
    initialProjects.forEach((p) => {
      if (p.id === "proj-rpg") map[p.id] = 124;
      if (p.id === "proj-pomodoro") map[p.id] = 98;
      if (p.id === "proj-crypt") map[p.id] = 112;
    });
    return map;
  });

  const [consoleStepLogs, setConsoleStepLogs] = useState<string[]>([]);
  const [copyCodeSuccess, setCopyCodeSuccess] = useState(false);
  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: "" });

  const showCopiedToast = (msg: string = "Code copied!") => {
    setToast({ show: true, message: msg });
  };

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast({ show: false, message: "" });
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  // Stepper trace trackers
  const [traceStepIdx, setTraceStepIdx] = useState(0);

  useEffect(() => {
    if (selectedProjObj) {
      setTraceStepIdx(0);
      setConsoleStepLogs([...selectedProjObj.interactivePreviewLog.slice(0, 2)]);
      setActiveTab("aim");
    }
  }, [selectedProjectId]);

  const handleNextTraceStep = () => {
    if (!selectedProjObj) return;
    const currentList = selectedProjObj.interactivePreviewLog;
    if (traceStepIdx < currentList.length) {
      setTraceStepIdx(prev => prev + 1);
    }
  };

  const handleResetTraceSteps = () => {
    setTraceStepIdx(0);
  };

  const toggleLike = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const isLiked = likedProjects[id];
    const newLikesMap = { ...likesCount };
    const newLikedMap = { ...likedProjects };

    if (isLiked) {
      newLikesMap[id] = (newLikesMap[id] || 0) - 1;
      newLikedMap[id] = false;
    } else {
      newLikesMap[id] = (newLikesMap[id] || 0) + 1;
      newLikedMap[id] = true;
    }

    setLikesCount(newLikesMap);
    setLikedProjects(newLikedMap);
    try {
      localStorage.setItem("lovedProjects", JSON.stringify(newLikedMap));
    } catch (err) {
      console.warn("Storage write restriction:", err);
    }
  };

  const copySourceCodeToClipboard = () => {
    if (!selectedProjObj) return;
    navigator.clipboard.writeText(selectedProjObj.sourceCode);
    setCopyCodeSuccess(true);
    showCopiedToast(`"${selectedProjObj.title}" blueprint source code copied!`);
    setTimeout(() => setCopyCodeSuccess(false), 2000);
  };

  // Build specifications mappings for visual details
  const getExtendedMeta = (id: string) => {
    const pObj = initialProjects.find(p => p.id === id);
    if (pObj && pObj.id !== "proj-rpg" && pObj.id !== "proj-pomodoro" && pObj.id !== "proj-crypt") {
      return {
        buildTime: pObj.buildTime || "2 Hours",
        category: pObj.category || "General",
        categoryTag: pObj.category || "General",
        technologies: pObj.tags.length > 0 ? pObj.tags : ["Python", "Algorithms"],
        aimOfProject: pObj.aimOfProject || pObj.description || "Fully functional Python creation workflow.",
        concepts: pObj.concepts && pObj.concepts.length > 0 ? pObj.concepts : ["Dynamic Logic Paths", "Computational Thinking", "Command Sequences"],
        steps: pObj.steps && pObj.steps.length > 0 ? pObj.steps : [
          { title: "Understand Core Logic", content: "Analyze objectives and dependencies before initializing." },
          { title: "Develop Code Blocks", content: pObj.description },
          { title: "Verify Outputs & Execution Logs", content: "Run checking loops to assert expected output bounds." }
        ]
      };
    }
    if (id === "proj-rpg") {
      return {
        buildTime: "1.5 Hours",
        category: "Games & Entertainment",
        categoryTag: "Games",
        technologies: ["random Module", "Python Class Matrices", "Dynamic HP Arrays", "State Preservation Loops"],
        aimOfProject: "Conceive and assemble a fully functional CLI role-playing battle engine. You will construct a strict user status tracker, random numerical modifiers for hits / damage, gold rewards, item index manipulation, and procedural loop exceptions checking to survive combat scenarios.",
        concepts: ["Classes & OOP Constructors", "Object State Retention", "Exceptions Error Prevention", "Dictionary Collections", "Random Loot Ratios"],
        steps: [
          { title: "Define Player Model Constructor", content: "Assemble custom coordinates to instantiate standard stats including HP bounds, default golden balances, and multi-unit strings backpacks (Arrays)." },
          { title: "Turn-Based Attack Logic", content: "Develop complex algorithmic methods calculating critical sword strikes, defense parameters, and random mob counters." },
          { title: "Loot Integration & Health Regenerations", content: "Implement logic to pop elements from lists upon potion consumption, and allocate rewards dynamically based on monster definitions." }
        ]
      };
    }
    if (id === "proj-pomodoro") {
      return {
        buildTime: "2.5 Hours",
        category: "Automation & Utilities",
        categoryTag: "Automation",
        technologies: ["time Module", "sys Direct Streams", "ASCII Vector Arithmetic", "Threaded Time Delays"],
        aimOfProject: "Construct a complete, fully ticking desktop Pomodoro concentration clock. You will learn to output continuous countdown visual bars directly over the command-line buffer, establish break states transitions, and document focus timelines via file writing.",
        concepts: ["Asynchronous Buffer Controls", "State Transition Flow", "Terminal Character Overwrites", "System Files Append Writes"],
        steps: [
          { title: "Initialize Synchronous Delays", content: "Import core sys/time objects to control program loops execution pacing without flooding processors." },
          { title: "Coordinate Clock ASCII String Ranges", content: "Establish direct output loops that recalculate progress intervals dynamically and update timer lines without generating trailing breaks." },
          { title: "Session Database Logs Writer", content: "Assemble append stream buffers ('with open()') registering focus completions inside physical workspace text records." }
        ]
      };
    }
    return {
      buildTime: "3.5 Hours",
      category: "Security & Structures",
      categoryTag: "Security",
      technologies: ["cryptography offsets", "File System IO Streams", "Passcode Authentication", "ASCII Maps Translation"],
      aimOfProject: "Examine core mathematical encryption principles by crafting a file secure scrambler engine. You will establish custom shifts calculated based on personalized pass salts sums, rotate cases safely, and lock/unlock local document files.",
      concepts: ["Custom Cryptographic rotators", "Key-Salting Math Calculations", "Character Offset Translations", "Document Crypt Write Pipes"],
      steps: [
        { title: "Establish Key Salt Shift Matrices", content: "Translate input strings characters to associated ASCII values (ord) and process division remainders to map custom character rotations safely." },
        { title: "Rotate Alphabet Alphabetical bounds", content: "Implement complex mathematical modulus offsets (shift % 26) to shift lowercase and uppercase strings without mapping symbols or empty spaces." },
        { title: "Construct Crypt Block Integrations", content: "Build standard system file workflows to write encrypted strings securely, asserting data integrity on decrypt checks." }
      ]
    };
  };

  return (
    <div className="min-h-screen bg-slate-50/20 text-navy font-sans py-4 sm:py-6">
      <AnimatePresence mode="wait">
        {!selectedProjectId ? (
          // ==========================================
          // GALLERY VIEW STATE (MAIN SHOWCASE LEVEL)
          // ==========================================
          <motion.div
            key="gallery"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
            className="max-w-7xl mx-auto px-4 md:px-8 space-y-10 text-left"
          >
            
              {/* SECTION 1 — IMMERSIVE HERO BANNER */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5 }}
                className="bg-gradient-to-br from-[#0F172A] via-[#15203B] to-[#0A0E1A] rounded-[24px] p-6 sm:p-10 text-white relative overflow-hidden shadow-xl border border-slate-800 text-left"
              >
                {/* Geometric pattern backdrops */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] pointer-events-none" />
                <div className="absolute -top-32 -right-32 w-80 h-80 bg-peach/10 rounded-full blur-3xl pointer-events-none animate-pulse [animation-duration:10s]" />
                <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-teal/20 rounded-full blur-3xl pointer-events-none animate-pulse [animation-duration:12s]" />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-peach/10 border border-peach/25 text-peach text-[10px] font-mono font-semibold tracking-wide uppercase">
                      <Sparkles className="w-3 h-3 animate-spin [animation-duration:12s]" />
                      <span>Creative Project Architecture Suite</span>
                    </div>
                    
                    <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight space-y-1">
                      <span>Build Real</span> <span className="text-transparent bg-clip-text bg-gradient-to-r from-peach to-amber-300">Python Projects</span>
                    </h1>
                    
                    <p className="text-slate-300 text-sm max-w-xl font-light leading-relaxed">
                      Learn Python by creating games, automation tools, visual apps, AI experiments, dashboards, and interactive systems. Understand key modules by examining live sandbox visual simulators.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <a 
                        href="#projects-filters-section"
                        className="bg-gradient-to-r from-peach to-[#F8854B] hover:opacity-95 text-white text-[10px] font-bold font-mono uppercase tracking-widest px-5 py-3 rounded-lg shadow-lg shadow-peach/20 hover:-translate-y-0.5 transition duration-300 flex items-center justify-center gap-2"
                      >
                        <span>Explore Projects Grid</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </a>
                      <button 
                        onClick={() => setSelectedProjectId("proj-rpg")}
                        className="bg-slate-800/80 hover:bg-slate-850 text-slate-200 text-[10px] font-bold font-mono border border-slate-700 uppercase tracking-widest px-5 py-3 rounded-lg transition hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Terminal className="w-3.5 h-3.5 text-peach" />
                        <span>Launch RPG Battle Sandbox</span>
                      </button>
                    </div>
                  </div>

                  {/* SaaS style mini visual floaters */}
                  <div className="hidden lg:block relative text-slate-800 ml-auto w-full max-w-sm">
                    <div className="bg-[#090D16]/90 border border-slate-800 p-5 rounded-2xl shadow-xl relative rotate-2 hover:rotate-0 transition-transform duration-500">
                      {/* Retro console title row */}
                      <div className="flex items-center gap-1.5 border-b border-slate-800/80 pb-2 mb-2 text-slate-400 font-mono text-[9px]">
                        <span className="w-2 h-2 bg-rose-500 rounded-full" />
                        <span className="w-2 h-2 bg-amber-500 rounded-full" />
                        <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                        <span className="ml-auto text-slate-600 font-bold">blueprint.py</span>
                      </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center bg-[#13192c] p-2 rounded border border-slate-800/60 font-mono text-[10.5px]">
                        <span className="text-teal font-extrabold">STATUS:</span>
                        <span className="text-emerald-400 font-bold tracking-wider animate-pulse">● PLAYABLE ENGINE ONLINE</span>
                      </div>
                      
                      <pre className="text-[10px] text-emerald-400 font-mono space-y-1 overflow-x-hidden leading-relaxed">
                        <div><span className="text-slate-500">&gt;&gt;&gt;</span> import player_engine</div>
                        <div><span className="text-slate-500">&gt;&gt;&gt;</span> current_mission = &quot;RPG&quot;</div>
                        <div className="text-amber-300">🧬 System State compiled successfully.</div>
                      </pre>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                      <span>Standard Libraries Only</span>
                      <span className="text-peach font-bold font-mono">100% Interactive</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* FILTER & SEARCH BAR */}
            <div id="projects-filters-section">
              <div className="flex flex-col md:flex-row gap-4 pt-1 items-center justify-between">
                <div className="relative w-full md:max-w-md border border-slate-200/80 rounded-2xl bg-white shadow-sm overflow-hidden flex items-center p-1 px-3">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Search project keys (game, security...)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent py-2.5 px-3 text-xs text-navy focus:outline-none placeholder-slate-400 font-sans"
                  />
                </div>

                {/* Quick Difficulty Filter Selection tag */}
                <div className="flex items-center gap-2 bg-white border border-slate-200/80 rounded-2xl p-1.5 px-3 shadow-sm text-sm text-slate-500 w-full md:w-auto">
                    <Filter className="w-4 h-4 text-[#5F8F97]" />
                    <span className="font-semibold text-xs uppercase tracking-wide mr-1 text-slate-500">Level:</span>
                    <div className="flex gap-1">
                      {difficultyOptions.map((diff) => (
                        <button
                          key={diff}
                          onClick={() => setSelectedDifficulty(diff)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            selectedDifficulty === diff 
                              ? "bg-peach text-white shadow-md shadow-peach/20" 
                              : "text-slate-500 hover:bg-slate-100"
                          }`}
                        >
                          {diff}
                        </button>
                      ))}
                    </div>
                </div>
              </div>

              {/* CATEGORIES & MATCH COUNT */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-2 mt-4">
                  <div className="flex gap-1 overflow-x-auto p-1 bg-slate-100 rounded-2xl border border-slate-200/60 shadow-inner">
                      {["All", "AI", "Automation", "Games", "Security", "Dashboards", "Community"].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setActiveCategory(cat)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                            activeCategory === cat 
                              ? "bg-[#0F172A] text-white shadow-md shadow-slate-900/10"
                              : "text-slate-600 hover:bg-slate-200 hover:text-navy"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                <div className="text-slate-400 font-mono text-[11px] font-semibold">
                  Matches: {filteredProjects.length} / {initialProjects.length} projects
                </div>
              </div>
            </div>

            {/* SECTION 2 — PROJECT SHOWCASE GRID */}
            <div id="project-grid-portal" className="space-y-8 pt-2">

              {/* Grid cards listing */}
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div key={`sk-proj-${idx}`} className="bg-white border border-slate-200/80 rounded-2xl p-6 h-[400px] animate-pulse flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center mb-2">
                           <div className="h-4 w-16 bg-slate-200 rounded"></div>
                           <div className="h-5 w-16 bg-slate-200 rounded-full"></div>
                        </div>
                        <div className="h-44 bg-slate-100 rounded-xl mb-4"></div>
                        <div className="h-5 w-3/4 bg-slate-200 rounded"></div>
                        <div className="space-y-2 mt-2">
                          <div className="h-3 w-full bg-slate-100 rounded"></div>
                          <div className="h-3 w-4/5 bg-slate-100 rounded"></div>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                        <div className="h-4 w-24 bg-slate-200 rounded"></div>
                        <div className="flex gap-2">
                           <div className="h-6 w-10 bg-slate-200 rounded-lg"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredProjects.map((proj, idx) => {
                  const loveCount = likesCount[proj.id] || 0;
                  const loved = likedProjects[proj.id];
                  const details = getExtendedMeta(proj.id);

                  const isBookmarked = currentUser?.isLoggedIn && currentUser.bookmarkedIds?.includes(proj.id);

                  return (
                    <div
                      key={`project-${proj.id}-${idx}`}
                      onClick={() => {
                        setSelectedProjectId(proj.id);
                        setActiveTab("aim"); // reset to initial tab
                      }}
                      className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between hover:shadow-2xl hover:translate-y-[-4px] transition-all duration-300 group relative cursor-pointer"
                    >
                      <div>
                        {/* Decorative Replit-style code terminal preview replacing old banner */}
                        <div className="bg-[#0F172A] rounded-xl p-3.5 mb-4 relative overflow-hidden border border-slate-800 shadow-inner h-44">
                          {/* Visual terminal header bar */}
                          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 mb-2 select-none z-10 relative">
                            <div className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 bg-[#FF5F56] rounded-full inline-block" />
                              <span className="w-2.5 h-2.5 bg-[#FFBD2E] rounded-full inline-block" />
                              <span className="w-2.5 h-2.5 bg-[#27C93F] rounded-full inline-block" />
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-slate-500 font-mono text-[9px] uppercase tracking-wide">{details.category.toLowerCase().replace(" ", "_")}</span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCardCopy(proj.id, proj.sourceCode, e);
                                }}
                                className="text-slate-500 hover:text-[#FF9B6A] hover:bg-slate-800/80 p-1 rounded transition cursor-pointer flex items-center justify-center shrink-0"
                                title="Copy full code"
                              >
                                {copiedId === proj.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                          {/* Inner preview container stretching full space available */}
                          <div className="absolute inset-x-0 bottom-0 top-[38px]">
                            <ProjectCardPreview projectId={proj.id} />
                          </div>
                        </div>

                        {/* Badges line info details */}
                        <div className="space-y-2 text-left">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-[9px] font-bold font-mono px-2.5 py-0.5 rounded-full border border-slate-100 ${
                              proj.difficulty === "Beginner" 
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                                : proj.difficulty === "Intermediate" 
                                  ? "bg-blue-50 text-blue-700 border-blue-100" 
                                  : "bg-purple-50 text-purple-700 border-purple-100"
                            }`}>
                              {proj.difficulty}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400 font-mono tracking-wide uppercase">
                              {details.category}
                            </span>
                          </div>

                          <h3 className="font-display font-black text-base text-navy tracking-tight group-hover:text-[#5F8F97] transition-colors leading-tight line-clamp-1">
                            {proj.title}
                          </h3>

                          <p className="text-slate-500 text-xs font-light line-clamp-2 leading-relaxed h-10">
                            {proj.description}
                          </p>
                          
                          {/* Tags */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {proj.tags.map(tag => (
                              <span key={tag} className="text-[9px] font-mono bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-lg text-slate-500 transition">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Card engagement actions & attribution footer */}
                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                        {/* Author Name at bottom left */}
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-slate-50 border border-slate-200 rounded-full flex items-center justify-center font-mono text-[10px] text-slate-500 uppercase font-bold select-none">
                            {proj.author ? proj.author[0] : "P"}
                          </div>
                          <div className="text-left font-sans select-none cursor-pointer transition-all duration-200 hover:-translate-y-0.5">
                            <p className="text-[9px] text-slate-400 font-light leading-none">Creator</p>
                            <p className="text-[10px] font-bold text-slate-600 hover:text-teal transition-colors duration-200">@{proj.author || "system"}</p>
                          </div>
                        </div>

                        {/* Actions package */}
                        <div className="flex items-center gap-1.5">
                          {/* Interactive like button */}
                          <button
                            onClick={(e) => toggleLike(proj.id, e)}
                            className={`flex items-center gap-1 text-[10px] font-mono rounded-lg px-2 py-1 border transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.05] cursor-pointer ${
                              loved 
                                ? "text-red-500 bg-red-50 border-red-100" 
                                : "text-slate-400 bg-slate-50 border-slate-100 hover:bg-slate-100"
                            }`}
                            title={loved ? "Unlike visual layout" : "Like visual design"}
                          >
                            <Heart className={`w-3.5 h-3.5 transition-all duration-200 hover:scale-110 hover:stroke-[2.5] hover:text-black ${loved ? "fill-red-500 text-red-500 animate-pulse" : "text-slate-500"}`} />
                            <span>{loveCount}</span>
                          </button>

                          {/* Save button requiring login */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onBookmark) onBookmark(proj.id);
                            }}
                            className={`p-1.5 rounded-lg border transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.05] cursor-pointer ${
                              isBookmarked 
                                ? "bg-[#5F8F97]/15 text-[#5F8F97] border-[#5F8F97]/30" 
                                : "bg-slate-50 text-slate-400 border-slate-200 hover:text-teal hover:bg-slate-100"
                            }`}
                            title={isBookmarked ? "Remove from collection" : "Save to collection (Login if guest)"}
                          >
                            <Bookmark className={`w-3.5 h-3.5 transition-all duration-200 hover:scale-110 hover:stroke-[2.5] hover:text-black ${isBookmarked ? "fill-current text-teal" : "text-slate-500"}`} />
                          </button>

                          {/* Start Building solid action button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProjectId(proj.id);
                              setActiveTab("aim");
                            }}
                            className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-xl font-sans font-bold text-[10px] sm:text-[11px] flex items-center gap-1 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-lg active:scale-95"
                          >
                            <Play className="w-3 h-3 fill-white text-white" />
                            <span>Start Building</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              )}
            </div>

            {/* Bottom educational promo card */}
            <div className="bg-[#0F172A] text-slate-300 rounded-[32px] px-8 py-7 relative overflow-hidden shadow-xl border border-slate-800">
              <div className="absolute top-0 right-0 w-40 h-40 bg-[#FF9B6A]/10 rounded-full blur-3xl pointer-events-none" />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-3 text-left">
                  <div className="flex items-center gap-2 text-[#FF9B6A] font-bold font-display text-sm uppercase">
                    <Award className="w-5 h-5 text-peach animate-bounce" />
                    <span>Pythonic Implementation System</span>
                  </div>
                  <h3 className="font-display font-black text-xl text-white">
                    Share Your Project Blueprint Journey
                  </h3>
                  <p className="text-slate-400 text-sm font-light leading-relaxed max-w-3xl">
                    Every blueprint uses Python 3 Standard Library constructs. You do not need complex pip install dependencies or system configs to begin running calculations locally today!
                  </p>
                  <div className="flex flex-wrap items-center gap-6 pt-1 text-[11px] text-slate-400 font-medium tracking-[0.01em]">
                    <span className="text-[#F79B68] font-semibold">
                      ✓ <span className="text-slate-400 font-medium">Appears instantly in showcase</span>
                    </span>

                    <span className="text-[#F79B68] font-semibold">
                      ✓ <span className="text-slate-400 font-medium">Runs directly in browser</span>
                    </span>
                  </div>
                </div>
                <div className="lg:col-span-4 flex lg:justify-end justify-center items-center">
                  <span className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#F79B68] hover:bg-[#F58A52] text-white text-sm font-bold rounded-2xl transition-all duration-300 ease-out cursor-pointer shadow-[0_6px_18px_rgba(255,155,106,0.18)] hover:shadow-[0_10px_24px_rgba(255,155,106,0.28)] hover:-translate-y-0.5 hover:scale-[1.03] active:scale-[0.98]">
                    Showcase your Blueprint!
                  </span>
                </div>
              </div>
            </div>

          </motion.div>
        ) : (
          // ==========================================
          // DETAIL WORKSPACE VIEW STATE (IMMERSIVE WORKSPACE)
          // ==========================================
          <motion.div
            key="workspace"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
            className="max-w-7xl mx-auto px-4 md:px-6 space-y-8"
          >
            {/* Immersive Detail workspace head controls panel */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5 text-left">
              <button
                onClick={() => {
                  setSelectedProjectId("");
                  if (onClearDefault) onClearDefault();
                }}
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-navy font-bold transition group cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 transition group-hover:-translate-x-0.5" />
                <span>Return to Project Showcase</span>
              </button>
              
              {(() => {
                const currentIndex = initialProjects.findIndex(p => p.id === selectedProjectId);
                return (
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-start gap-1">
                      <button
                        disabled={currentIndex <= 0}
                        onClick={() => setSelectedProjectId(initialProjects[currentIndex - 1].id)}
                        className="px-4 py-2 rounded-xl text-xs font-bold transition-all bg-white text-black border border-slate-200 hover:bg-black hover:text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-x-1"
                      >
                        Previous Project
                      </button>
                      {currentIndex > 0 && (
                        <span className="text-[10px] text-slate-500 font-mono">
                          {initialProjects[currentIndex - 1].title}
                        </span>
                      )}
                    </div>
                    
                    <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-slate-300 to-transparent mx-2" />

                    <div className="flex flex-col items-end gap-1">
                      <button
                        disabled={currentIndex >= initialProjects.length - 1}
                        onClick={() => setSelectedProjectId(initialProjects[currentIndex + 1].id)}
                        className="px-4 py-2 rounded-xl text-xs font-bold transition-all bg-white text-black border border-slate-200 hover:bg-black hover:text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:translate-x-1"
                      >
                        Next Project
                      </button>
                      {currentIndex < initialProjects.length - 1 && (
                        <span className="text-[10px] text-slate-500 font-mono">
                          {initialProjects[currentIndex + 1].title}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* WORKSPACE HERO HEADER */}
            <div className="bg-gradient-to-br from-[#0c101d] to-[#121829] text-white p-6 sm:p-10 rounded-3xl border border-slate-800 text-left space-y-6 relative overflow-hidden">
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] pointer-events-none" />
              <div className="absolute -top-24 -right-24 w-80 h-80 bg-peach/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                <div className="space-y-3 max-w-3xl">
                  {/* Category badging */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] bg-peach/15 text-peach px-2.5 py-1 rounded-full border border-peach/20 uppercase tracking-widest font-mono font-bold">
                      {getExtendedMeta(selectedProjObj.id).category}
                    </span>
                    <span className="text-slate-500 text-xs font-mono">•</span>
                    <span className="text-slate-400 font-mono text-xs flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> {getExtendedMeta(selectedProjObj.id).buildTime} Build
                    </span>
                    <span className="text-slate-500 text-xs font-mono">•</span>
                    <span className={`text-[10px] font-mono font-extrabold px-2 py-0.5 rounded border border-transparent ${
                      selectedProjObj.difficulty === "Beginner" 
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                        : selectedProjObj.difficulty === "Intermediate" 
                          ? "bg-blue-500/10 text-blue-400 border-blue-500/20" 
                          : "bg-purple-500/10 text-purple-400 border-purple-500/20"
                    }`}>
                      {selectedProjObj.difficulty}
                    </span>
                    <span className="text-slate-500 text-xs font-mono">•</span>
                    <span className="text-slate-300 font-mono text-xs flex items-center gap-1.5 bg-slate-800/60 px-2.5 py-1 rounded border border-slate-800/80">
                      <User className="w-3.5 h-3.5 text-peach/90" />
                      <span>Author: @{selectedProjObj.author || "system"}</span>
                    </span>
                  </div>

                  <h1 className="font-display font-black text-2xl sm:text-3xl lg:text-4.5xl text-white tracking-tight leading-none pt-1">
                    {selectedProjObj.title}
                  </h1>

                  <p 
                    className="text-slate-300 text-xs sm:text-sm font-light leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(selectedProjObj.description) }}
                  />
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => toggleLike(selectedProjObj.id)}
                    className={`px-5 py-3 rounded-2xl flex items-center gap-2 text-xs font-bold border cursor-pointer transition active:scale-95 ${
                      likedProjects[selectedProjObj.id]
                        ? "bg-rose-600 text-white border-transparent"
                        : "bg-slate-800 text-slate-300 border-slate-700 hover:text-white"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${likedProjects[selectedProjObj.id] ? "fill-white" : ""}`} />
                    <span>{likedProjects[selectedProjObj.id] ? "Liked Blueprint!" : "Like Blueprint"}</span>
                  </button>

                  <div className="bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-2xl font-mono text-xs text-right">
                    <span className="text-slate-500 text-[9px] uppercase tracking-wider block">Global Stats</span>
                    <span className="text-white font-bold">{likesCount[selectedProjObj.id] || 0} user stars</span>
                  </div>
                </div>
              </div>
            </div>

            {/* DETAILED 6-TAB PORTAL LAYOUT */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
              
              {/* Left Column: Vertical Sidebar tab selectors */}
              <div className="lg:col-span-3 space-y-2 bg-white p-4 border border-slate-200/80 rounded-3xl shadow-sm text-left">
                <span className="text-slate-400 font-mono text-[9px] uppercase font-bold tracking-widest block mb-2 px-1 select-none">Project Explorer</span>
                
                <div className="flex flex-row overflow-x-auto lg:flex-col lg:overflow-visible gap-1.5 pb-2.5 lg:pb-0 scrollbar-none">
                  {[
                    { id: "aim", name: "Workbook Core Aim", icon: Target },
                    { id: "assets", name: "Required Assets/Components", icon: Package },
                    { id: "walkthrough", name: "Project Walkthrough", icon: Layers },
                    { id: "documents", name: "Attached Documents", icon: FileText },
                    { id: "code", name: "Source Code", icon: Code2 },
                    { id: "preview", name: "Live Demo & Preview", icon: Video },
                    { id: "discussion", name: "Discussion Board", icon: MessageSquare }
                  ].map((tabConfig) => {
                    const TabIcon = tabConfig.icon;
                    const isActive = activeTab === tabConfig.id;
                    return (
                      <button
                        key={tabConfig.id}
                        onClick={() => setActiveTab(tabConfig.id as any)}
                        className={`px-3.5 py-3 w-full rounded-2xl text-xs font-bold transition-all shrink-0 whitespace-nowrap text-left flex items-center gap-2.5 select-none cursor-pointer ${
                          isActive 
                            ? "bg-slate-900 text-white shadow-md shadow-slate-900/10 scale-[1.01]" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-navy"
                        }`}
                      >
                        <TabIcon className={`w-4.5 h-4.5 ${isActive ? "text-peach" : "text-slate-400"}`} />
                        <span>{tabConfig.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Dynamic Content Panel area */}
              <div className="lg:col-span-9">
                <AnimatePresence mode="wait">
                  
                  {activeTab === "aim" && (
                    <motion.div
                      key="aim-panel"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 shadow-sm text-left"
                    >
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="w-10 h-10 rounded-2xl bg-peach/10 flex items-center justify-center text-peach">
                          <Target className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="font-display font-black text-xl text-navy">Workbook Core Aim</h2>
                          <p className="text-xs text-slate-400">Primary architectural objective and pedagogical context</p>
                        </div>
                      </div>

                      <div className="border-l-4 border-peach pl-5 py-2">
                        <p 
                          className="text-slate-700 text-sm md:text-base font-light leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: sanitizeHtml(getExtendedMeta(selectedProjObj.id).aimOfProject) }}
                        />
                      </div>

                      <div className="space-y-4 pt-4">
                        <h3 className="font-sans font-bold text-xs uppercase tracking-widest text-[#5F8F97]">
                          Expected Conceptual Takeaways
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {getExtendedMeta(selectedProjObj.id).concepts.map((concept, idx) => (
                            <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-150 flex items-start gap-3">
                              <span className="w-6 h-6 rounded-full bg-peach/10 text-peach flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 border border-peach/15">
                                {idx + 1}
                              </span>
                              <div>
                                <h4 className="font-display font-bold text-sm text-navy">{concept}</h4>
                                <p className="text-xs text-slate-500 font-light mt-1">Explore modular variables interaction and error recovery procedures natively inside code.</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-4 bg-amber-50/50 border border-amber-200/65 rounded-2xl flex gap-3 text-xs text-slate-600 leading-relaxed mt-4">
                        <HelpCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-slate-900 block mb-0.5">Instructional Context</span>
                          All components of this project utilize Python 3 core builtins exclusively, ensuring complete reliability without external binary dependency layers!
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "assets" && (
                    <motion.div
                      key="assets-panel"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 shadow-sm text-left"
                    >
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="w-10 h-10 rounded-2xl bg-teal/10 flex items-center justify-center text-[#5F8F97]">
                          <Package className="w-5 h-5 animate-pulse" />
                        </div>
                        <div>
                          <h2 className="font-display font-black text-xl text-navy">Required Assets/Components</h2>
                          <p className="text-xs text-slate-400">Dependencies, resource schemas, and static data assets needed</p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 leading-relaxed max-w-2xl font-light">
                        Guaranteed structural assets and logical components required for successful deployment in the workspace:
                      </p>

                      <div className="space-y-2 pt-1">
                        {getRequiredAssets(selectedProjObj.id).map((asset, index) => (
                          <div key={index} className="p-3 rounded-xl bg-slate-50/50 border border-slate-200 flex items-center gap-3">
                            <div className="w-6 h-6 rounded-lg bg-teal/10 text-[#5F8F97] flex items-center justify-center shrink-0 border border-teal/20">
                              <Package className="w-3.5 h-3.5" />
                            </div>
                            <code className="text-[11px] text-slate-700 font-mono font-bold truncate flex-grow">
                              {asset.path}
                            </code>
                          </div>
                        ))}
                      </div>

                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-left">
                          <span className="font-bold text-xs text-navy block">Ready for local workspace deployment</span>
                          <p className="text-[11px] text-slate-400 font-light">Verify code environment layout paths to map files automatically on start.</p>
                        </div>
                        <button 
                          onClick={() => {
                            showCopiedToast("Asset directory mapping verified successfully!");
                          }}
                          className="bg-[#5F8F97] hover:bg-[#507d84] text-white text-[10px] font-bold font-mono tracking-widest uppercase px-5 py-3 rounded-xl transition duration-300 cursor-pointer text-center"
                        >
                          Auto-Map Assets Paths
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "walkthrough" && (
                    <motion.div
                      key="walkthrough-panel"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 shadow-sm text-left"
                    >
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4 justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                            <Layers className="w-5 h-5" />
                          </div>
                          <div>
                            <h2 className="font-display font-black text-xl text-navy">Project Walkthrough</h2>
                            <p className="text-xs text-slate-400">Guided chronological walkthrough for assembling code structures</p>
                          </div>
                        </div>

                        <div className="bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 font-mono text-[10px] text-slate-600 shrink-0">
                          <span className="font-bold text-navy">
                            {Object.values(completedSteps).filter(Boolean).length} / {getExtendedMeta(selectedProjObj.id).steps.length}
                          </span> Progressed
                        </div>
                      </div>

                      <div className="space-y-4 pt-1">
                        {getExtendedMeta(selectedProjObj.id).steps.map((step, idx) => {
                          const stepKey = `${selectedProjObj.id}-step-${idx}`;
                          const done = !!completedSteps[stepKey];
                          return (
                            <div 
                              key={idx} 
                              onClick={() => {
                                setCompletedSteps(prev => ({ ...prev, [stepKey]: !done }));
                              }}
                              className={`p-5 rounded-2xl border transition duration-300 flex gap-4 text-left items-start cursor-pointer hover:shadow-md ${
                                done 
                                  ? "bg-emerald-50/40 border-emerald-200" 
                                  : "bg-slate-50/40 border-slate-200 hover:border-slate-350"
                              }`}
                            >
                              <button
                                className={`w-5 h-5 rounded-md text-xs font-bold border shrink-0 flex items-center justify-center transition-all duration-300 ${
                                  done 
                                    ? "bg-emerald-500 text-white border-transparent" 
                                    : "bg-white border-slate-300 text-transparent"
                                }`}
                              >
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </button>
                              
                              <div className="space-y-1">
                                <h4 className={`font-display font-bold text-sm leading-tight transition ${done ? "text-emerald-800 line-through" : "text-navy"}`}>
                                  Phase 0{idx + 1}: {step.title}
                                </h4>
                                <p className={`text-xs font-light leading-relaxed transition ${done ? "text-slate-500" : "text-slate-600"}`}>
                                  {step.content}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Manifest scheme helper */}
                      <div className="bg-[#0c101d] p-5 rounded-2xl text-left space-y-3.5 border border-slate-800 shadow-inner">
                        <span className="font-mono text-[10px] text-peach font-bold block flex items-center gap-1.5 uppercase">
                          <Terminal className="w-3.5 h-3.5" /> blueprints_manifest.txt
                        </span>
                        <div className="font-mono text-[11px] text-slate-300 space-y-1.5 pl-1.5 border-l border-slate-850">
                          <p>├── main.py <span className="text-slate-500"># Primary loop orchestration, prompts, console print statements</span></p>
                          <p>├── helper_funcs.py <span className="text-emerald-400 font-semibold"># Secondary helpers representing computations</span></p>
                          <p>└── vault_store.txt <span className="text-slate-500"># Local plaintext storage database format</span></p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "documents" && (
                    <motion.div
                      key="documents-panel"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 shadow-sm text-left"
                    >
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="w-10 h-10 rounded-2xl bg-[#5F8F97]/10 flex items-center justify-center text-[#5F8F97]">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="font-display font-black text-xl text-navy">Attached Documents</h2>
                          <p className="text-xs text-slate-400">Offline handbooks, cheat-codes worksheets, and full blueprints packages</p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 leading-relaxed max-w-2xl font-light">
                        Download certified PDF documentation booklets or comprehensive companion bundles to continue studying Python algorithmic models offline on your machine:
                      </p>

                      <div className="space-y-4 pt-1">
                        {getAttachedDocuments(selectedProjObj.id).map((doc) => {
                          const isUserDownloading = downloadingFileId === doc.id;
                          return (
                            <div key={doc.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="flex items-start gap-4">
                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                                  doc.type === "PDF" ? "bg-rose-50 text-rose-600 border border-rose-100" : "bg-blue-50 text-blue-600 border border-blue-100"
                                }`}>
                                  <span className="font-mono text-xs font-black">{doc.type}</span>
                                </div>
                                
                                <div className="space-y-1">
                                  <h4 className="font-sans font-bold text-sm text-navy leading-tight">
                                    {doc.title}
                                  </h4>
                                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-400">
                                    <span>Path: {doc.filename}</span>
                                    <span>•</span>
                                    <span>Size: {doc.size}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="shrink-0 sm:text-right">
                                {isUserDownloading ? (
                                  <div className="w-40 space-y-1">
                                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                                      <span>Downloading... </span>
                                      <span className="font-bold text-peach">{downloadProgress}%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                      <div className="bg-peach h-full rounded-full transition-all duration-100" style={{ width: `${downloadProgress}%` }} />
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => handleDocumentDownload(doc.id, doc.filename)}
                                    className="bg-navy hover:bg-[#5F8F97] hover:shadow-lg hover:shadow-[#5F8F97]/15 text-white font-mono text-[10px] font-bold tracking-wider uppercase px-4 py-2.5 rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-2 max-w-xs"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>Download File</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="p-4 bg-slate-50/60 border border-slate-200 rounded-2xl flex gap-3 text-[11px] text-slate-500 font-light leading-relaxed">
                        <Award className="w-4 h-4 text-peach shrink-0 mt-0.5" />
                        <span>These companion booklets provide flowcharts, visual execution timelines, variables dependency charts, and step explanations of intermediate concepts.</span>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "code" && (
                    <motion.div
                      key="code-panel"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="bg-[#0b0e17] border border-slate-800 rounded-3xl p-5 md:p-6 space-y-4 shadow-xl text-left text-slate-200 font-mono"
                    >
                      {/* IDE-style Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
                        <div className="flex items-center gap-2 select-none font-sans">
                          <div className="w-3.5 h-3.5 bg-[#FF5F56] rounded-full" />
                          <div className="w-3.5 h-3.5 bg-[#FFBD2E] rounded-full" />
                          <div className="w-3.5 h-3.5 bg-[#27C93F] rounded-full" />
                          <span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest ml-1">Python Coder Workbook</span>
                        </div>

                        <div className="flex items-center gap-2 font-sans">
                          <button
                            onClick={copySourceCodeToClipboard}
                            className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold transition flex items-center gap-1.5 cursor-pointer ${
                              copyCodeSuccess 
                                ? "bg-emerald-600 text-white border-transparent shadow shadow-emerald-500/20" 
                                : "bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-300"
                            }`}
                          >
                            {copyCodeSuccess || copiedId === selectedProjObj.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copyCodeSuccess || copiedId === selectedProjObj.id ? "Code Copied!" : "Copy Code"}</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch min-h-[350px]">
                        {/* File sidebar trees */}
                        <div className="md:col-span-3 bg-[#070911] border border-slate-850 rounded-2xl p-3.5 space-y-3 font-sans">
                          <span className="text-slate-500 text-[9px] uppercase tracking-wider font-mono font-bold block mb-1">Workspace Tree</span>
                          <div className="space-y-1">
                            {["main.py", "helper_funcs.py", "README.md"].map((fileName) => (
                              <button
                                key={fileName}
                                onClick={() => setActiveCodeFile(fileName)}
                                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                                  activeCodeFile === fileName 
                                    ? "bg-slate-800 text-white border border-slate-750" 
                                    : "text-slate-400 hover:text-slate-200"
                                }`}
                              >
                                <FileCode className={`w-3.5 h-3.5 ${activeCodeFile === fileName ? "text-peach" : "text-slate-500"}`} />
                                <span>{fileName}</span>
                              </button>
                            ))}
                          </div>

                          <div className="pt-4 border-t border-slate-900 text-[10px] text-slate-500 font-light font-mono space-y-1 text-left select-none">
                            <p>Env: Python 3.11.x</p>
                            <p>Encoding: UTF-8</p>
                            <p>Standard: PEP 8</p>
                          </div>
                        </div>

                        {/* Code editor viewport */}
                        <div className="md:col-span-9 bg-[#070911]/60 border border-slate-850 rounded-2xl p-5 relative overflow-auto max-h-[440px] text-left">
                          <pre className="font-mono text-[10.5px] sm:text-[11.5px] text-slate-100 leading-relaxed whitespace-pre font-medium scale-in-animation">
                            <code>
                              {activeCodeFile === "main.py" 
                                ? selectedProjObj.sourceCode 
                                : activeCodeFile === "helper_funcs.py" 
                                  ? `def run_validation_matrices(input_bytes):\n    # Helper routine asserting modulus constraints\n    shift_factors = [12, 5, 23, 1]\n    result_checksum = sum([ord(char) * shift_factors[idx % 4] for idx, char in enumerate(input_bytes)])\n    print(f"🧬 [DIAGNOSTIC CHECK]: Matrix validated checksum established: {result_checksum}")\n    return result_checksum % 26`
                                  : `# ${selectedProjObj.title} - Educational Blueprint\n\n## Getting Started\nThis single-file blueprint executes entirely inside Python 3 Standard environment. You do not need secondary pip libraries to launch the program.\n\n### Running locally:\n\`\`\`bash\npython3 main.py\n\`\`\`\n\n### Core features implemented:\n- 100% pure standard loops\n- Clean local memory dictionary variables\n- Text file streams persistent writing checks`
                              }
                            </code>
                          </pre>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "preview" && (
                    <motion.div
                      key="preview-panel"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-8"
                    >
                      {/* Interactive Sandbox console */}
                      {selectedProjObj.sandboxEnabled !== false ? (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 justify-between">
                            <h3 className="font-display font-black text-sm text-[#5F8F97] uppercase tracking-wider text-left">
                              Interactive Usable Sandbox
                            </h3>
                            <span className="text-[10px] text-slate-400 font-mono">Simulated execution compiler outputs</span>
                          </div>
                          
                          <ActiveProjectSandbox 
                            projectId={selectedProjObj.id} 
                            onLogUpdate={(msg) => {
                              setConsoleStepLogs(prev => [`[USER-ACTION]: ${msg}`, ...prev.slice(0, 5)]);
                            }}
                          />
                        </div>
                      ) : (
                        <div className="p-5 bg-slate-50 border border-slate-200 rounded-3xl text-left flex items-start gap-4">
                          <div className="w-9 h-9 bg-slate-200/60 rounded-2xl flex items-center justify-center shrink-0 text-slate-400">
                            <Lock className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-bold text-xs text-navy block">Interactive sandbox testing terminal disabled</span>
                            <p className="text-[11px] text-slate-400 leading-relaxed font-light mt-0.5">The student workspace execution console preview is currently off for this architecture. Use offline downloadable resources instead.</p>
                          </div>
                        </div>
                      )}

                      {/* Display multiple mock screen proof uploads nicely */}
                      {selectedProjObj.proofMediaList && selectedProjObj.proofMediaList.length > 0 && (
                        <div className="space-y-3 pt-1 text-left">
                          <h3 className="font-display font-black text-sm text-[#5F8F97] uppercase tracking-wider">
                            Mock Output Screen Proofs Gallery ({selectedProjObj.proofMediaList.length})
                          </h3>
                          <p className="text-xs text-slate-400 leading-relaxed font-light">Verified captures demonstrating structural compilation logs and terminal results.</p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-1">
                            {selectedProjObj.proofMediaList.map((m) => (
                              <div key={m.id} className="p-2 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5 flex flex-col justify-between">
                                <span className="font-mono text-[8px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded font-bold uppercase self-start">{m.type}</span>
                                <span className="font-semibold text-[10.5px] text-navy font-mono truncate block px-0.5" title={m.name}>{m.name}</span>
                                {m.type.includes("image") ? (
                                  <img referrerPolicy="no-referrer" src={m.url} alt={m.name} className="w-full h-24 object-cover rounded-lg border border-slate-100" />
                                ) : (
                                  <div className="w-full h-24 bg-slate-900 rounded-lg flex flex-col items-center justify-center text-slate-400 text-[9.5px] font-mono p-1 text-center leading-tight">
                                    <span>🎥 Video Clip</span>
                                    <span className="text-[8px] text-slate-500 font-normal truncate max-w-full mt-1">Verified proof</span>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Video Demonstration & Execution Tracer Timeline */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                        
                        {/* Video demonstration clip block */}
                        <div className="md:col-span-6 bg-[#0B0E17] border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl text-left font-sans">
                          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                            <div className="flex items-center gap-2">
                              <Video className="w-4 h-4 text-peach animate-pulse" />
                              <span className="font-mono text-xs font-bold text-slate-300">Demo Execution Video</span>
                            </div>
                            
                            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-mono font-bold uppercase">
                              1080P CLI RECORDING
                            </span>
                          </div>

                          {/* Video player skin framework */}
                          <div className="bg-[#05070c] rounded-2xl p-4 aspect-video flex flex-col justify-between overflow-hidden relative group border border-slate-900 select-none">
                            {/* CRT line overlay */}
                            <div className="absolute inset-0 bg-transparent bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,6px_100%] pointer-events-none z-10" />
                            
                            {isVideoPlaying ? (
                              <div className="space-y-1.5 font-mono text-[9px] text-[#27C93F] select-text leading-tight max-h-[110px] overflow-hidden pt-1">
                                <p className="text-slate-500 font-light">// Playback compilation frame looping execution //</p>
                                <p>&gt; python3 main.py (Live Stream Demo...)</p>
                                <p>🧬 Instantiating sandbox models pipeline variables...</p>
                                <p>⚔️ Battle state initialized: HP=100. Opponent HP=80</p>
                                <p>⏱️ Focus ticking period 25:00 started...</p>
                                <p>🔐 Key salts calculated: key offset modulo MOD-26 is active.</p>
                                <p className="text-[#FF9B6A] font-bold">&gt;&gt; User triggers attack loops. Modifier rolls critical hit +25!</p>
                                <p>&gt;&gt; Logger append writes complete inside database text files.</p>
                                <div className="w-1.5 h-3.5 bg-emerald-400 inline-block align-middle animate-ping" />
                              </div>
                            ) : (
                              <div className="flex-1 flex flex-col items-center justify-center text-slate-500 font-mono text-xs gap-2 py-8">
                                <Play className="w-9 h-9 text-slate-600 fill-current" />
                                <span>Stream Paused - Press Play to resume demo loop</span>
                              </div>
                            )}

                            {/* Player progress slider bar and timestamps controllers */}
                            <div className="space-y-2 relative z-20">
                              <div 
                                className="w-full h-1 bg-slate-800 rounded-full cursor-pointer relative"
                                onClick={(e) => {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  const clickX = e.clientX - rect.left;
                                  setVideoProgress(Math.round((clickX / rect.width) * 100));
                                }}
                              >
                                <div className="bg-peach h-full rounded-full transition-all duration-100" style={{ width: `${videoProgress}%` }} />
                                <div className="w-2 rounded-full h-2 bg-white absolute -top-0.5" style={{ left: `calc(${videoProgress}% - 4px)` }} />
                              </div>

                              <div className="flex items-center justify-between text-[11px] text-slate-400">
                                <div className="flex items-center gap-3">
                                  <button 
                                    onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                                    className="text-white hover:text-peach font-bold transition duration-150 cursor-pointer text-[10px]"
                                  >
                                    {isVideoPlaying ? "PAUSE" : "PLAY"}
                                  </button>
                                  <span className="font-mono text-slate-500 text-[10px]">
                                    {videoProgress < 20 ? "00:08" : videoProgress < 50 ? "00:26" : videoProgress < 85 ? "00:54" : "01:12"} / 01:15
                                  </span>
                                </div>

                                <div className="flex items-center gap-3 font-mono text-[9px]">
                                  <button 
                                    onClick={() => setIsSoundMuted(!isSoundMuted)}
                                    className="hover:text-white transition cursor-pointer font-bold"
                                  >
                                    {isSoundMuted ? "🔇 MUTED" : "🔊 AUDIO ON"}
                                  </button>
                                  <span>1080p @ 60FPS</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Program walkthrough chronological list sequential tracer */}
                        <div className="md:col-span-6 bg-white border border-slate-200 rounded-3xl p-5 space-y-4 shadow-sm text-left">
                          <div className="space-y-1">
                            <span className="text-peach font-bold font-mono text-[10px] uppercase block tracking-wider">Sequential Tracer Compiler</span>
                            <h4 className="font-display font-black text-base text-navy">
                              Trace Process Pipeline
                            </h4>
                            <p className="text-slate-500 text-xs font-light">
                              Observe raw compiler memory changes as threads evaluate local calculations variables values.
                            </p>
                          </div>

                          <div className="bg-slate-950 border border-slate-900 rounded-2xl p-4 min-h-[178px] font-mono text-[11px] text-slate-300 space-y-1.5 select-text shadow-inner">
                            <div className="text-slate-500 text-[10px]">// Pipeline Simulator Session Initiated //</div>
                            
                            {selectedProjObj.interactivePreviewLog.slice(0, traceStepIdx).map((log, index) => {
                              let colorClass = "text-slate-200";
                              if (log.startsWith("🧙") || log.startsWith("⏱️") || log.startsWith("🔒")) {
                                colorClass = "text-[#FF9B6A] font-medium";
                              } else if (log.startsWith("✨") || log.startsWith("🏆") || log.startsWith("🔓")) {
                                colorClass = "text-emerald-400 font-semibold";
                              } else if (log.startsWith("⚔️") || log.startsWith("🛡️") || log.startsWith("💥")) {
                                colorClass = "text-amber-400";
                              }
                              return (
                                <p key={index} className={colorClass}>
                                  {log}
                                </p>
                              );
                            })}

                            {traceStepIdx < selectedProjObj.interactivePreviewLog.length ? (
                              <div className="h-4 w-1.5 bg-peach/40 animate-pulse inline-block align-middle" />
                            ) : (
                              <p className="text-emerald-400 font-bold text-xs pt-1">
                                🏆 Trace execution finalized safely.
                              </p>
                            )}
                          </div>

                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={handleResetTraceSteps}
                              className="text-[10px] font-mono font-bold text-[#0F172A] hover:bg-slate-50 transition border border-slate-200 px-3 py-2 rounded-xl cursor-pointer uppercase tracking-wider"
                            >
                              <RefreshCcw className="w-3.5 h-3.5 inline-block mr-1" /> Reset Tracer
                            </button>
                            <button
                              onClick={handleNextTraceStep}
                              disabled={traceStepIdx >= selectedProjObj.interactivePreviewLog.length}
                              className="sketch-button-teal text-[10px] font-mono font-bold py-2 px-3 rounded-xl disabled:opacity-45 disabled:pointer-events-none cursor-pointer flex items-center gap-1.5 uppercase tracking-wider"
                            >
                              <span>Compute Step</span>
                              <ChevronRight className="w-4 h-4 cursor-pointer" />
                            </button>
                          </div>
                        </div>

                      </div>
                    </motion.div>
                  )}

                  {activeTab === "discussion" && (
                    <motion.div
                      key="discussion-panel"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm text-left"
                    >
                      <ReviewCommentsSection 
                        itemId={selectedProjObj.id}
                        itemType="project"
                        currentUser={currentUser}
                        setActivePage={setActivePage}
                      />
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Toast Confirmation */}
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4.5 py-3 bg-[#0F172A] border border-slate-800 text-white rounded-2xl shadow-2xl shadow-slate-950/40"
          >
            <div className="w-5 h-5 bg-[#5F8F97]/20 text-[#5F8F97] rounded-full flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 text-[#5F8F97]" />
            </div>
            <div>
              <h5 className="text-[10px] font-bold text-[#FF9B6A] uppercase tracking-wider leading-none">Notification</h5>
              <p className="text-xs font-semibold font-sans mt-0.5">{toast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
