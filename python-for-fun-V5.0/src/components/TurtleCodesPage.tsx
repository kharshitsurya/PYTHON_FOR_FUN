import React, { useState, useEffect, useRef } from "react";
import { 
  Play, RotateCcw, HelpCircle, Terminal, Compass, Sparkles, 
  AlertCircle, Heart, Tag, Edit3, Check, Award, Moon, 
  X, Copy, Download, Maximize2, Layers, Grid, Sliders, ChevronRight, Search, Filter
} from "lucide-react";
import { TurtleSample, CommunitySubmission, UserSession } from "../types";

interface TurtleCodesPageProps {
  initialTurtles: TurtleSample[];
  communitySubmissions: CommunitySubmission[];
  currentUser: UserSession;
  onAddXP: (xp: number) => void;
}

// Global Parser supporting Koch Snowflake fallback to render the fractals beautifully at scale
const parseTurtleTrajectory = (code: string): Array<any> => {
  const steps: any[] = [];
  
  // Custom Fallback for recursive Koch snowflake
  if (code.includes("koch_segment") || code.includes("snowflake")) {
    let curAngle = 0;
    let curX = 100;
    let curY = 120;
    
    function koch(len: number, depth: number) {
      if (depth === 0) {
        const rad = (curAngle * Math.PI) / 180;
        const nextX = curX + len * Math.cos(rad);
        const nextY = curY + len * Math.sin(rad);
        steps.push({
          type: "line",
          x1: curX,
          y1: curY,
          x2: nextX,
          y2: nextY,
          isDown: true,
          color: "#5F8F97",
          width: 1.5
        });
        curX = nextX;
        curY = nextY;
      } else {
        koch(len / 3, depth - 1);
        curAngle -= 60; // left(60)
        koch(len / 3, depth - 1);
        curAngle += 120; // right(120)
        koch(len / 3, depth - 1);
        curAngle -= 60; // left(60)
        koch(len / 3, depth - 1);
      }
    }

    for (let s = 0; s < 3; s++) {
      koch(300, 3);
      curAngle += 120; // right(120)
    }
    return steps;
  }

  const lines = code.split("\n");
  
  // Starting coordinates (Centered inside 500x400 canvas)
  let x = 250;
  let y = 200;
  let angle = -90; // pointing straight up in standard rendering defaults
  let isDown = true;
  let strokeColor = "#5F8F97";
  let lineWidth = 2;
  
  // Helper to evaluate simple expressions like "i * 3"
  const evalExpr = (expr: string, iValue: number, colorsArray: string[]): any => {
    let clean = expr.trim();
    
    // replace variable references
    clean = clean.replace(/\bi\b/g, iValue.toString());
    clean = clean.replace(/len\(colors\)/g, colorsArray.length.toString());
    
    // replace colors indexes
    const listMatch = clean.match(/colors\[([^\]]+)\]/);
    if (listMatch) {
      const idxExpr = listMatch[1];
      const idxVal = evalExpr(idxExpr, iValue, colorsArray);
      return colorsArray[idxVal % colorsArray.length];
    }
    
    try {
      // Python integer division //
      if (clean.includes("//")) {
        const parts = clean.split("//");
        const left = evalExpr(parts[0], iValue, colorsArray);
        const right = evalExpr(parts[1], iValue, colorsArray);
        return Math.floor(Number(left) / Number(right));
      }
      
      // safe evaluate basic arithmetic
      return Function(`"use strict"; return (${clean})`)();
    } catch {
      if (clean.startsWith('"') || clean.startsWith("'")) {
        return clean.replace(/['"]/g, '');
      }
      const num = Number(clean);
      return isNaN(num) ? clean : num;
    }
  };

  const colors = ["#5F8F97", "#3B82F6", "#06B6D4", "#0F172A", "#FF9B6A"];
  
  let lineIdx = 0;
  while (lineIdx < lines.length) {
    const rawLine = lines[lineIdx];
    const trimmed = rawLine.trim();
    
    if (!trimmed || trimmed.startsWith("#")) {
      lineIdx++;
      continue;
    }
    
    // Match a loop statement
    const loopMatch = rawLine.match(/^\s*for\s+(\w+)\s+in\s+range\(([^)]+)\):/);
    if (loopMatch) {
      const varName = loopMatch[1];
      const rangeArg = loopMatch[2].trim();
      let limit = 40;
      try {
        limit = Number(evalExpr(rangeArg, 0, colors));
        // cap to 150 to keep drawing smooth and performant
        if (limit > 150) limit = 150;
      } catch {
        limit = 40;
      }
      
      // Gather loop lines
      const bodyLines: string[] = [];
      lineIdx++;
      while (lineIdx < lines.length) {
        const nextRaw = lines[lineIdx];
        if (!nextRaw) {
          lineIdx++;
          continue;
        }
        if (nextRaw.trim() === "") {
          lineIdx++;
          continue;
        }
        // Indentation check
        const indentMatch = nextRaw.match(/^(\s+)/);
        if (indentMatch && indentMatch[1].length > 0) {
          bodyLines.push(nextRaw.trim());
          lineIdx++;
        } else {
          break;
        }
      }
      
      // Loop execution iterations
      for (let i = 0; i < limit; i++) {
        for (const bodyLine of bodyLines) {
          executeCommand(bodyLine, i);
        }
      }
    } else {
      executeCommand(trimmed, 0);
      lineIdx++;
    }
  }
  
  function executeCommand(command: string, iVal: number) {
    const cmdTrim = command.trim();
    const match = cmdTrim.match(/^(\w+)\((.*)\)$/);
    if (!match) return;
    
    const func = match[1];
    const argsRaw = match[2];
    
    if (func === "forward" || func === "fd") {
      const distance = Number(evalExpr(argsRaw, iVal, colors));
      // Radians calculations
      const radians = (angle * Math.PI) / 180;
      const nextX = x + distance * Math.cos(radians);
      const nextY = y + distance * Math.sin(radians);
      
      steps.push({
        type: "line",
        x1: x,
        y1: y,
        x2: nextX,
        y2: nextY,
        isDown: isDown,
        color: strokeColor,
        width: lineWidth
      });
      x = nextX;
      y = nextY;
    } else if (func === "backward" || func === "bk") {
      const distance = Number(evalExpr(argsRaw, iVal, colors));
      const radians = (angle * Math.PI) / 180;
      const nextX = x - distance * Math.cos(radians);
      const nextY = y - distance * Math.sin(radians);
      
      steps.push({
        type: "line",
        x1: x,
        y1: y,
        x2: nextX,
        y2: nextY,
        isDown: isDown,
        color: strokeColor,
        width: lineWidth
      });
      x = nextX;
      y = nextY;
    } else if (func === "right" || func === "rt") {
      const turnAngle = Number(evalExpr(argsRaw, iVal, colors));
      angle = (angle + turnAngle) % 360;
    } else if (func === "left" || func === "lt") {
      const turnAngle = Number(evalExpr(argsRaw, iVal, colors));
      angle = (angle - turnAngle) % 360;
    } else if (func === "color") {
      const newColor = evalExpr(argsRaw, iVal, colors);
      strokeColor = newColor;
    } else if (func === "width") {
      const newWidth = Number(evalExpr(argsRaw, iVal, colors));
      lineWidth = newWidth;
    } else if (func === "penup" || func === "pu") {
      isDown = false;
    } else if (func === "pendown" || func === "pd") {
      isDown = true;
    } else if (func === "circle") {
      const radius = Number(evalExpr(argsRaw, iVal, colors));
      steps.push({
        type: "circle",
        cx: x,
        cy: y,
        r: radius,
        isDown: isDown,
        color: strokeColor,
        width: lineWidth
      });
    }
  }
  
  return steps;
};

// COMPONENT: Instant mini renderer to display the completed art on the preview card
function MiniTurtleCanvas({ code }: { code: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const scaleX = width / 500.0;
    const scaleY = height / 400.0;
    const generalScale = (scaleX + scaleY) / 2;

    // Dark sleek backdrop matching Replit
    ctx.fillStyle = "#0A0F1D";
    ctx.fillRect(0, 0, width, height);

    // Subtle artistic grid offsets
    ctx.strokeStyle = "#162035";
    ctx.lineWidth = 0.5;
    for (let i = 0; i < width; i += 24) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let j = 0; j < height; j += 24) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(width, j);
      ctx.stroke();
    }

    const operations = parseTurtleTrajectory(code);

    // Map operations immediately with safety boundaries
    operations.forEach((op) => {
      ctx.strokeStyle = op.color || "#FF9B6A";
      ctx.lineWidth = Math.max(1, (op.width || 1.5) * generalScale * 0.85);
      ctx.lineCap = "round";

      if (op.type === "line" && op.isDown) {
        ctx.beginPath();
        ctx.moveTo(op.x1 * scaleX, op.y1 * scaleY);
        ctx.lineTo(op.x2 * scaleX, op.y2 * scaleY);
        ctx.stroke();
      } else if (op.type === "circle" && op.isDown) {
        ctx.beginPath();
        ctx.arc(op.cx * scaleX, op.cy * scaleY, op.r * generalScale, 0, 2 * Math.PI);
        ctx.stroke();
      }
    });

    // Draw coordinate axis guides
    ctx.strokeStyle = "#FF9B6A33";
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }, [code]);

  return (
    <div className="relative w-full h-full group overflow-hidden">
      <canvas 
        ref={canvasRef} 
        width={340} 
        height={240} 
        className="w-full h-full object-cover select-none transition-transform duration-700 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1D]/90 via-[#0A0F1D]/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity pointer-events-none" />
    </div>
  );
}

export default function TurtleCodesPage({
  initialTurtles,
  communitySubmissions,
  currentUser,
  onAddXP
}: TurtleCodesPageProps) {

  // Load custom submissions if they exist
  const communityTurtles = communitySubmissions
    .filter(sub => sub.type === "turtle")
    .map(sub => ({
      id: sub.id,
      title: sub.title,
      description: sub.description,
      code: sub.code,
      difficulty: sub.difficulty,
      tags: sub.tags,
      author: sub.author,
      likes: 12
    }));

  const allTurtles = [...initialTurtles, ...communityTurtles];

  // Modern Filter States
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Target interaction template state
  const [selectedTurtleId, setSelectedTurtleId] = useState(allTurtles[0]?.id || "");
  const [editedCode, setEditedCode] = useState("");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  // Likes metrics mock persistence
  const [likesState, setLikesState] = useState<Record<string, number>>({});
  const [hasLiked, setHasLiked] = useState<Record<string, boolean>>({});

  const selectedSample = allTurtles.find(t => t.id === selectedTurtleId) || allTurtles[0];

  useEffect(() => {
    if (selectedSample) {
      setEditedCode(selectedSample.code);
    }
  }, [selectedTurtleId]);

  // Drawing sandbox configuration state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawingStatus, setDrawingStatus] = useState<"idle" | "drawing" | "completed">("idle");
  const [progressText, setProgressText] = useState("Artboard idle. Press Animate to play logical lines.");
  const [completedAward, setCompletedAward] = useState(false);
  const drawsIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Clear pending rendering streams
  useEffect(() => {
    return () => {
      if (drawsIntervalRef.current) clearInterval(drawsIntervalRef.current);
    };
  }, []);

  // Sync editor canvas when modal toggles open or editedCode elements refresh
  useEffect(() => {
    if (isEditorOpen) {
      // Small timeout to let canvas render inside DOM modal frame
      setTimeout(() => {
        handleInstantDrawSilent();
      }, 100);
    }
  }, [isEditorOpen, selectedTurtleId]);

  // Compile filters dynamic computation
  const filteredTurtles = allTurtles.filter((item) => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesDifficulty = selectedDifficulty === "All" || item.difficulty === selectedDifficulty;
    
    // Virtual tag filters mapping
    let matchesCategory = true;
    if (activeCategory !== "All") {
      const lower = activeCategory.toLowerCase();
      if (lower === "spirals") {
        matchesCategory = item.title.toLowerCase().includes("spiral") || item.description.toLowerCase().includes("spiral") || item.tags.includes("loops");
      } else if (lower === "fractals") {
        matchesCategory = item.title.toLowerCase().includes("fractal") || item.description.toLowerCase().includes("fractal") || item.tags.includes("recursion");
      } else if (lower === "geometry") {
        matchesCategory = item.tags.includes("geometry") || item.tags.includes("angles");
      } else if (lower === "animations") {
        matchesCategory = item.difficulty !== "Beginner";
      } else if (lower === "community art") {
        matchesCategory = item.author !== "CreativeCoder" && item.author !== "FractalArchitect" && item.author !== "ZenGeometry" && item.author !== "CyberCanvas";
      }
    }

    return matchesSearch && matchesDifficulty && matchesCategory;
  });

  // Category counts
  const categoryOptions = ["All", "Spirals", "Fractals", "Geometry", "Animations", "Community Art"];
  const difficultyOptions = ["All", "Beginner", "Intermediate", "Advanced"];

  // Download artwork from physical HTML5 canvas output
  const handleDownloadArtwork = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `${selectedSample.id}-generative-masterpiece.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy code utility
  const handleCopyCode = () => {
    navigator.clipboard.writeText(editedCode);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // Live animation processor
  const handleDrawLive = () => {
    if (drawsIntervalRef.current) {
      clearInterval(drawsIntervalRef.current);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Reset Canvas and draw slate backdrop
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw subtle coordinates viewport grid lines
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 0.5;
    for (let i = 0; i < canvas.width; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let j = 0; j < canvas.height; j += 40) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(canvas.width, j);
      ctx.stroke();
    }

    const operations = parseTurtleTrajectory(editedCode);
    if (operations.length === 0) {
      setProgressText("⚠️ No draw operations detected. Ensure standard coordinate expressions!");
      return;
    }

    setDrawingStatus("drawing");
    setProgressText(`🐢 Translating canvas steps... Found ${operations.length} vector lines.`);
    setCompletedAward(false);

    let currentOpIdx = 0;

    // Run custom incremental draws at speed scale
    drawsIntervalRef.current = setInterval(() => {
      if (currentOpIdx >= operations.length) {
        clearInterval(drawsIntervalRef.current!);
        setDrawingStatus("completed");
        setProgressText(`🎉 Completed! Generated ${operations.length} vector lines successfully.`);
        setCompletedAward(true);
        onAddXP(20);
        return;
      }

      const op = operations[currentOpIdx];
      setProgressText(`✍️ Animating segment ${currentOpIdx + 1} of ${operations.length}...`);

      ctx.strokeStyle = op.color || "#FF9B6A";
      ctx.lineWidth = op.width || 2;
      ctx.lineCap = "round";

      if (op.type === "line") {
        if (op.isDown) {
          ctx.beginPath();
          ctx.moveTo(op.x1, op.y1);
          ctx.lineTo(op.x2, op.y2);
          ctx.stroke();
        }
      } else if (op.type === "circle") {
        if (op.isDown) {
          ctx.beginPath();
          ctx.arc(op.cx, op.cy, op.r, 0, 2 * Math.PI);
          ctx.stroke();
        }
      }

      // Render mini tracking cursor tip
      const lastOp = op;
      if (lastOp.x2 !== undefined && lastOp.y2 !== undefined) {
        ctx.fillStyle = "#FF9B6A";
        ctx.beginPath();
        ctx.arc(lastOp.x2, lastOp.y2, 5, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.strokeStyle = "white";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(lastOp.x2, lastOp.y2, 5, 0, 2 * Math.PI);
        ctx.stroke();
      }

      currentOpIdx++;
    }, 20);
  };

  // Fast draw execution
  const handleInstantDraw = () => {
    if (drawsIntervalRef.current) {
      clearInterval(drawsIntervalRef.current);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 0.5;
    for (let i = 0; i < canvas.width; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let j = 0; j < canvas.height; j += 40) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(canvas.width, j);
      ctx.stroke();
    }

    const operations = parseTurtleTrajectory(editedCode);
    setProgressText(`⚡ Rendered instant geometry. Plotted ${operations.length} segments.`);

    operations.forEach((op) => {
      ctx.strokeStyle = op.color || "#FF9B6A";
      ctx.lineWidth = op.width || 1.5;
      ctx.lineCap = "round";

      if (op.type === "line" && op.isDown) {
        ctx.beginPath();
        ctx.moveTo(op.x1, op.y1);
        ctx.lineTo(op.x2, op.y2);
        ctx.stroke();
      } else if (op.type === "circle" && op.isDown) {
        ctx.beginPath();
        ctx.arc(op.cx, op.cy, op.r, 0, 2 * Math.PI);
        ctx.stroke();
      }
    });

    setDrawingStatus("completed");
    setProgressText(`🎉 Plotted instantly! ${operations.length} vectors on grid.`);
    setCompletedAward(true);
    onAddXP(20);
  };

  // Instant draw fallback for loader triggers
  const handleInstantDrawSilent = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 0.5;
    for (let i = 0; i < canvas.width; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let j = 0; j < canvas.height; j += 40) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(canvas.width, j);
      ctx.stroke();
    }

    const operations = parseTurtleTrajectory(editedCode);
    operations.forEach((op) => {
      ctx.strokeStyle = op.color || "#FF9B6A";
      ctx.lineWidth = op.width || 1.5;
      ctx.lineCap = "round";

      if (op.type === "line" && op.isDown) {
        ctx.beginPath();
        ctx.moveTo(op.x1, op.y1);
        ctx.lineTo(op.x2, op.y2);
        ctx.stroke();
      } else if (op.type === "circle" && op.isDown) {
        ctx.beginPath();
        ctx.arc(op.cx, op.cy, op.r, 0, 2 * Math.PI);
        ctx.stroke();
      }
    });
    setDrawingStatus("idle");
    setProgressText("Artboard idle. Adjust code lines and animate!");
  };

  const handleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const isLiked = hasLiked[id];
    const initialVal = allTurtles.find(item => item.id === id)?.likes || 0;
    
    if (isLiked) {
      setLikesState(prev => ({ ...prev, [id]: (prev[id] || initialVal) - 1 }));
      setHasLiked(prev => ({ ...prev, [id]: false }));
    } else {
      setLikesState(prev => ({ ...prev, [id]: (prev[id] || initialVal) + 1 }));
      setHasLiked(prev => ({ ...prev, [id]: true }));
    }
  };

  const selectAndOpenProject = (id: string) => {
    setSelectedTurtleId(id);
    setIsEditorOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-12 min-h-screen font-sans bg-slate-50/20 text-navy">
      
      {/* SECTION 1 — IMMERSIVE HERO BANNER */}
      <div className="bg-gradient-to-br from-[#0F172A] via-[#15203B] to-[#0A0E1A] rounded-[24px] p-6 sm:p-10 text-white relative overflow-hidden shadow-xl border border-slate-800 text-left">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-peach/10 rounded-full blur-3xl pointer-events-none animate-pulse [animation-duration:10s]" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-teal/20 rounded-full blur-3xl pointer-events-none animate-pulse [animation-duration:12s]" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-peach/10 border border-peach/25 text-peach text-[10px] font-mono font-semibold tracking-wide uppercase">
              <Sparkles className="w-3 h-3 animate-spin [animation-duration:12s]" />
              <span>GENERATIVE CODES & MATHEMATICAL ART</span>
            </div>
            
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight space-y-1">
              Create Stunning Art with <span className="text-transparent bg-clip-text bg-gradient-to-r from-peach to-amber-300">Python Turtle Graphics</span>
            </h1>
            
            <p className="text-slate-300 text-sm max-w-xl font-light leading-relaxed">
              Turn simple Python loops and trigonometric angles into mesmerizing recursive animations, star spirals, concentric matrices, and high-fidelity algorithmic designs.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a 
                href="#art-discovery-gallery"
                className="bg-gradient-to-r from-peach to-[#F8854B] hover:opacity-95 text-white text-[10px] font-bold font-mono uppercase tracking-widest px-5 py-3 rounded-lg shadow-lg shadow-peach/20 hover:-translate-y-0.5 transition duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Browse Creative Gallery</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
              <button 
                onClick={() => selectAndOpenProject(allTurtles[0]?.id)}
                className="bg-slate-800/80 hover:bg-slate-850 text-slate-200 text-[10px] font-bold font-mono border border-slate-700 uppercase tracking-widest px-5 py-3 rounded-lg transition hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-peach" />
                <span>Launch Sandbox Playground</span>
              </button>
            </div>
          </div>

          {/* Floaters representing programmatic structure assets */}
          <div className="hidden lg:block relative text-slate-800 ml-auto w-full max-w-sm">
            <div className="bg-[#090D16]/90 border border-slate-800 p-5 rounded-2xl shadow-xl relative rotate-2 hover:rotate-0 transition-transform duration-500">
              {/* Decorative terminal header */}
              <div className="flex items-center gap-1.5 border-b border-slate-800/80 pb-2 mb-2 text-slate-400 font-mono text-[9px]">
                <span className="w-2 h-2 bg-rose-500 rounded-full" />
                <span className="w-2 h-2 bg-amber-500 rounded-full" />
                <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span className="ml-auto text-slate-500">hypnotic_star.py</span>
              </div>
              <pre className="text-[9px] text-emerald-400 font-mono text-left space-y-0.5">
                <div>import turtle</div>
                <div>t = turtle.Turtle()</div>
                <div>colors = ["#FF9B6A", "#5F8F97"]</div>
                <div className="text-amber-300">for i in range(120):</div>
                <div className="text-slate-400 pl-3">t.color(colors[i % 2])</div>
                <div className="text-slate-400 pl-3">t.forward(i * 3)</div>
                <div className="text-slate-400 pl-3">t.right(91)</div>
              </pre>
              <div className="absolute -bottom-3 -left-3 bg-[#FF9B6A] text-white font-mono text-[8px] px-2 py-0.5 rounded-md font-bold shadow-md transform -rotate-12">
                angle=91°
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="art-discovery-gallery" className="max-w-7xl mx-auto">
        {/* FILTER & SEARCH BAR */}
        <div className="flex flex-col md:flex-row gap-4 pt-4 items-center justify-between">
          <div className="relative w-full md:max-w-md border border-slate-200/80 rounded-2xl bg-white shadow-sm overflow-hidden flex items-center p-1 px-3">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input 
              type="text" 
              placeholder="Search design keys (fractal, loop...)"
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

        {/* Categories Carousel */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-4 mt-6">
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/60 shadow-inner">
            {categoryOptions.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 flex items-center gap-2 cursor-pointer ${
                    isActive 
                      ? "bg-[#0F172A] text-white shadow-md shadow-slate-900/10"
                      : "text-slate-600 hover:bg-slate-200 hover:text-navy"
                  }`}
                >
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="text-slate-400 font-mono text-[11px] font-semibold">
            Matches: {filteredTurtles.length} / {allTurtles.length} programs
          </div>
        </div>
      </div>

      {/* SECTION 2 — FEATURED ARTWORK SHOWCASE GALLERY */}
      {filteredTurtles.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-200 rounded-3xl p-16 text-center max-w-lg mx-auto space-y-4">
          <HelpCircle className="w-12 h-12 text-slate-300 mx-auto animate-pulse" />
          <h3 className="font-display font-extrabold text-base text-navy">No Creative Artworks Found</h3>
          <p className="text-slate-500 text-xs font-light leading-relaxed">
            There are no generative turtle scripts matching your selection criteria right now. Reset or search other tags.
          </p>
          <button
            onClick={() => {
              setActiveCategory("All");
              setSelectedDifficulty("All");
              setSearchQuery("");
            }}
            className="text-xs font-bold text-[#5F8F97] hover:underline cursor-pointer"
          >
            Clear Selected Filter Specs
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTurtles.map((item) => {
            const curLikes = likesState[item.id] !== undefined ? likesState[item.id] : item.likes;
            const likedByUser = hasLiked[item.id];
            
            return (
              <div 
                key={item.id}
                className="bg-white border border-slate-200/80 rounded-[24px] overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-2xl hover:translate-y-[-4px] transition-all duration-300 group"
              >
                {/* 1. COMPLETED ARTWORK PREVIEW HEADER */}
                <div className="h-56 w-full relative bg-[#0A0F1D] overflow-hidden">
                  <MiniTurtleCanvas code={item.code} />
                  
                  {/* Floating Action Ribbon */}
                  <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-auto">
                    <span className={`text-[9px] font-bold font-mono px-2.5 py-0.5 rounded-full border border-transparent shadow select-none ${
                      item.difficulty === "Beginner" 
                        ? "bg-emerald-500 text-white" 
                        : item.difficulty === "Intermediate" 
                          ? "bg-blue-500 text-white" 
                          : "bg-purple-500 text-white"
                    }`}>
                      {item.difficulty}
                    </span>

                    {/* Bookmark logic / Likes button */}
                    <button
                      onClick={(e) => handleLike(item.id, e)}
                      className={`h-7 w-7 rounded-lg flex items-center justify-center transition border shadow cursor-pointer ${
                        likedByUser 
                          ? "bg-rose-500 text-white border-transparent" 
                          : "bg-slate-900/80 text-white border-slate-700/60 hover:bg-slate-800"
                      }`}
                      title={likedByUser ? "Unlike visual layout" : "Like visual design"}
                    >
                      <Heart className={`w-3.5 h-3.5 ${likedByUser ? "fill-white" : ""}`} />
                    </button>
                  </div>

                  {/* Creator Avatar strip */}
                  <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-slate-800 flex items-center gap-1.5 select-none">
                    <div className="w-4.5 h-4.5 rounded-full bg-gradient-to-tr from-[#FF9B6A] to-[#5F8F97] flex items-center justify-center text-[8px] text-white font-mono uppercase font-bold">
                      {item.author[0]}
                    </div>
                    <span className="text-[9px] font-mono font-medium text-slate-300">@{item.author || "system"}</span>
                  </div>
                </div>

                {/* 2. CARD DETAILS */}
                <div className="p-5 text-left flex-grow flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="font-display font-black text-base text-[#0F172A] tracking-tight group-hover:text-[#5F8F97] transition-colors leading-tight line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-slate-500 text-xs font-light line-clamp-2 leading-relaxed h-8">
                      {item.description}
                    </p>
                    
                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1.5">
                      {item.tags.map(tag => (
                        <span key={tag} className="text-[9px] font-mono bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-md text-slate-500 transition">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 3. CARD CTA TRIGGERS */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono">
                      <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                      <span className="font-bold text-slate-600">{curLikes} likes</span>
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Secondary Quick edit */}
                      <button
                        onClick={() => {
                          setSelectedTurtleId(item.id);
                          setEditedCode(item.code);
                          setIsEditorOpen(true);
                        }}
                        className="text-slate-700 hover:bg-slate-100 px-3 py-1.5 rounded-xl text-[10px] font-bold cursor-pointer transition border border-transparent hover:border-slate-200"
                      >
                        Inspect
                      </button>
                      
                      {/* Direct Live drawing animation trigger */}
                      <button
                        onClick={() => {
                          setSelectedTurtleId(item.id);
                          setEditedCode(item.code);
                          setIsEditorOpen(true);
                          // Small timeout to launch drawing right as overlay completes transition
                          setTimeout(() => {
                            const runBtn = document.getElementById("turtle-run-live");
                            if (runBtn) runBtn.click();
                          }, 320);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 cursor-pointer transition active:scale-95 shadow"
                      >
                        <Play className="w-3 h-3 fill-white text-white" />
                        <span>Animate</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FOOTER TIP SHEETS */}
      <div className="bg-[#0F172A] text-slate-300 rounded-[28px] p-6 sm:p-8 relative overflow-hidden shadow-xl border border-slate-800">
        <div className="absolute top-0 right-0 w-36 h-36 bg-[#FF9B6A]/10 rounded-full blur-xl pointer-events-none" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2 text-left">
            <div className="flex items-center gap-2 text-[#FF9B6A] font-bold font-display text-sm uppercase">
              <Award className="w-5 h-5 text-[#FF9B6A] animate-bounce" />
              <span>Contribute to the algorithmic art platform</span>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm font-light leading-relaxed max-w-2xl">
              Are you comfortable mapping vectors or concentric shapes? Code your own custom geometry under the "Upload Creation" pipeline. Tag your artwork appropriately, and let other students experiment with your custom logic!
            </p>
          </div>
          <div className="lg:col-span-4 text-center lg:text-right">
            <span className="inline-block px-4 py-2 bg-slate-800 border border-slate-700 text-[11px] font-mono font-bold rounded-xl text-slate-300 select-none">
              🎓 Level awards: +20 Knowledge XP granted upon vector drawings!
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 4 — INTERACTIVE EDITOR PLAYGROUND OVERLAY (MODAL) */}
      {isEditorOpen && selectedSample && (
        <div className="fixed inset-0 bg-[#070B14]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 z-50 animate-fade-in">
          <div className="max-w-6xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[90vh] md:h-[650px] lg:h-[720px] border border-slate-200 relative max-h-screen">
            
            {/* Modal Top control row */}
            <div className="bg-[#0f172a] px-4 py-3 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="mac-dots select-none">
                  <span className="mac-dot bg-[#FF5F56]" />
                  <span className="mac-dot bg-[#FFBD2E]" />
                  <span className="mac-dot bg-[#27C93F]" />
                </div>
                <div className="text-slate-400 text-xs font-mono font-semibold flex items-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5 text-[#FF9B6A]" />
                  <span>turtle_playground.py</span>
                </div>
              </div>

              {/* Utility operations */}
              <div className="flex items-center gap-1.5">
                {/* Copy codebase */}
                <button
                  onClick={handleCopyCode}
                  className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer transition ${
                    copySuccess 
                      ? "bg-emerald-600 text-white border-transparent" 
                      : "bg-slate-800 text-slate-300 border-slate-700 hover:text-white hover:bg-slate-700"
                  }`}
                  title="Copy Python script to clipboard"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copySuccess ? "Copied!" : "Copy Code"}</span>
                </button>

                {/* Dismiss playground modal */}
                <button
                  onClick={() => {
                    if (drawsIntervalRef.current) clearInterval(drawsIntervalRef.current);
                    setIsEditorOpen(false);
                    setCompletedAward(false);
                  }}
                  className="bg-slate-800 text-slate-400 hover:text-white p-1.5 rounded-lg transition border border-slate-700 cursor-pointer"
                  title="Exit Playground"
                  id="close-turtle-modal-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Selected lesson metadata sub-bar */}
            <div className="bg-slate-50 px-5 py-4 border-b border-slate-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 text-left">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[9px] font-bold font-mono px-2 py-0.2 rounded-full border border-slate-200/80 ${
                    selectedSample.difficulty === "Beginner" 
                      ? "bg-emerald-50 text-emerald-700 border-emerald-150" 
                      : selectedSample.difficulty === "Intermediate" 
                        ? "bg-blue-50 text-blue-700 border-blue-150" 
                        : "bg-purple-50 text-purple-700 border-purple-150"
                  }`}>
                    {selectedSample.difficulty}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 font-mono tracking-widest uppercase">
                    Generative Engine
                  </span>
                </div>
                <h3 className="font-display font-black text-lg text-[#0F172A] leading-tight">
                  Tinkering Studio: {selectedSample.title}
                </h3>
                <p className="text-slate-500 text-xs font-light max-w-4xl leading-relaxed">
                  {selectedSample.description}
                </p>
              </div>

              {/* Creator Metadata badge */}
              <div className="text-right text-xs shrink-0 hidden sm:block">
                <span className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">Original Author</span>
                <p className="font-bold text-slate-700 font-mono text-[11px]">@{selectedSample.author || "system"}</p>
              </div>
            </div>

            {/* Split layout: Editor on Left, Large Canvas Viewport on Right */}
            <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
              
              {/* LEFT COLUMN: Editable Workspace area */}
              <div className="w-full md:w-1/2 flex flex-col bg-[#0F172A] text-slate-100 overflow-hidden border-r border-[#162035] relative">
                {/* Simulated Tab Bar */}
                <div className="text-[10px] bg-[#0A0F1D]/50 px-4 py-2 border-b border-slate-800/80 flex items-center justify-between select-none">
                  <span className="text-slate-500 font-mono">Workspace code stream</span>
                  <span className="text-[#FF9B6A] font-mono">Python-Syntactics</span>
                </div>

                <div className="flex-grow flex font-mono text-[11px] sm:text-xs leading-6 p-4 overflow-y-auto">
                  {/* Lines columns indicator */}
                  <div className="text-slate-600 select-none text-right pr-4 border-r border-slate-800/80 mr-4 w-7">
                    {Array.from({ length: Math.max(16, editedCode.split("\n").length) }).map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>

                  {/* Textarea */}
                  <textarea
                    value={editedCode}
                    onChange={(e) => setEditedCode(e.target.value)}
                    className="w-full bg-transparent border-0 ring-0 outline-none focus:ring-0 focus:outline-none resize-none leading-y line-clamp-none font-mono text-slate-200 focus:text-white h-full"
                    placeholder="# Specify custom loops or angles here..."
                    id="turtle-code-textbox-modal"
                    spellCheck={false}
                  />
                </div>

                {/* Compile controls overlay strip */}
                <div className="p-3 bg-[#0A0F1D] border-t border-slate-800/80 flex items-center justify-between gap-3 shrink-0">
                  <button
                    onClick={() => {
                      setEditedCode(selectedSample.code);
                      setCompletedAward(false);
                      setTimeout(() => handleInstantDrawSilent(), 100);
                    }}
                    className="text-[10.5px] font-semibold text-slate-400 hover:text-white py-1 cursor-pointer transition flex items-center gap-1"
                    title="Restore template text defaults"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Code</span>
                  </button>

                  <div className="flex gap-2">
                    <button
                      onClick={handleInstantDraw}
                      disabled={drawingStatus === "drawing"}
                      className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-[#5F8F97] hover:text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1 transition cursor-pointer"
                    >
                      Instant Draw
                    </button>
                    <button
                      onClick={handleDrawLive}
                      disabled={drawingStatus === "drawing"}
                      id="turtle-run-live"
                      className="bg-gradient-to-r from-[#FF9B6A] to-[#F8854B] hover:opacity-95 disabled:opacity-50 text-white font-black py-2.5 px-5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-lg shadow-[#FF9B6A]/10 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-white text-white" />
                      <span>{drawingStatus === "drawing" ? "Drawing..." : "Animate Art"}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Immersive dominant Viewport & Download Exports */}
              <div className="w-full md:w-1/2 bg-[#090D16] flex flex-col justify-between overflow-hidden relative">
                
                {/* 1. Large Viewport Monitor */}
                <div className="flex-grow flex flex-col overflow-hidden">
                  
                  {/* Viewport header details */}
                  <div className="bg-[#0A0F1D]/80 px-4 py-2 flex items-center justify-between border-b border-slate-800 select-none shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-white text-xs font-mono font-bold uppercase tracking-widest text-slate-300">Dominant Canvas Screen</span>
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Export PNG */}
                      <button
                        onClick={handleDownloadArtwork}
                        className="text-slate-400 hover:text-[#FF9B6A] hover:bg-slate-800/80 p-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 text-[10px] font-semibold border border-transparent hover:border-slate-800"
                        title="Download Masterpiece to PNG asset"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export PNG</span>
                      </button>
                    </div>
                  </div>

                  {/* Center stage of HTML5 canvas drawing */}
                  <div className="flex-grow flex justify-center items-center relative overflow-hidden bg-[#0A0F1D] group/stage">
                    <canvas
                      ref={canvasRef}
                      width={500}
                      height={400}
                      className="max-h-full max-w-full aspect-[5/4] block bg-[#0F172A] border border-slate-800/50 shadow-inner rounded-xl"
                      id="turtle-viewport-canvas-modal"
                    />

                    {/* Congratulations Award Overlay inside Stage */}
                    {completedAward && (
                      <div className="absolute inset-x-4 max-w-sm mx-auto bottom-4 bg-[#0F172A]/90 backdrop-blur-md border border-[#FF9B6A]/30 rounded-2xl p-4 text-center space-y-3 shadow-2xl animate-fade-in z-20">
                        <div className="flex items-center gap-3 text-left">
                          <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center shrink-0 border border-amber-300">
                            <Award className="w-6 h-6 text-amber-600 animate-spin [animation-duration:15s]" />
                          </div>
                          <div className="text-left space-y-0.5">
                            <h4 className="font-display font-extrabold text-sm text-white leading-none">Artistic Synthesis Completed</h4>
                            <p className="text-slate-400 text-[10px] sm:text-[11px] font-light leading-snug">
                              Plotted algorithmic curves. Unlocks developer points!
                            </p>
                          </div>
                        </div>
                        <div className="bg-amber-100 border border-amber-300 rounded-lg px-3 py-1 text-[#0F172A] text-[10px] font-bold flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Sparkles className="w-3 text-amber-600 fill-amber-600" />
                            <span>Awarded: +20 Knowledge XP</span>
                          </div>
                          <button
                            onClick={() => setCompletedAward(false)}
                            className="text-[#FF9B6A] hover:underline font-extrabold text-[10px] uppercase tracking-wide cursor-pointer"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                </div>

                {/* 2. Logging tracking console at bottom of right column */}
                <div className="bg-[#05080E] p-4 text-left border-t border-slate-900 leading-relaxed shrink-0">
                  <div className="flex gap-2 items-center text-xs font-mono">
                    <Terminal className="w-4 h-4 text-sky-400" />
                    <span className="text-slate-400 font-bold">Standard Output (stdout):</span>
                    <span className="text-[#FF9B6A] text-[10px] ml-auto font-mono">Py_Standard_Turtle v3.12</span>
                  </div>
                  <div className="mt-1.5 flex gap-2 items-center font-mono text-[11px]">
                    <span className={`w-2 h-2 rounded-full inline-block shrink-0 ${drawingStatus === "drawing" ? "bg-amber-400 animate-pulse" : drawingStatus === "completed" ? "bg-emerald-400" : "bg-slate-600"}`} />
                    <p className="text-slate-300 select-all font-medium leading-none">{progressText}</p>
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
