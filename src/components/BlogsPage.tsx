import React, { useState, useEffect, useRef, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, Calendar, User, Clock, ArrowLeft, Send, MessageSquare, Heart, 
  Tag, Search, Sparkles, Bookmark, Share2, Terminal, Code, Play, 
  Plus, Compass, ArrowRight, Share, Check, Flame, ChevronRight, ShieldCheck, HelpCircle, Eye, RefreshCw, Filter, Copy, Award,
  Paperclip, Download
} from "lucide-react";
import { BlogArticle, UserSession } from "../types";
import { useAuth } from "./AuthContext";
import ReviewCommentsSection from "./ReviewCommentsSection";
import { renderTiptapContent } from "./TipTapBlogEditor";
import { sanitizeHtml } from "../utils/sanitize";

interface BlogsPageProps {
  initialArticles: BlogArticle[];
  currentUser: UserSession;
  setActivePage?: (page: string) => void;
  defaultArticleId?: string;
  onClearDefault?: () => void;
  isLoading?: boolean;
}

// =========================================================
// REAL VISUAL PREVIEW COMPONENTS FOR BLOG GRID CARDS
// =========================================================

// Visual 1: Beautiful drawing Neon Turtle Spiral (Generative Art)
function ActiveTurtlePreview() {
  const [rotation, setRotation] = useState(0);
  useEffect(() => {
    let animId = requestAnimationFrame(function animate() {
      setRotation(prev => (prev + 0.5) % 360);
      animId = requestAnimationFrame(animate);
    });
    return () => cancelAnimationFrame(animId);
  }, []);

  // Compute a list of concentric rotating squares/octagons
  const shapes = [];
  for (let i = 0; i < 18; i++) {
    const size = 12 + i * 5.5;
    shapes.push(size);
  }

  return (
    <div className="w-full h-full bg-[#0a0e1a] flex items-center justify-center overflow-hidden relative">
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] bg-[size:1rem_1rem] opacity-35" />
      <div className="text-[10px] text-peach font-mono absolute top-3 left-4 uppercase tracking-widest opacity-80 flex items-center gap-1.5 z-10">
        <Sparkles className="w-3 h-3 text-peach animate-pulse" />
        <span>Generative Canvas</span>
      </div>
      <div 
        className="relative flex items-center justify-center transition-transform duration-300"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        {shapes.map((size, index) => {
          const rotationAngle = index * 8;
          return (
            <div
              key={index}
              className="absolute border border-dashed rounded-md transition-all opacity-40 hover:opacity-85"
              style={{
                width: `${size}px`,
                height: `${size}px`,
                transform: `rotate(${rotationAngle}deg)`,
                borderColor: index % 3 === 0 ? "#FF9B6A" : index % 3 === 1 ? "#5F8F97" : "#3b82f6",
                boxShadow: index % 6 === 0 ? "0 0 10px rgba(255, 155, 106, 0.15)" : "none"
              }}
            />
          );
        })}
      </div>
      <div className="absolute bottom-3 right-4 font-mono text-[9px] text-[#5F8F97] bg-[#5F8F97]/10 px-1.5 py-0.5 rounded border border-[#5F8F97]/20 select-none">
        turtle.py
      </div>
    </div>
  );
}

// Visual 2: Python List Comprehension Interactive Visualization
function InlineComprehensionPreview() {
  const [step, setStep] = useState(0);
  const sourceList = [1, 2, 3, 4, 5, 6];
  const targetExpression = "[x ** 2 for x in numbers if x % 2 == 0]";

  useEffect(() => {
    const timer = setInterval(() => {
      setStep(prev => (prev + 1) % 4);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full h-full bg-[#0d1326] p-4 flex flex-col justify-between font-mono text-[11px] text-slate-300 relative select-none">
      <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-1.5">
        <span className="text-[#5F8F97] font-semibold text-[10px] tracking-wider uppercase">List Comprehension IDE</span>
        <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
      </div>

      <div className="bg-[#080b14] p-2 rounded border border-slate-850 overflow-x-hidden space-y-1.5 text-left text-[10px]">
        <div className="text-slate-500"># Input data vector</div>
        <div>
          <span className="text-peach font-bold">numbers</span> = [
          {sourceList.map((num, i) => (
            <span 
              key={i} 
              className={`mx-0.5 transition-all duration-300 rounded px-1 py-0.2 font-bold ${
                step === 1 && num % 2 === 0 ? "bg-[#5F8F97]/30 text-[#8ec8d1]" : 
                step === 2 && num % 2 === 0 ? "bg-peach/30 text-peach" : "text-slate-300"
              }`}
            >
              {num}
              {i < sourceList.length - 1 ? "," : ""}
            </span>
          ))}
          ]
        </div>
        <div className="mt-2 text-indigo-400 font-bold overflow-hidden text-ellipsis whitespace-nowrap">
          {targetExpression}
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 justify-start h-5 transition-all duration-300">
        {step === 0 && <span className="text-slate-400">🤖 Scanning input elements...</span>}
        {step === 1 && <span className="text-[#8ec8d1]">🔍 Filtering multiples of 2... [2, 4, 6]</span>}
        {step === 2 && <span className="text-peach">⚡ Squaring filtered cells... [4, 16, 36]</span>}
        {step === 3 && <span className="text-emerald-400 font-bold">✓ Compiled array successfully!</span>}
      </div>

      <div className="flex items-center gap-2 mt-1">
        <div className="text-[9px] uppercase tracking-wider text-slate-500">Output:</div>
        <div className="bg-slate-950 px-2 py-0.5 rounded font-bold text-xs text-emerald-400 border border-emerald-500/10 h-6 flex items-center">
          {step >= 2 ? "[4, 16, 36]" : "[]"}
        </div>
      </div>
    </div>
  );
}

// Visual 3: Text RPG Game Action Loop
function RetroRPGPreview() {
  const [tick, setTick] = useState(0);
  const events = [
    { text: "⚡ Guido encountered Red Slime!", col: "text-[#5F8F97]" },
    { text: "⚔️ Guido slashes slime! -18 HP", col: "text-white" },
    { text: "👾 Slime spews toxic slime! -6 HP", col: "text-rose-400" },
    { text: "🧪 Guido chugs potion! +25 HP", col: "text-emerald-400" },
    { text: "🏆 Victory! Slime dropped 18 gold!", col: "text-amber-300 font-semibold" }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setTick(prev => (prev + 1) % events.length);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full h-full bg-[#080c14] p-4 flex flex-col justify-between font-mono text-[10px] relative">
      <div className="flex items-center justify-between border-b border-white/5 pb-2">
        <div className="flex items-center gap-1">
          <Terminal className="w-3 h-3 text-[#FF9B6A]" />
          <span className="text-slate-400 uppercase tracking-wider text-[10px]">rpg_terminal.py</span>
        </div>
        <span className="text-amber-500 text-[9px] border border-amber-500/20 px-1 py-0.2 rounded bg-amber-500/5">PLAYABLE</span>
      </div>

      {/* Retro console stack */}
      <div className="bg-black/40 rounded p-2.5 h-20 overflow-hidden flex flex-col justify-center space-y-1 my-1.5 text-left border border-white/5">
        <div className="text-slate-600 text-[8px] uppercase font-bold select-none mb-1">Interactive Log Stream</div>
        <div className={`transition-all duration-300 transform translate-y-0 text-xs truncate ${events[tick].col}`}>
          {events[tick].text}
        </div>
      </div>

      <div className="flex items-center justify-between text-slate-500 text-[9px] pt-1 border-t border-white/5">
        <span>Guido: HP 94/100</span>
        <span className="text-amber-300">💰 148 Gold</span>
      </div>
    </div>
  );
}

// Component to dynamically mount correct preview on article card
export function DynamicArticlePreview({ 
  articleId, 
  category, 
  customCoverImage 
}: { 
  articleId: string; 
  category: string; 
  customCoverImage?: string;
}) {
  if (customCoverImage) {
    return (
      <div className="w-full h-full relative overflow-hidden bg-slate-900 flex items-center justify-center">
        <img 
          src={customCoverImage} 
          alt="Article cover preview" 
          className="w-full h-full object-cover" 
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-3 left-3 bg-slate-950/70 backdrop-blur-xs px-2.5 py-0.5 rounded-md text-[9px] text-[#FF9B6A] font-mono tracking-wider font-bold">
          #{category}
        </div>
      </div>
    );
  }

  if (articleId === "blog-1") return <ActiveTurtlePreview />;
  if (articleId === "blog-2") return <InlineComprehensionPreview />;
  if (articleId === "blog-3") return <RetroRPGPreview />;

  // Dynamic visual layout for community articles
  return (
    <div className="w-full h-full bg-gradient-to-tr from-[#121829] to-[#0A0E1A] p-5 flex flex-col justify-between text-left font-mono relative">
      <div className="absolute top-2 right-2 opacity-5">
        <Sparkles className="w-32 h-32 text-white" />
      </div>
      <div className="space-y-1">
        <span className="text-xs text-peach font-bold uppercase tracking-wider">#{category}</span>
        <div className="h-[2px] w-8 bg-peach rounded" />
      </div>
      <div>
        <div className="text-[10px] text-teal animate-pulse mb-1 flex items-center gap-1">
          <Code className="w-3 h-3 text-teal" /> <span>Source compiled successfully</span>
        </div>
        <span className="text-[9px] text-slate-500">Standard python parser v3</span>
      </div>
    </div>
  );
}

// =========================================================
// EMBEDDED DEMO PLAYGROUNDS Inside detailed room view
// =========================================================

// Playground 1: Live Interactive Turtle Math Sandbox
function EmbeddedTurtleSandbox() {
  const [sizeMultiplier, setSizeMultiplier] = useState(6);
  const [angle, setAngle] = useState(91);
  const [colorTheme, setColorTheme] = useState<"peach" | "teal" | "neon" | "synth">("neon");
  const [steps, setSteps] = useState(45);

  const getThemeColors = () => {
    if (colorTheme === "peach") return ["#FF9B6A", "#fca5a5", "#fb7185", "#f43f5e"];
    if (colorTheme === "teal") return ["#5F8F97", "#2dd4bf", "#0d9488", "#115e59"];
    if (colorTheme === "synth") return ["#8b5cf6", "#ec4899", "#f43f5e", "#e11d48"];
    return ["#FF9B6A", "#5F8F97", "#3b82f6", "#10b981"]; // Neon palette
  };

  const colors = getThemeColors();

  // Generate dynamic path circles/lines matching mathematical parameters
  const lines = [];
  let currentLength = 10;
  let currentRotation = 0;
  let currentX = 150;
  let currentY = 150;

  for (let i = 0; i < steps; i++) {
    const angleRad = (currentRotation * Math.PI) / 180;
    const nextX = currentX + Math.cos(angleRad) * currentLength;
    const nextY = currentY + Math.sin(angleRad) * currentLength;
    
    lines.push({
      x1: currentX,
      y1: currentY,
      x2: nextX,
      y2: nextY,
      color: colors[i % colors.length]
    });

    currentX = nextX;
    currentY = nextY;
    currentLength += sizeMultiplier * 0.45;
    currentRotation = (currentRotation + angle) % 360;
  }

  return (
    <div className="bg-[#0b101f] rounded-2xl border border-slate-800 p-5 space-y-4 text-left shadow-xl max-w-2xl mx-auto my-6">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-peach rounded-full animate-ping" />
          <h4 className="text-xs font-mono font-bold text-slate-300">Live Mathematical Turtle Simulator</h4>
        </div>
        <span className="text-[10px] font-mono text-slate-500 uppercase">React Vector Host</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Render Canvas */}
        <div className="md:col-span-6 bg-slate-950 rounded-xl relative overflow-hidden flex items-center justify-center p-4 border border-white/5 aspect-square">
          <svg className="w-full h-full max-w-[260px] max-h-[260px]" viewBox="0 0 300 300">
            <g transform="translate(0, 0)">
              {lines.map((ln, idx) => (
                <line
                  key={idx}
                  x1={ln.x1}
                  y1={ln.y1}
                  x2={ln.x2}
                  y2={ln.y2}
                  stroke={ln.color}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              ))}
            </g>
          </svg>
          <div className="absolute right-3 bottom-3 text-[10px] text-slate-600 font-mono">
            step_count: {steps}
          </div>
        </div>

        {/* Controllers */}
        <div className="md:col-span-6 space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-400">Angle Pivot (degrees)</span>
              <span className="text-peach font-bold">{angle}°</span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="180" 
              value={angle} 
              onChange={(e) => setAngle(Number(e.target.value))}
              className="w-full accent-peach bg-slate-800 rounded-lg appearance-none h-1.5"
            />
            <div className="flex justify-between text-[8px] text-slate-500 uppercase font-mono">
              <span>1° standard</span>
              <span>180° geometric</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-400">Step Growth Multiplier</span>
              <span className="text-[#5F8F97] font-bold">{sizeMultiplier}x</span>
            </div>
            <input 
              type="range" 
              min="2" 
              max="12" 
              value={sizeMultiplier} 
              onChange={(e) => setSizeMultiplier(Number(e.target.value))}
              className="w-full accent-[#5F8F97] bg-slate-800 rounded-lg appearance-none h-1.5"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-400">Segment Count</span>
              <span className="text-slate-200 font-bold">{steps} lines</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="90" 
              value={steps} 
              onChange={(e) => setSteps(Number(e.target.value))}
              className="w-full accent-indigo-400 bg-slate-800 rounded-lg appearance-none h-1.5"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-mono text-slate-400 block">Color Theme Vector</span>
            <div className="grid grid-cols-4 gap-1.5">
              {(["neon", "peach", "teal", "synth"] as const).map((thm) => (
                <button
                  key={thm}
                  onClick={() => setColorTheme(thm)}
                  className={`text-[9px] font-mono font-bold uppercase py-1 rounded transition border ${
                    colorTheme === thm 
                      ? "bg-peach border-transparent text-slate-900" 
                      : "bg-slate-900 text-slate-400 border-white/5 hover:text-white"
                  }`}
                >
                  {thm}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#05070e] p-3 rounded-lg border border-white/5 text-[10px] text-slate-400 font-mono flex items-center justify-between">
        <span>🎨 Adjust state to see real-time vector matrix computations</span>
        <button 
          onClick={() => { setAngle(91); setSizeMultiplier(6); setSteps(45); setColorTheme("neon"); }}
          className="text-peach hover:underline text-[9px] font-bold uppercase transition"
        >
          Reset values
        </button>
      </div>
    </div>
  );
}

// Playground 2: Interactive List Comprehension Playground
function EmbeddedComprehensionSandbox() {
  const [selectedTransformer, setSelectedTransformer] = useState<"square" | "cube" | "double" | "triple">("square");
  const [filterOdds, setFilterOdds] = useState<boolean>(true);
  const [inputRange, setInputRange] = useState<number>(6);

  const testArray = Array.from({ length: inputRange }, (_, i) => i + 1);

  // Computes values based on state settings
  const filteredInputs = testArray.filter(x => filterOdds ? x % 2 !== 0 : x % 2 === 0);
  
  const getTransformed = (val: number) => {
    if (selectedTransformer === "square") return val ** 2;
    if (selectedTransformer === "cube") return val ** 3;
    if (selectedTransformer === "double") return val * 2;
    return val * 3;
  };

  const results = filteredInputs.map(x => getTransformed(x));

  const codeString = `[x${
    selectedTransformer === "square" ? " ** 2" : 
    selectedTransformer === "cube" ? " ** 3" : 
    selectedTransformer === "double" ? " * 2" : " * 3"
  } for x in numbers if x % 2 ${filterOdds ? "!= 0" : "== 0"}]`;

  return (
    <div className="bg-[#0b101f] rounded-2xl border border-slate-800 p-5 space-y-4 text-left shadow-xl max-w-2xl mx-auto my-6">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <Code className="w-4 h-4 text-peach" />
          <h4 className="text-xs font-mono font-bold text-slate-300">Live Comprehension Transformation Pipeline</h4>
        </div>
        <span className="text-[10px] font-mono text-[#5F8F97] uppercase">Interactive AST</span>
      </div>

      <div className="space-y-4">
        {/* Step 1: Input list */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-[10px] font-mono">
            <span className="text-slate-400 uppercase tracking-wider">1. Input Array Length:</span>
            <span className="text-white font-bold">{inputRange} values ({JSON.stringify(testArray)})</span>
          </div>
          <input 
            type="range" 
            min="3" 
            max="10" 
            value={inputRange} 
            onChange={(e) => setInputRange(Number(e.target.value))}
            className="w-full accent-[#5F8F97] bg-slate-800 rounded-lg appearance-none h-1.5"
          />
        </div>

        {/* Step 2: Controls pipeline */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950 p-4 rounded-xl border border-white/5">
          <div className="space-y-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">2. Select Transformer (Transform)</span>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "square", label: "Square (x**2)" },
                { id: "cube", label: "Cube (x**3)" },
                { id: "double", label: "Double (x*2)" },
                { id: "triple", label: "Triple (x*3)" }
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setSelectedTransformer(opt.id as any)}
                  className={`text-[10px] font-mono py-1.5 px-2 rounded-lg transition border text-left ${
                    selectedTransformer === opt.id 
                      ? "bg-[#5F8F97]/20 text-[#8ec8d1] border-[#5F8F97]" 
                      : "bg-slate-900 border-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">3. Filter Predicate (Filter)</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setFilterOdds(true)}
                className={`text-[10px] font-mono py-1.5 px-2 rounded-lg transition border text-left ${
                  filterOdds 
                    ? "bg-peach/15 text-peach border-peach" 
                    : "bg-slate-900 border-white/5 text-slate-400 hover:text-white"
                }`}
              >
                Odd items (x % 2 != 0)
              </button>
              <button
                onClick={() => setFilterOdds(false)}
                className={`text-[10px] font-mono py-1.5 px-2 rounded-lg transition border text-left ${
                  !filterOdds 
                    ? "bg-peach/15 text-peach border-peach" 
                    : "bg-slate-900 border-white/5 text-slate-400 hover:text-white"
                }`}
              >
                Even items (x % 2 == 0)
              </button>
            </div>
          </div>
        </div>

        {/* Live generated code */}
        <div className="bg-[#05070e] p-3 rounded-xl border border-white/5 text-left font-mono space-y-1.5">
          <span className="text-[9px] text-[#5F8F97] block uppercase font-bold">Generated Compilable Syntax:</span>
          <div className="text-xs sm:text-sm text-emerald-400 font-bold tracking-wide select-all cursor-pointer">
            {codeString}
          </div>
        </div>

        {/* Output list visually */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900 p-3 rounded-xl border border-white/5 text-xs font-mono">
          <div className="text-left">
            <span className="text-slate-500 block uppercase text-[9px]">Filtered Buffer ({filteredInputs.length} slots):</span>
            <span className="text-slate-300 font-bold">{JSON.stringify(filteredInputs)}</span>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-[#8ec8d1] block uppercase text-[9px]">Final Computed Values:</span>
            <span className="text-peach font-extrabold text-sm">{JSON.stringify(results)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Playground 3: Playable RPG text fighter simulator
function EmbeddedRPGSandbox() {
  const [playerHp, setPlayerHp] = useState<number>(100);
  const [slimeHp, setSlimeHp] = useState<number>(50);
  const [combatLogs, setCombatLogs] = useState<string[]>([
    "🧙 Adventurer Guido entered the dark, pixelated woods.",
    "👾 A level 1 Slime (HP: 50) slides out of the ferns blocks your road! What will you do?"
  ]);
  const [gold, setGold] = useState(25);
  const [pots, setPots] = useState(2);

  const resetGame = () => {
    setPlayerHp(100);
    setSlimeHp(50);
    setGold(25);
    setPots(2);
    setCombatLogs([
      "⚔️ Battle reset! Fresh Slime spawned. HP: 50, Adventurer HP: 100",
      "🗡️ Your trusty broadsword is ready. Choose an action below."
    ]);
  };

  const addLog = (msg: string) => {
    setCombatLogs(prev => [msg, ...prev.slice(0, 10)]);
  };

  const handleSlash = () => {
    if (slimeHp <= 0 || playerHp <= 0) return;

    // Guido hits
    const dmg = Math.floor(Math.random() * 12) + 12; // 12-24
    const nextEnemyHp = Math.max(0, slimeHp - dmg);
    setSlimeHp(nextEnemyHp);
    addLog(`⚔️ You strike with severe impact! Slime takes ${dmg} DMG.`);

    if (nextEnemyHp <= 0) {
      const goldDrop = Math.floor(Math.random() * 20) + 15;
      setGold(g => g + goldDrop);
      addLog(`🏆 Slime dissolved beautifully! You looted 💰 ${goldDrop} Gold pieces! Battle won.`);
      return;
    }

    // Slime response
    setTimeout(() => {
      const slimeDmg = Math.floor(Math.random() * 6) + 5; // 5-10
      const nextHp = Math.max(0, playerHp - slimeDmg);
      setPlayerHp(nextHp);
      addLog(`👾 Acid toxic spit hits Guido! You lost ${slimeDmg} Health.`);
      if (nextHp <= 0) {
        addLog("💀 Guido fell unconscious. Drink a revitalizing potion or click Reset!");
      }
    }, 600);
  };

  const handleItemHeal = () => {
    if (playerHp <= 0 || slimeHp <= 0) return;
    if (pots <= 0) {
      addLog("❌ You look into your satchel, but you are out of potions!");
      return;
    }
    if (playerHp >= 100) {
      addLog("🛡️ Your health is already full!");
      return;
    }

    setPots(p => p - 1);
    const healVal = Math.min(100 - playerHp, 40);
    setPlayerHp(prev => prev + healVal);
    addLog(`🧪 Slurped sweet berry potion. Healed +${healVal} HP.`);

    // Slime strikes back
    setTimeout(() => {
      const slimeDmg = Math.floor(Math.random() * 4) + 4;
      const nextHp = Math.max(0, playerHp + healVal - slimeDmg);
      setPlayerHp(nextHp);
      addLog(`👾 Slime tries to bite you while drinking! Took -${slimeDmg} HP.`);
    }, 600);
  };

  return (
    <div className="bg-[#0b101f] rounded-2xl border border-slate-800 p-5 space-y-4 text-left shadow-xl max-w-2xl mx-auto my-6">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-peach" />
          <h4 className="text-xs font-mono font-bold text-slate-300">Playable CLI RPG Simulator Window</h4>
        </div>
        <button 
          onClick={resetGame}
          className="text-slate-400 hover:text-white transition bg-slate-900 border border-white/5 px-2.5 py-1 rounded-lg text-[10px] font-mono flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Re-trigger
        </button>
      </div>

      {/* Grid statistics */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-950 p-3 rounded-xl border border-white/5 space-y-1">
          <div className="flex justify-between text-[11px] font-mono font-bold">
            <span className="text-peach">🇬🇷 Guido (Lvl 1)</span>
            <span className="text-slate-400">{playerHp}/100</span>
          </div>
          <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${playerHp}%` }} />
          </div>
          <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1">
            <span>Bag: {pots} Potions</span>
            <span className="text-amber-400">💰 {gold} G</span>
          </div>
        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-white/5 space-y-1">
          <div className="flex justify-between text-[11px] font-mono font-bold">
            <span className="text-slate-300">👾 Acid Slime</span>
            <span className="text-slate-400">{slimeHp}/50</span>
          </div>
          <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
            <div className="bg-rose-500 h-full transition-all duration-300" style={{ width: `${(slimeHp / 50) * 100}%` }} />
          </div>
          <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1">
            <span>Critical risk: Low</span>
            <span className="text-rose-400">EXP multiplier: 2x</span>
          </div>
        </div>
      </div>

      {/* Interactive logs display */}
      <div className="bg-[#05070d] p-3 rounded-xl border border-white/5 font-mono text-[11px] h-36 overflow-y-auto space-y-2 text-left">
        {combatLogs.map((log, idx) => (
          <div key={idx} className={`${idx === 0 ? "text-white font-bold" : "text-slate-500"}`}>
            {log}
          </div>
        ))}
      </div>

      {/* Inputs */}
      <div className="flex gap-2.5 pt-1">
        <button
          onClick={handleSlash}
          disabled={slimeHp <= 0 || playerHp <= 0}
          className="flex-1 bg-gradient-to-r from-peach to-[#F8854B] hover:opacity-95 text-white font-bold text-xs py-2.5 rounded-xl transition cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
        >
          ⚔️ Slash Slime (Broadsword)
        </button>
        <button
          onClick={handleItemHeal}
          disabled={slimeHp <= 0 || playerHp <= 0}
          className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs py-2.5 rounded-xl transition cursor-pointer disabled:opacity-30 disabled:pointer-events-none"
        >
          🧪 Drink Health Potion
        </button>
      </div>
    </div>
  );
}

// Controller component to choose which demo sandbox to render for readers
function EmbeddedSandboxRouter({ articleId }: { articleId: string }) {
  if (articleId === "blog-1") return <EmbeddedTurtleSandbox />;
  if (articleId === "blog-2") return <EmbeddedComprehensionSandbox />;
  if (articleId === "blog-3") return <EmbeddedRPGSandbox />;
  return null;
}

// =========================================================
// PRIMARY BLOGS PAGE COMPONENT IMPLEMENTATION
// =========================================================

export default function BlogsPage({ initialArticles, currentUser, setActivePage, defaultArticleId, onClearDefault, isLoading = false }: BlogsPageProps) {
  const { syncBookmarks } = useAuth();
  const [articles, setArticles] = useState<BlogArticle[]>(initialArticles);

  useEffect(() => {
    setArticles(initialArticles);
  }, [initialArticles]);

  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);

  useEffect(() => {
    if (defaultArticleId) {
      setSelectedArticleId(defaultArticleId);
      window.scrollTo(0, 0);
      if (onClearDefault) {
        onClearDefault();
      }
    }
  }, [defaultArticleId, onClearDefault]);
  
  useEffect(() => {
    if (selectedArticleId) {
      window.scrollTo(0, 0);
    }
  }, [selectedArticleId]);
  
  // Search and Category filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const difficultyOptions = ["All", "Beginner", "Intermediate", "Advanced"];

  // Filter Categories chips mapping
  const categoryFilters = [
    "All",
    "Creative Coding",
    "Tutorials",
    "Game Dev",
    "AI & Automation",
    "Syntax"
  ];

  // Simulated likes, comments, and bookmarks
  const [blogLikes, setBlogLikes] = useState<Record<string, number>>(() => {
    // assign unique numbers to blogs as baseline
    return {
      "blog-1": 142,
      "blog-2": 95,
      "blog-3": 118
    };
  });
  const [blogLiked, setBlogLiked] = useState<Record<string, boolean>>({});
  
  // Saved / bookmarked list sync to LocalStorage
  const [savedArticles, setSavedArticles] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem("subscribedBlogs");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Discussions Board Comments list
  const [commentLists, setCommentLists] = useState<Record<string, Array<{ author: string; content: string; date: string }>>>({
    "blog-1": [
      { author: "Logan G.", content: "This totally changed how I explain variables to my children. We drawn a spiral inside 10 minutes!", date: "2 hours ago" },
      { author: "Sarah C.", content: "Koch snowflakes are indeed recursive magic. Seymour Papert was a visionary.", date: "1 day ago" }
    ],
    "blog-2": [
      { author: "Michael T.", content: "I struggled with mental models of comprehensions until realizing it aligns with simply mapping a loop array. Great writeup!", date: "3 days ago" }
    ],
    "blog-3": [
      { author: "Artemis K.", content: "Building text systems was how I learned Python originally. No complex game engine overhead to configure right off the bat!", date: "1 week ago" }
    ]
  });

  const [activeCommentText, setActiveCommentText] = useState("");

  // Sticky Reading Progress Bar Controller
  const [readingProgress, setReadingProgress] = useState(0);

  // Community creation modal fields
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newExcerpt, setNewExcerpt] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState("Creative Coding");
  const [newTagsString, setNewTagsString] = useState("Syntax, Code, Beginners");
  const [newReadTime, setNewReadTime] = useState("4 min read");

  const [shareSuccessMessage, setShareSuccessMessage] = useState<string | null>(null);

  // Monitor screen scrolling to update sticky reading progress indicator bar
  useEffect(() => {
    if (!selectedArticleId) {
      setReadingProgress(0);
      return;
    }

    const handleScroll = () => {
      const totalHt = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHt > 0) {
        const pct = (window.scrollY / totalHt) * 100;
        setReadingProgress(pct);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [selectedArticleId]);

  // Filters blogs according to category selection & search text queries
  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          article.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          article.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === "All" || article.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === "All" || article.difficulty === selectedDifficulty;

    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const selectedArticle = articles.find(a => a.id === selectedArticleId);

  // Related articles suggestion helper
  const relatedArticles = articles.filter(a => a.id !== selectedArticleId).slice(0, 2);

  const handleLikeBlog = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent opening detailed screen if clicking icon
    const isLiked = blogLiked[id];
    setBlogLiked(prev => ({ ...prev, [id]: !isLiked }));
    setBlogLikes(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + (isLiked ? -1 : 1)
    }));
  };

  const handleToggleBookmark = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    if (!currentUser.isLoggedIn) {
      const isBookmarked = savedArticles[id];
      const updated = { ...savedArticles, [id]: !isBookmarked };
      setSavedArticles(updated);
      try {
        localStorage.setItem("subscribedBlogs", JSON.stringify(updated));
      } catch (err) {
        console.warn("Storage limits:", err);
      }
      return;
    }

    // Authenticated path: use the RLS-backed Supabase bookmarks
    let updatedBookmarks = [...currentUser.bookmarkedIds];
    if (updatedBookmarks.includes(id)) {
      updatedBookmarks = updatedBookmarks.filter(item => item !== id);
    } else {
      updatedBookmarks.push(id);
    }

    try {
      await syncBookmarks(updatedBookmarks);
    } catch (err) {
      console.error("Failed to toggle real database bookmark on Supabase:", err);
    }
  };

  // Triggers share message with timeout mockup
  const handleShareArticle = (title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(window.location.href);
    setShareSuccessMessage(`Copied link for "${title}" to clipboard!`);
    setTimeout(() => {
      setShareSuccessMessage(null);
    }, 3000);
  };

  const handleAddComment = (e: FormEvent) => {
    e.preventDefault();
    if (!activeCommentText.trim() || !selectedArticleId) return;

    const newComment = {
      author: currentUser.isLoggedIn ? currentUser.username : "Guest Writer",
      content: activeCommentText.trim(),
      date: "Just now"
    };

    setCommentLists(prev => ({
      ...prev,
      [selectedArticleId]: [newComment, ...(prev[selectedArticleId] || [])]
    }));

    setActiveCommentText("");
  };

  // Handle saving new custom blog article drafted in Modal
  const handlePublishCustomArticle = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const brandNewId = `custom-blog-${Date.now()}`;
    const cleanTags = newTagsString.split(",").map(t => t.trim()).filter(Boolean);

    const extraArticle: BlogArticle = {
      id: brandNewId,
      title: newTitle.trim(),
      excerpt: newExcerpt.trim() || newContent.trim().substring(0, 140) + "...",
      content: newContent.trim(),
      publicationDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      author: currentUser.isLoggedIn ? currentUser.username : "Author Explorer",
      authorRole: currentUser.isLoggedIn ? "Python Enthusiast" : "Guest Developer",
      category: newCategory,
      readTime: newReadTime,
      tags: cleanTags,
      imageColor: "bg-slate-900",
      difficulty: "Beginner"
    };

    setArticles(prev => [extraArticle, ...prev]);
    
    // reset states
    setNewTitle("");
    setNewExcerpt("");
    setNewContent("");
    setNewCategory("Creative Coding");
    setNewTagsString("Syntax, Code, Beginners");
    setNewReadTime("4 min read");
    setShowWriteModal(false);

    // Auto navigate to the newly made post to surprise & delight!
    setSelectedArticleId(brandNewId);
  };

  // Flagship article configuration (always featured at the grid top)
  const featuredArticle = articles.find(a => a.id === "blog-1") || articles[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans pb-16">
      
      {/* Sticky reading progress indicator (Only visible in active reader mode) */}
      {selectedArticleId && (
        <div className="fixed top-0 inset-x-0 h-1.5 bg-slate-200 z-50">
          <div 
            className="bg-gradient-to-r from-peach to-[#F8854B] h-full transition-all duration-150" 
            style={{ width: `${readingProgress}%` }}
          />
        </div>
      )}

      {/* Share Toast Banner Notifications */}
      <AnimatePresence>
        {shareSuccessMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-6 right-6 bg-slate-900 border border-slate-800 text-white text-xs px-4 py-3 rounded-xl shadow-2xl z-50 flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{shareSuccessMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {!selectedArticleId ? (
          
          // =========================================================
          // PUBLICATION PORTAL MAIN LIST VIEW CONTAINER
          // =========================================================
          <motion.div
            key="feed"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-10"
          >
            
            {/* SECTION 1 — IMMERSIVE CINEMATIC EDITORIAL HERO BANNER */}
            <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5 }}
                className="bg-gradient-to-br from-[#0F172A] via-[#15203B] to-[#0A0E1A] rounded-[24px] p-6 sm:p-10 text-white relative overflow-hidden shadow-xl border border-slate-800 text-left"
              >
                {/* Modern subtle geometric decoration grid and blur filters */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] pointer-events-none" />
                <div className="absolute -top-32 -right-32 w-80 h-80 bg-peach/10 rounded-full blur-3xl pointer-events-none animate-pulse [animation-duration:10s]" />
                <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-teal/20 rounded-full blur-3xl pointer-events-none animate-pulse [animation-duration:12s]" />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
                  <div className="space-y-4">
                    
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-peach/10 border border-peach/25 text-peach text-[10px] font-mono font-semibold tracking-wide uppercase">
                      <Sparkles className="w-3 h-3 text-peach animate-spin [animation-duration:12s]" />
                      <span>Creative Editorial Suite</span>
                    </div>

                    <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight space-y-1">
                      Explore the World of <span className="text-transparent bg-clip-text bg-gradient-to-r from-peach to-amber-300">Creative Python</span>
                    </h1>

                    <p className="text-slate-300 text-sm max-w-xl font-light leading-relaxed">
                      Dive into beginner-friendly tutorials, visual coding stories, step-by-step guides, and interactive design experiments built just for fun.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <a 
                        href="#blogs-content-section"
                        className="bg-gradient-to-r from-peach to-[#F8854B] hover:opacity-95 text-white text-[10px] font-bold font-mono uppercase tracking-widest px-5 py-3 rounded-lg shadow-lg shadow-peach/20 hover:-translate-y-0.5 transition duration-300 flex items-center justify-center gap-2"
                      >
                        <span>Explore Archive</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                      
                      <button
                        onClick={() => setShowWriteModal(true)}
                        className="bg-slate-800/80 hover:bg-slate-850 text-slate-200 text-[10px] font-bold font-mono border border-slate-700 uppercase tracking-widest px-5 py-3 rounded-lg transition hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-peach" />
                        <span>Write your Story</span>
                      </button>
                    </div>
                  </div>

                  {/* SaaS Style Mockup Card */}
                  <div className="hidden lg:block relative text-slate-800 ml-auto w-full max-w-sm">
                    <div className="bg-[#090D16]/90 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-5 relative rotate-2 hover:rotate-0 transition-transform duration-500">
                      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 text-left">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-peach/10 flex items-center justify-center">
                            <Code className="w-3 h-3 text-peach" />
                          </div>
                          <span className="text-[9px] font-mono font-bold text-slate-400">turtle_art.py</span>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[8px] font-bold border border-emerald-500/20">
                          <span className="w-1 h-1 bg-emerald-400 rounded-full animate-ping" />
                          Active
                        </span>
                      </div>

                      {/* Creative preview block on the right */}
                      <div className="h-32 bg-[#13192c] rounded-2xl border border-slate-700/60 flex items-center justify-center overflow-hidden relative">
                        <div className="absolute inset-x-0 bottom-0 top-0 opacity-10 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] bg-[size:0.5rem_0.5rem]" />
                        <div className="relative w-16 h-16 flex items-center justify-center">
                          <div className="absolute border border-peach border-dashed rounded-full w-full h-full animate-spin [animation-duration:12s]" />
                          <div className="absolute border border-teal rounded-md w-10 h-10 rotate-45 animate-spin [animation-duration:8s]" />
                          <div className="w-4 h-4 rounded-full bg-peach" />
                        </div>
                        
                        <div className="absolute bottom-2 left-3 font-mono text-[9px] text-[#5F8F97] bg-slate-900/50 px-2 py-0.5 rounded border border-slate-700/50">
                          spiral.draw(steps=120)
                        </div>
                      </div>

                      <div className="space-y-1 text-left">
                        <span className="inline-block text-[10px] font-mono text-peach font-bold uppercase tracking-wider">#creativemath</span>
                        <h4 className="text-sm font-bold text-slate-200 leading-none">Spirals of Seymour Papert</h4>
                        <p className="text-[11px] text-slate-400 font-light leading-snug">Visual geometry mapped instantly via modern browser-native canvas modules.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* FILTER & SEARCH BAR */}
            <div id="blog-filters-section" className="max-w-7xl mx-auto px-4 sm:px-8 mt-5">
              <div className="flex flex-col md:flex-row gap-4 pt-1 items-center justify-between">
                <div className="relative w-full md:max-w-md border border-slate-200/80 rounded-2xl bg-white shadow-sm overflow-hidden flex items-center p-1 px-3">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Search articles (tutorial, creative...)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent py-2.5 px-3 text-xs text-navy focus:outline-none placeholder-slate-400 font-sans"
                  />
                </div>

                {/* Level selection */}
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
                              ? "bg-[#0F172A] text-white shadow-md shadow-slate-900/10"
                              : "text-slate-600 hover:bg-slate-200 hover:text-navy"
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
                    {categoryFilters.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                          selectedCategory === cat 
                            ? "bg-[#0F172A] text-white shadow-md shadow-slate-900/10"
                            : "text-slate-600 hover:bg-slate-200 hover:text-navy"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                </div>

                <div className="text-slate-400 font-mono text-[11px] font-semibold">
                  Matches: {filteredArticles.length} / {articles.length} articles
                </div>
              </div>
            </div>

            {/* SECTION 2 — FEATURED ARTICLES HIGH-FIDELITY SHOWCASE */}
            {featuredArticle && (
              <div id="blogs-content-section" className="max-w-7xl mx-auto px-4 sm:px-8 pt-4 text-left">
                <div className="flex items-center gap-2 mb-6">
                  <Flame className="w-5 h-5 text-peach animate-pulse" />
                  <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-[#5F8F97]">Featured Publication</h2>
                  <div className="h-[1px] bg-slate-200 flex-grow" />
                </div>

                <div 
                  onClick={() => setSelectedArticleId(featuredArticle.id)}
                  className="bg-white border border-slate-200 rounded-[32px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0 shadow-lg hover:shadow-2xl hover:border-slate-300 transition-all duration-300 group cursor-pointer"
                >
                  {/* Dynamic interactive generative preview for featured cover */}
                  <div className="lg:col-span-7 h-64 lg:h-96 bg-slate-950 relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0">
                    <DynamicArticlePreview 
                      articleId={featuredArticle.id} 
                      category={featuredArticle.category} 
                      customCoverImage={featuredArticle.customCoverImage}
                    />
                    <div className="absolute top-4 left-4 z-20">
                      <span className="px-3.5 py-1 bg-peach text-white text-[10px] font-mono font-bold uppercase rounded-full shadow-lg">
                        Flagship Story
                      </span>
                    </div>
                  </div>

                  {/* Information and CTA */}
                  <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between">
                    <div className="space-y-4">
                      
                      <div className="flex items-center gap-4 text-slate-400 text-xs font-mono">
                        <span className="flex items-center gap-1.5 font-bold text-[#5F8F97]">
                          <Compass className="w-4 h-4" />
                          {featuredArticle.category}
                        </span>
                        <span>•</span>
                        <span>{featuredArticle.readTime}</span>
                        <span>•</span>
                        <span>{featuredArticle.publicationDate}</span>
                      </div>

                      <h3 className="font-display font-black text-xl sm:text-2xl lg:text-3xl text-slate-900 group-hover:text-[#5F8F97] transition-colors leading-tight">
                        {featuredArticle.title}
                      </h3>

                      <p className="text-slate-500 text-xs sm:text-sm font-light leading-relaxed">
                        {featuredArticle.excerpt}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {featuredArticle.tags.map(t => (
                          <span key={t} className="text-[10px] font-mono bg-slate-100 px-2.5 py-0.5 rounded-lg text-slate-500">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex items-center justify-between mt-6 lg:mt-0">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 bg-[#0F172A] text-white rounded-full text-xs font-bold font-mono flex items-center justify-center">
                          {featuredArticle.author[0]}
                        </div>
                        <div className="text-left leading-none">
                          <span className="text-xs font-bold text-slate-800 block">By {featuredArticle.author}</span>
                          <span className="text-[10px] text-[#5F8F97] font-medium block mt-0.5">{featuredArticle.authorRole}</span>
                        </div>
                      </div>

                      <span className="bg-slate-900 hover:bg-slate-800 text-white font-mono text-[10px] uppercase font-bold tracking-widest px-4 py-2.5 rounded-xl transition flex items-center gap-2 group-hover:translate-x-1 duration-200">
                        <span>Read Article</span>
                        <ChevronRight className="w-3.5 h-3.5 text-peach" />
                      </span>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* SECTION 3 & 4 — METRIC FILTER CHIPS & BLOG GRID LAYOUT */}
            <div id="editorial-catalogue" className="max-w-7xl mx-auto px-4 sm:px-8 space-y-6 pt-4 text-left">
              <div className="flex items-center gap-2 mb-2">
                <Compass className="w-5 h-5 text-[#FF9B6A]" />
                <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-[#5F8F97]">All Publications</h2>
                <div className="h-[1px] bg-slate-200 flex-grow" />
              </div>

              {/* Grid Distribution mapping */}
              {filteredArticles.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-3xl p-16 text-center max-w-lg mx-auto space-y-4 shadow-sm">
                  <BookOpen className="w-12 h-12 text-slate-350 mx-auto animate-pulse" />
                  <div className="space-y-1.5">
                    <p className="text-sm font-black text-slate-800">No Articles Found</p>
                    <p className="text-xs text-slate-400 font-light max-w-xs mx-auto">
                      There are no available Python publications matching your custom query or selected filter criteria.
                    </p>
                  </div>
                  <button 
                    onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }}
                    className="text-peach underline font-mono text-xs font-bold uppercase transition hover:text-orange-500 cursor-pointer"
                  >
                    Clear Filter parameters
                  </button>
                </div>
              ) : isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div key={`sk-blog-${idx}`} className="bg-white border border-slate-200/80 rounded-2xl p-6 h-[400px] animate-pulse flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="h-44 bg-slate-100 rounded-xl mb-4"></div>
                        <div className="flex justify-between items-center text-xs text-slate-300">
                           <div className="h-3 w-16 bg-slate-200 rounded"></div>
                           <div className="h-3 w-16 bg-slate-200 rounded"></div>
                        </div>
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
                  {filteredArticles.map(article => {
                    const likes = (blogLikes[article.id] || 0) + (article.id === "blog-1" ? 142 : article.id === "blog-2" ? 95 : 118);
                    const userLiked = blogLiked[article.id];
                    const isSaved = currentUser.isLoggedIn
                      ? currentUser.bookmarkedIds.includes(article.id)
                      : !!savedArticles[article.id];
                    const commentCount = commentLists[article.id]?.length || 0;

                    return (
                      <div
                        key={article.id}
                        onClick={() => setSelectedArticleId(article.id)}
                        className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between hover:shadow-2xl hover:translate-y-[-4px] transition-all duration-300 group relative cursor-pointer"
                      >
                        <div>
                          <div className="bg-[#0F172A] rounded-xl mb-4 relative overflow-hidden border border-slate-800 shadow-inner h-44 flex items-center justify-center">
                            <DynamicArticlePreview 
                              articleId={article.id} 
                              category={article.category} 
                              customCoverImage={article.customCoverImage}
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const url = `${window.location.origin}/blogs/${article.id}`;
                                navigator.clipboard.writeText(url);
                                // could show a toast here, but we keep it simple like others
                              }}
                              className="absolute top-3 right-3 bg-slate-900/80 text-slate-300 border border-slate-700/50 hover:text-[#FF9B6A] hover:bg-slate-800 h-8 w-8 rounded-xl flex items-center justify-center shadow backdrop-blur transition cursor-pointer z-10"
                              title="Copy Article Link"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="space-y-2 text-left">
                            <div className="flex items-center justify-between gap-2">
                              {/* Left side, Read Time and Publish Date instead of difficulty */}
                              <div className="flex items-center gap-2 text-[10px] text-[#5F8F97] font-mono uppercase tracking-widest font-bold">
                                <span>{article.readTime}</span>
                                <span className="opacity-50">•</span>
                                <span>{article.publicationDate}</span>
                              </div>
                              <span className="text-[10px] font-semibold text-slate-400 font-mono tracking-wide uppercase">
                                {article.category}
                              </span>
                            </div>

                            <h3 className="font-display font-black text-base text-navy tracking-tight group-hover:text-[#5F8F97] transition-colors leading-tight line-clamp-1">
                              {article.title}
                            </h3>

                            <p className="text-slate-500 text-xs font-light line-clamp-2 leading-relaxed h-10">
                              {article.excerpt}
                            </p>

                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {article.tags.map(t => (
                                <span key={t} className="text-[9px] font-mono bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-lg text-slate-500 transition">
                                  #{t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Footer / Actions */}
                        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-slate-50 border border-slate-200 rounded-full flex items-center justify-center font-mono text-[10px] text-slate-500 uppercase font-bold select-none">
                              {article.author ? article.author[0] : "A"}
                            </div>
                            <div className="text-left font-sans select-none cursor-pointer transition-all duration-200 hover:-translate-y-0.5">
                              <p className="text-[9px] text-slate-400 font-light leading-none">Creator</p>
                              <p className="text-[10px] font-bold text-slate-600 hover:text-teal transition-colors duration-200">@{article.author || "author"}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={(e) => handleLikeBlog(article.id, e)}
                              className={`flex items-center gap-1 text-[10px] font-mono rounded-lg px-2 py-1 border transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.05] cursor-pointer ${
                                userLiked 
                                  ? "text-red-500 bg-red-50 border-red-100" 
                                  : "text-slate-400 bg-slate-50 border-slate-100 hover:bg-slate-100"
                              }`}
                              title={userLiked ? "Unlike article" : "Like article"}
                            >
                              <Heart className={`w-3.5 h-3.5 transition-all duration-200 hover:scale-110 hover:stroke-[2.5] hover:text-black ${userLiked ? "fill-red-500 text-red-500 animate-pulse" : "text-slate-500"}`} />
                              <span>{likes}</span>
                            </button>

                            <button
                              onClick={(e) => handleToggleBookmark(article.id, e)}
                              className={`p-1.5 rounded-lg border transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.05] cursor-pointer ${
                                isSaved 
                                  ? "bg-[#5F8F97]/15 text-[#5F8F97] border-[#5F8F97]/30" 
                                  : "bg-slate-50 text-slate-400 border-slate-200 hover:text-teal hover:bg-slate-100"
                              }`}
                              title={isSaved ? "Remove from collection" : "Save to collection (Login if guest)"}
                            >
                              <Bookmark className={`w-3.5 h-3.5 transition-all duration-200 hover:scale-110 hover:stroke-[2.5] hover:text-black ${isSaved ? "fill-current text-teal" : "text-slate-500"}`} />
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedArticleId(article.id);
                              }}
                              className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-xl font-sans font-bold text-[10px] sm:text-[11px] flex items-center gap-1 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-lg active:scale-95"
                            >
                              <span>Read Article</span>
                              <ChevronRight className="w-3 h-3 text-white" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>

            {/* SECTION 5 — PREMIUM DEV COMMUNITY CONTRIBUTION CTA */}
            <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-4 pb-12">
              <div className="bg-[#0F172A] text-slate-300 rounded-[32px] px-8 py-7 relative overflow-hidden shadow-xl border border-slate-800">
                <div className="absolute top-0 right-0 w-40 h-40 bg-[#FF9B6A]/10 rounded-full blur-3xl pointer-events-none" />
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-8 space-y-3 text-left">
                    <div className="flex items-center gap-2 text-[#FF9B6A] font-bold font-display text-sm uppercase">
                      <Award className="w-5 h-5 text-[#FF9B6A] animate-bounce" />
                      <span>Community Corner</span>
                    </div>

                    <h3 className="font-display font-black text-xl text-white">
                      Share Your Python Journey
                    </h3>

                    <p className="text-slate-400 text-sm font-light leading-relaxed max-w-3xl">
                      Have a neat project, a clever code helper, or a cool visual animation to show? Write a short tutorial or visual story to share with fellow learners.
                    </p>

                    <div className="flex flex-wrap items-center gap-6 pt-1 text-[11px] text-slate-400 font-medium tracking-[0.01em]">
                      <span className="text-[#F79B68] font-semibold">
                        ✓ <span className="text-slate-400 font-medium">Appears instantly in showcase</span>
                      </span>
                      <span className="text-[#F79B68] font-semibold">
                        ✓ <span className="text-slate-400 font-medium">Inspires fellow developers</span>
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-4 flex lg:justify-end justify-center items-center">
                    <button
                      onClick={() => setShowWriteModal(true)}
                      className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#F79B68] hover:bg-[#F58A52] text-white text-sm font-bold rounded-2xl transition-all duration-300 ease-out cursor-pointer shadow-[0_6px_18px_rgba(255,155,106,0.18)] hover:shadow-[0_10px_24px_rgba(255,155,106,0.28)] hover:-translate-y-0.5 hover:scale-[1.03] active:scale-[0.98]"
                    >
                      Write your story!
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </motion.div>
        ) : (
          
          // =========================================================
          // IMMERSIVE MODERN TYPOGRAPHIC READER ROOM VIEW
          // =========================================================
          <motion.div
            key="reader"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="max-w-4xl mx-auto space-y-8 px-4 text-left pt-10"
          >
            
            {/* Top Navigation Row */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-5">
              <button
                onClick={() => {
                  setSelectedArticleId(null);
                  if (onClearDefault) onClearDefault();
                }}
                className="inline-flex items-center gap-2 text-xs text-slate-505 hover:text-slate-900 bg-white border border-slate-200 shadow-sm font-bold font-mono uppercase tracking-wider py-2 px-4 rounded-xl transition hover:-translate-x-0.5"
                id="blog-back-to-list-top"
              >
                <ArrowLeft className="w-4 h-4 text-peach" />
                <span>Return to Feed Showcase</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => handleToggleBookmark(selectedArticle?.id || "", e)}
                  className={`h-9 w-9 rounded-xl border flex items-center justify-center transition ${
                    currentUser.isLoggedIn
                      ? currentUser.bookmarkedIds.includes(selectedArticle?.id || "")
                      : !!savedArticles[selectedArticle?.id || ""] 
                      ? "bg-peach border-transparent text-white" 
                      : "bg-white border-slate-200 text-slate-500 hover:text-slate-800"
                  }`}
                  title="Bookmark story"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => handleShareArticle(selectedArticle?.title || "", e)}
                  className="h-9 w-9 rounded-xl border bg-white border-slate-200 text-slate-500 hover:text-slate-850 flex items-center justify-center transition"
                  title="Share link"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* MAIN TYPOGRAPHIC ARTICLE BLOCK */}
            <article className="bg-white border border-slate-200 rounded-[32px] p-6 sm:p-12 space-y-8 shadow-sm">
              
              {/* Category Badging and Read time info lines */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <span className="px-3.5 py-1 bg-peach/10 text-peach rounded-full text-xs font-mono font-bold uppercase tracking-wider border border-peach/20">
                  {selectedArticle?.category}
                </span>

                <div className="flex items-center gap-5 text-xs text-slate-400 font-mono">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-450" />
                    {selectedArticle?.publicationDate}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-slate-450" />
                    {selectedArticle?.readTime}
                  </span>
                </div>
              </div>

              {/* Title Section Display */}
              <div className="space-y-4">
                <h1 className="font-display font-black text-3xl sm:text-4xl text-slate-900 leading-tight">
                  {selectedArticle?.title}
                </h1>
                
                <p className="text-slate-500 italic text-sm sm:text-base font-light border-l-2 border-[#5F8F97] pl-4">
                  {selectedArticle?.excerpt}
                </p>
              </div>

              {/* Verified Author Profile Panel */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-slate-900 text-white rounded-full text-sm font-bold font-mono flex items-center justify-center border border-white/10 shadow-sm">
                    {selectedArticle?.author[0]}
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-1">
                      <h4 className="text-sm font-black text-slate-800 leading-none">{selectedArticle?.author}</h4>
                      <ShieldCheck className="w-4 h-4 text-[#5F8F97] stroke-2" />
                    </div>
                    <p className="text-[11px] font-mono font-semibold text-[#5F8F97] mt-1">{selectedArticle?.authorRole}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono bg-slate-200/50 text-slate-500 px-2.5 py-1 rounded-lg border border-slate-200 font-bold">
                    Verified Publication Host
                  </span>
                </div>
              </div>

              {/* Dynamic Interactive Embedded Sandbox (High Fidelity Section) */}
              {selectedArticle && (
                <div className="py-2">
                  <div className="text-center">
                    <span className="inline-block px-3 py-1 bg-amber-50 rounded-full border border-amber-200 text-amber-700 text-[10px] font-mono font-bold uppercase tracking-widest mb-4">
                      ⚡ INTERACTIVE LESSON BLUEPRINT ATTACHED
                    </span>
                  </div>
                  <EmbeddedSandboxRouter articleId={selectedArticle.id} />
                </div>
              )}

              <style>{`
                .blog-rich-block img {
                  max-width: 100%;
                  height: auto;
                  border-radius: 1rem;
                  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
                  display: block;
                  border: 1px solid #f1f5f9;
                  margin: 1.5rem auto;
                  max-height: 400px;
                  object-fit: contain;
                }
                .blog-rich-block h2 {
                  font-size: 1.5rem;
                  font-weight: 700;
                  color: #0f172a;
                  margin-top: 1.5rem;
                  margin-bottom: 0.75rem;
                }
                .blog-rich-block h3 {
                  font-size: 1.25rem;
                  font-weight: 600;
                  color: #1e293b;
                  margin-top: 1.25rem;
                  margin-bottom: 0.5rem;
                }
                .blog-rich-block p {
                  margin-bottom: 1rem;
                  color: #334155;
                }
                .blog-rich-block ul {
                  list-style-type: disc;
                  padding-left: 1.5rem;
                  margin-bottom: 1rem;
                }
                .blog-rich-block ol {
                  list-style-type: decimal;
                  padding-left: 1.5rem;
                  margin-bottom: 1rem;
                }
                .blog-rich-block li {
                  margin-bottom: 0.35rem;
                  color: #475569;
                }
              `}</style>

              {/* TYPOGRAPHY RICH PARAGRAPH ITERATORS */}
              <div className="text-slate-800 text-sm sm:text-base leading-relaxed space-y-6 pt-6 border-t border-slate-100 select-text">
                {selectedArticle?.content && (selectedArticle.content.trim().startsWith("{") && selectedArticle.content.trim().endsWith("}")) ? (
                  <div 
                    className="font-sans font-light leading-relaxed text-slate-700 space-y-4 blog-rich-block text-left"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(renderTiptapContent(selectedArticle.content)) }}
                  />
                ) : (
                  selectedArticle?.content.split("\n\n").map((block, idx) => {
                    
                    // Code syntax highlighting blocks:
                    if (block.startsWith("```") || block.includes("evens = [x for x")) {
                      const cleanedBlock = block
                        .replace(/```python/g, "")
                        .replace(/```/g, "")
                        .trim();
                      
                      return (
                        <div key={idx} className="bg-[#0b0e14] rounded-2xl border border-translate-800 overflow-hidden shadow-lg relative font-mono text-xs my-6 text-left">
                          <div className="flex items-center justify-between bg-slate-900 px-4 py-2 border-b border-white/5">
                            <span className="text-[10px] text-slate-400 font-mono">python_interpreter.py</span>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(cleanedBlock);
                                setShareSuccessMessage("Sample script code copied to clipboard!");
                              }}
                              className="text-[10px] text-peach hover:underline uppercase font-bold"
                            >
                              Copy code
                            </button>
                          </div>
                          <pre className="p-4 overflow-x-auto text-slate-300 leading-6">
                            <code>{cleanedBlock}</code>
                          </pre>
                        </div>
                      );
                    }

                    // Number lists blocks mapping
                    if (block.includes("1.") || block.includes("2.")) {
                      return (
                        <div key={idx} className="bg-slate-50 rounded-2xl border border-slate-200 p-5 font-sans text-xs sm:text-sm my-6 text-left space-y-3">
                          <span className="text-[#5F8F97] font-mono text-[10px] uppercase font-bold tracking-wider">Key Takeaway Blueprint Checklist:</span>
                          <ul className="space-y-2 list-none pl-1">
                            {block.split("\n").map((ln, listIdx) => (
                              <li key={listIdx} className="flex gap-2.5 items-start">
                                <span className="text-[#5F8F97] font-extrabold font-mono mt-0.5">{listIdx + 1}.</span>
                                <span className="text-slate-700 font-light">{ln.replace(/^\d+\.\s*/, "")}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    }

                    const hasHtmlTags = /<[a-z][\s\S]*>/i.test(block) || block.includes("<img") || block.includes("</");

                    if (hasHtmlTags) {
                      return (
                        <div 
                          key={idx} 
                          className="font-sans font-light leading-relaxed text-slate-700 space-y-4 blog-rich-block text-left"
                          dangerouslySetInnerHTML={{ __html: sanitizeHtml(block) }}
                        />
                      );
                    }

                    return (
                      <p key={idx} className="font-sans font-light leading-relaxed text-slate-700 text-left">
                        {block}
                      </p>
                    );
                  })
                )}
              </div>

              {/* Optional Attached Uploaded Files Section */}
              {selectedArticle?.uploadedFiles && selectedArticle.uploadedFiles.length > 0 && (
                <div className="pt-6 border-t border-slate-100 text-left space-y-3">
                  <div className="flex items-center gap-2">
                    <Paperclip className="w-4 h-4 text-purple-600 animate-pulse" />
                    <h3 className="font-mono text-[11px] font-bold uppercase tracking-widest text-slate-700">Downloadable Lesson Resources</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedArticle.uploadedFiles.map((file, idx) => (
                      <a 
                        key={idx}
                        href={file.url}
                        download={file.name}
                        className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-purple-50/10 border border-slate-200/60 hover:border-purple-300 rounded-xl transition duration-200 group cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 truncate min-w-0">
                          <div className="bg-purple-100/80 text-purple-700 border border-purple-200/50 font-mono text-[8.5px] font-bold px-2 py-0.5 rounded uppercase shrink-0">
                            {file.type}
                          </div>
                          <div className="text-left truncate min-w-0">
                            <p className="text-xs font-semibold text-slate-800 truncate group-hover:text-purple-700 transition-colors">{file.name}</p>
                            <span className="text-[10px] font-mono text-slate-400">{file.size}</span>
                          </div>
                        </div>
                        <div className="h-7 w-7 rounded-lg bg-white border border-slate-200 group-hover:border-purple-300 group-hover:bg-purple-600 group-hover:text-white flex items-center justify-center shrink-0 shadow-3xs transition duration-200">
                          <Download className="w-3.5 h-3.5 text-slate-500 group-hover:text-white" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Tag node list */}
              <div className="flex flex-wrap gap-2 pt-6 border-t border-slate-100">
                {selectedArticle?.tags.map(t => (
                  <span key={t} className="px-2.5 py-1 bg-slate-100 text-slate-600 font-bold font-mono text-[10px] rounded-lg">
                    #{t}
                  </span>
                ))}
              </div>

            </article>

            {/* DISCUSSION BOARD & COMMENTS SECTION */}
            <div className="bg-white border border-slate-200 rounded-[32px] p-6 sm:p-10 text-left space-y-6">
              <ReviewCommentsSection 
                itemId={selectedArticleId}
                itemType="blog"
                currentUser={currentUser}
                setActivePage={setActivePage}
              />
            </div>

            {/* RELATED PUBLICATIONS FOOTER BAR */}
            <div className="space-y-4 pt-6 text-left">
              <div className="flex items-center gap-2 mb-4">
                <Compass className="w-4 h-4 text-[#5F8F97]" />
                <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-slate-600">Keep Reading Walkthroughs</h4>
                <div className="h-[1px] bg-slate-200 flex-grow" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {relatedArticles.map(rel => (
                  <div
                    key={rel.id}
                    onClick={() => {
                      setSelectedArticleId(rel.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-lg transition cursor-pointer flex flex-col justify-between group"
                  >
                    <div className="space-y-2">
                      <span className="text-[9px] font-mono bg-slate-100 text-[#5F8F97] py-0.5 px-2 rounded-md font-bold uppercase">
                        {rel.category}
                      </span>
                      <h5 className="font-display font-bold text-[13px] sm:text-sm text-slate-900 group-hover:text-peach transition-colors leading-snug">
                        {rel.title}
                      </h5>
                    </div>
                    
                    <span className="text-[10px] font-mono text-[#5F8F97] group-hover:underline block mt-3 text-right">
                      Read Walkthrough →
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================
          CREATOR BLOG SUBMISSION FORM MODAL
          ========================================================= */}
      <AnimatePresence>
        {showWriteModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-6 text-left shadow-2xl relative"
            >
              
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <PenToolIcon className="w-5 h-5 text-peach" />
                  <span className="font-display font-black text-lg text-slate-900">Publish Python Story</span>
                </div>
                <button
                  onClick={() => setShowWriteModal(false)}
                  className="text-slate-400 hover:text-slate-650 font-bold text-xs"
                >
                  ✕ Close
                </button>
              </div>

              {!currentUser.isLoggedIn ? (
                <div className="py-6 space-y-6 text-center">
                  <div className="w-12 h-12 bg-amber-50 rounded-full border border-amber-200 text-[#FF9B6A] flex items-center justify-center mx-auto shadow-sm">
                    <User className="w-6 h-6 text-peach" />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-display font-black text-lg text-slate-900">
                      Sign In Required
                    </h3>
                    <p className="text-slate-500 text-xs font-light max-w-sm mx-auto leading-relaxed">
                      Publishing educational articles, tips, or coding stories on the common student board requires a registered user connection. Join our community for free to get started!
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-left space-y-2.5">
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-teal mt-0.5 shrink-0 animate-pulse" />
                      <p className="text-slate-600 font-light text-[11px]"><strong className="font-semibold text-slate-800">Earn Course Milestone XP:</strong> Level up your builder rank and gain customized badges.</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#FF9B6A] mt-0.5 shrink-0" />
                      <p className="text-slate-600 font-light text-[11px]"><strong className="font-semibold text-slate-800">Custom Nickname & Bio:</strong> Showcase your tutorials under your unique name.</p>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowWriteModal(false)}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs rounded-xl transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowWriteModal(false);
                        if (setActivePage) setActivePage("login");
                      }}
                      className="px-5 py-2.5 bg-gradient-to-r from-peach to-[#F8854B] text-white font-semibold text-xs rounded-xl shadow transition hover:opacity-95 cursor-pointer flex items-center gap-1"
                    >
                      <span>Sign In or Sign Up Now</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handlePublishCustomArticle} className="space-y-4">
                
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">1. Article Title:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Drawing fractals in 20 lines of Python"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-[#5F8F97]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">2. Excerpt Subtitle:</label>
                  <input
                    type="text"
                    placeholder="e.g., Quick summary introducing recursive depth to beginners"
                    value={newExcerpt}
                    onChange={(e) => setNewExcerpt(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-[#5F8F97]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">3. Category:</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-[#5F8F97]"
                    >
                      <option value="Creative Coding">Creative Coding</option>
                      <option value="Tutorials">Tutorials</option>
                      <option value="Game Dev">Game Dev</option>
                      <option value="AI & Automation">AI & Automation</option>
                      <option value="Syntax">Syntax</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">4. Read Duration:</label>
                    <input
                      type="text"
                      placeholder="e.g., 5 min read"
                      value={newReadTime}
                      onChange={(e) => setNewReadTime(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-[#5F8F97]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">5. Tags (Comma separated):</label>
                  <input
                    type="text"
                    placeholder="e.g. Recursion, Art, Python3"
                    value={newTagsString}
                    onChange={(e) => setNewTagsString(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-[#5F8F97]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">6. Detailed Essay & Code Body:</label>
                  <textarea
                    required
                    rows={6}
                    placeholder="Write paragraphs or paste sample code block starting with ```python"
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-[#5F8F97] font-sans"
                  />
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-[10px] text-slate-500 leading-normal">
                  💡 <strong>Markdown hint:</strong> Start code segments with a block line containing <code>```python</code> to format automatically with copy buttons.
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowWriteModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-250 text-slate-600 text-xs rounded-xl transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-gradient-to-r from-peach to-[#F8854B] text-white font-mono text-xs font-bold uppercase leading-normal rounded-xl shadow transition hover:opacity-95 cursor-pointer"
                  >
                    Publish Publication Story
                  </button>
                </div>

              </form>
            )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

// Simple fallback icon helper to avoid missing import compilation bugs
function PenToolIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      {...props}
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275Z"/>
      <path d="m5 3 3 2.5L5 8"/>
      <path d="m19 17 3 2.5-3 2.5"/>
    </svg>
  );
}
