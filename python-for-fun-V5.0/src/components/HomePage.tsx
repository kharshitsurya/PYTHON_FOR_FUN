import { 
  BookOpen, 
  Sparkles, 
  Terminal, 
  Code2, 
  Play, 
  ChevronRight, 
  GraduationCap, 
  Map, 
  Users, 
  ArrowUpRight, 
  CheckCircle2, 
  Compass, 
  Flame, 
  Clock, 
  FolderGit2, 
  BookOpenText, 
  Heart, 
  PenTool
} from "lucide-react";
import { motion } from "motion/react";
import { PythonCodeExample, TurtleSample, ProjectItem, CommunitySubmission, BlogArticle } from "../types";

interface HomePageProps {
  onNavigate: (page: string) => void;
  featuredCodes: PythonCodeExample[];
  featuredTurtles: TurtleSample[];
  featuredProjects: ProjectItem[];
  communitySubmissions: CommunitySubmission[];
  blogs?: BlogArticle[];
}

export default function HomePage({
  onNavigate,
  featuredCodes,
  featuredTurtles,
  featuredProjects,
  communitySubmissions,
  blogs = []
}: HomePageProps) {
  
  // Human-friendly, beginner-friendly roadmap milestones
  const roadmapSteps = [
    {
      step: "01",
      title: "Foundations First",
      topic: "Variables & Logic",
      desc: "Learn how programs remember details. Create simple decision pathways to build interactive stories.",
      accent: "#5F8F97",
      bg: "bg-teal/5"
    },
    {
      step: "02",
      title: "Playful repetition",
      topic: "Loops & Spirals",
      desc: "Command the computer to repeat boring steps instantly. Create custom repeating patterns effortlessly.",
      accent: "#FF9B6A",
      bg: "bg-peach/5"
    },
    {
      step: "03",
      title: "Turtle Artistry",
      topic: "Creative Drawing",
      desc: "Direct a colorful pixel-pen. Use loops and simple angles to sketch geometric shapes and spirals.",
      accent: "#0F172A",
      bg: "bg-slate-50"
    },
    {
      step: "04",
      title: "Smart Functions",
      topic: "Reusable Blueprints",
      desc: "Package your code lists into small, named actions. Write clean, modular, and professional programs.",
      accent: "#5F8F97",
      bg: "bg-teal/5"
    },
    {
      step: "05",
      title: "Real Mini-Games",
      topic: "Interactive Programs",
      desc: "Combine everything to publish complete interactive games, story adventures, and beautiful art portfolios.",
      accent: "#FF9B6A",
      bg: "bg-peach/5"
    }
  ];

  return (
    <div className="space-y-0 min-h-screen bg-bg-light transition-all duration-300">
      
      {/* ------------------ 1. HERO SECTION ------------------ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white pt-16 pb-24 border-b border-slate-100">
        
        {/* Abstract background ambient elements with elegant parallax floating loops */}
        <motion.div 
          animate={{
            x: [0, 15, -10, 0],
            y: [0, -20, 15, 0],
            scale: [1, 1.05, 0.95, 1],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-20 left-10 w-72 h-72 bg-teal/5 rounded-full filter blur-3xl -z-10"
        ></motion.div>
        <motion.div 
          animate={{
            x: [0, -20, 20, 0],
            y: [0, 15, -25, 0],
            scale: [1, 0.95, 1.05, 1],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute bottom-10 right-10 w-96 h-96 bg-peach/5 rounded-full filter blur-3xl -z-10"
        ></motion.div>

        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column Content */}
            <motion.div 
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.12
                  }
                }
              }}
              className="lg:col-span-6 space-y-6"
            >
              <motion.div 
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
                }}
                className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 rounded-full border border-amber-100 text-xs font-bold text-navy shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-pulse" />
                <span>Your interactive gateway to Python coding is Active!</span>
              </motion.div>
              
              <motion.h1 
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
                }}
                className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl text-navy leading-[1.1] tracking-tight"
              >
                Learn Python <br />
                Through <span className="text-teal relative inline-block z-10">
                  Creativity
                  <span className="absolute bottom-1 left-0 w-full h-[6px] bg-peach/40 rounded z-0"></span>
                </span>
              </motion.h1>
              
              <motion.p 
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
                }}
                className="text-base sm:text-lg text-slate-650 leading-relaxed max-w-xl"
              >
                Swap dry spreadsheets for beautiful, responsive art and games. Learn Python the creative way—hands-on, visual, and instantly fun. Friendly for absolute beginners!
              </motion.p>

              {/* Enhanced Action Buttons with target scroll and navigation */}
              <motion.div 
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
                }}
                className="flex flex-wrap gap-4 pt-2"
              >
                <button
                  onClick={() => {
                    const el = document.getElementById("featured-categories-section");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="sketch-button-teal text-base py-3.5 px-7 cursor-pointer flex items-center gap-2.5 group shadow-[0_4px_14px_rgba(95,143,151,0.3)] hover:scale-[1.03] transition-all"
                  id="hero-cta-explore"
                >
                  <Compass className="w-5 h-5 group-hover:rotate-45 transition-transform duration-300" />
                  <span>Explore Playground</span>
                </button>
                <button
                  onClick={() => onNavigate("upload")}
                  className="sketch-button-secondary text-base py-3.5 px-7 cursor-pointer flex items-center gap-2.5 hover:border-peach hover:text-peach"
                  id="hero-cta-publish"
                >
                  <PenTool className="w-5 h-5 text-peach" />
                  <span>Publish Your Creation</span>
                </button>
              </motion.div>

              <motion.div 
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1, transition: { duration: 0.5 } }
                }}
                className="flex flex-wrap items-center gap-6 pt-4 text-xs font-semibold text-slate-500"
              >
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal animate-pulse" /> No installation required
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal" /> Interactive console & canvas
                </span>
              </motion.div>
            </motion.div>            {/* Right Column: Code preview editor visual as requested */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.96, x: 15 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -6, scale: 1.005, transition: { duration: 0.3, ease: "easeOut" } }}
              className="lg:col-span-6 relative"
            >
              <div className="absolute -top-6 -left-6 w-full h-full border border-dashed border-slate-200 rounded-3xl -z-10 bg-slate-50/50"></div>
              
              <div className="w-full p-6 bg-[#0F172A] text-slate-100 rounded-2xl overflow-hidden font-mono text-xs shadow-2xl relative border border-slate-800">
                
                {/* Window control header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3 shrink-0">
                  <div className="flex gap-1.5">
                    <span className="w-3 h-3 bg-[#FF5F56] rounded-full inline-block" />
                    <span className="w-3 h-3 bg-[#FFBD2E] rounded-full inline-block" />
                    <span className="w-3 h-3 bg-[#27C93F] rounded-full inline-block" />
                  </div>
                  <span className="text-[10px] text-slate-400 font-sans font-bold">creative_canvas.py</span>
                  <div className="px-2 py-0.5 bg-slate-800 text-[10px] rounded border border-slate-700 text-teal">
                    Active: py3
                  </div>
                </div>
     
                {/* Simulated python program code */}
                <div className="space-y-1.5 select-none leading-relaxed text-slate-300">
                  <p><span className="text-[#5F8F97]">import</span> turtle <span className="text-[#5F8F97]">as</span> t</p>
                  <p><span className="text-[#5F8F97]">import</span> math</p>
                  <p className="text-slate-500 mt-2"># Set up a beautiful workspace</p>
                  <p>t.speed(<span className="text-orange-300">10</span>)</p>
                  <p>t.color(<span className="text-orange-300">"#FF9B6A"</span>)</p>
                  <p>t.width(<span className="text-orange-300">3</span>)</p>
                  <p className="text-[#5F8F97] mt-2">for <span className="text-white">i</span> in <span className="text-emerald-400">range</span>(<span className="text-orange-300">36</span>):</p>
                  <p className="pl-4">t.forward(i * <span className="text-orange-300">4</span>)</p>
                  <p className="pl-4">t.left(<span className="text-orange-300">170</span>)</p>
                  <p className="pl-4 text-[#5F8F97]">if <span className="text-white">i % 2 == 0</span>:</p>
                  <p className="pl-8">t.color(<span className="text-orange-300">"#5F8F97"</span>)</p>
                </div>
     
                {/* Interactive Simulated trigger buttons */}
                <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-slate-400 font-sans text-[11.5px]">Click below to start playing with Turtle code:</span>
                  <button
                    onClick={() => onNavigate("turtle")}
                    className="bg-[#FF9B6A] hover:bg-[#F8854B] text-white px-4 py-2.5 rounded-xl font-sans font-semibold text-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer shadow-md"
                    id="hero-preview-run"
                  >
                    <Play className="w-3.5 h-3.5 fill-white text-white" />
                    Run Turtle Code
                  </button>
                </div>
              </div>
              
              <motion.div 
                animate={{
                  y: [0, -6, 0],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute -bottom-6 -right-4 bg-white border border-slate-150 text-[#0F172A] p-3.5 rounded-xl shadow-xl text-xs font-bold font-sans flex items-center gap-2 max-w-xs"
              >
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block animate-ping"></span>
                <span>Watch your code come to life instantly!</span>
              </motion.div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ------------------ 2. MISSION & VISION SECTION ------------------ */}
      <section className="bg-white py-24 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left descriptive column */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="lg:col-span-5 space-y-6"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-full border border-amber-200 text-xs font-bold text-amber-800">
                <Compass className="w-3.5 h-3.5 text-amber-500" />
                <span>Our Philosophy</span>
              </div>
              
              <h2 className="font-display font-extrabold text-3xl md:text-4xl text-navy leading-tight">
                A welcoming, creative space to learn Python.
              </h2>
              
              <p className="text-slate-600 text-sm leading-relaxed font-light">
                Coding shouldn't be about intimidating equations or dry spreadsheets. It's about bringing your imagination to life. We built <strong>Python for Fun</strong> to make programming feel like creative painting—dynamic, playful, and immediately rewarding for everyone.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-teal/10 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-teal" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-navy">Interactive Real-Time Canvas</h4>
                    <p className="text-slate-500 text-xs text-left">Adjust lines and coordinates on the fly to see instant visual changes.</p>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-peach/10 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-peach" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-navy">Beginner-Friendly Environment</h4>
                    <p className="text-slate-500 text-xs text-left">Publish your code templates, spiral graphics, or tips on a shared dashboard.</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right split-card display representing Mission & Vision */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Mission Card */}
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
                whileHover={{ y: -6, borderColor: "#5F8F97", transition: { duration: 0.2 } }}
                className="border border-slate-150 rounded-3xl p-8 bg-gradient-to-br from-slate-50 to-white transition duration-300 relative group overflow-hidden shadow-sm"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-teal/5 rounded-full -mr-8 -mt-8 group-hover:scale-125 transition-transform duration-500"></div>
                
                <div className="w-12 h-12 bg-teal text-white rounded-2xl flex items-center justify-center mb-6 shadow-md shadow-teal/10">
                  <Flame className="w-6 h-6" />
                </div>
                
                <h3 className="font-display font-extrabold text-lg text-navy mb-3">Our Mission</h3>
                <p className="text-slate-650 text-xs font-light leading-relaxed text-left">
                  To replace boring drills with visual play. We turn abstract coding logic into colorful geometric art, text-based adventures, and simple friendly sandboxes.
                </p>
              </motion.div>

              {/* Vision Card */}
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                whileHover={{ y: -6, borderColor: "#FF9B6A", transition: { duration: 0.2 } }}
                className="border border-slate-150 rounded-3xl p-8 bg-gradient-to-br from-slate-50 to-white transition duration-300 relative group overflow-hidden shadow-sm"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-peach/5 rounded-full -mr-8 -mt-8 group-hover:scale-125 transition-transform duration-500"></div>
                
                <div className="w-12 h-12 bg-[#FF9B6A] text-white rounded-2xl flex items-center justify-center mb-6 shadow-md shadow-peach/10">
                  <Users className="w-6 h-6" />
                </div>
                
                <h3 className="font-display font-extrabold text-lg text-navy mb-3">Our Vision</h3>
                <p className="text-slate-650 text-xs font-light leading-relaxed text-left">
                  To host a supportive, shared space where creators of all backgrounds can experiment, learn, and grow together while showing off their coding milestones.
                </p>
              </motion.div>

            </div>

          </div>
        </div>
      </section>

      {/* HUB HEADER FOR CONTENT - Separated and polished background */}
      <div id="featured-categories-section" className="bg-[#F8FAFC]/60 border-b border-t border-slate-100">
        
        {/* Hub Title */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98, y: 15 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-7xl mx-auto px-4 md:px-8 pt-20 pb-4 text-center"
        >
          <span className="text-xs font-mono font-bold tracking-widest text-teal uppercase inline-block mb-2">
            Interactive Playgrounds
          </span>
          <h2 className="font-display font-extrabold text-3xl md:text-5xl text-navy">
            Explore Creative Coding Channels
          </h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto mt-2 font-light">
            Discover dedicated spaces designed for visual art, hands-on scripting challenges, and collaborative learning.
          </p>
        </motion.div>

        {/* ------------------ 3. FEATURED PYTHON CODES SECTION ------------------ */}
        <section className="max-w-7xl mx-auto px-4 md:px-8 py-16 scroll-mt-6 border-none">
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-10"
          >
            <div className="space-y-2 text-left bg-transparent">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-teal/10 rounded-full text-xs font-bold text-teal">
                <Code2 className="w-3.5 h-3.5" />
                <span>Basics First &bull; Python Snippets</span>
              </div>
              <h3 className="font-display font-extrabold text-2xl md:text-3xl text-navy">
                Warm-Up Challenges
              </h3>
              <p className="text-slate-500 text-xs">
                Try out these simple Python scripts. Open them in our debugger with a single click to see your decisions shape the outcome!
              </p>
            </div>
            <button
              onClick={() => onNavigate("python")}
              className="group font-display font-bold text-sm text-teal hover:text-navy transition flex items-center gap-1 cursor-pointer hover:underline"
              id="featured-codes-show-all"
            >
              <span>View All Python Codes</span>
              <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition duration-150" />
            </button>
          </motion.div>

          {/* Cards styled with mini terminal vignettes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredCodes.slice(0, 3).map((snippet, idx) => (
              <motion.div 
                key={snippet.id} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: idx * 0.1, ease: "easeOut" }}
                whileHover={{ y: -6, scale: 1.01, transition: { duration: 0.25 } }}
                className="sketch-card p-6 flex flex-col justify-between overflow-hidden group bg-white border border-slate-200"
              >
                <div className="space-y-4">
                  
                  {/* Status, Tag and Level */}
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-1 text-[11px] font-semibold rounded-full border border-slate-100 shadow-sm ${
                      snippet.difficulty === "Beginner" 
                        ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                        : snippet.difficulty === "Intermediate" 
                          ? "bg-blue-50 text-blue-700 border-blue-100" 
                          : "bg-purple-50 text-purple-700 border-purple-100"
                    }`}>
                      {snippet.difficulty}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 font-bold tracking-wide uppercase bg-slate-100 px-2 py-0.5 rounded">
                      {snippet.category}
                    </span>
                  </div>

                  {/* Terminal preview wrapper */}
                  <div className="bg-[#0F172A] rounded-xl p-3.5 text-slate-300 font-mono text-[11px] leading-relaxed relative border border-slate-800">
                    <div className="absolute top-2 right-2 flex gap-1">
                      <span className="w-1.5 h-1.5 bg-red-400 rounded-full"></span>
                      <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full"></span>
                      <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
                    </div>
                    <p className="text-teal text-[10px] mb-1"># sample code preview</p>
                    <p className="line-clamp-2 text-slate-400 font-light">{snippet.code || "print('Welcome!')"}</p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-display font-extrabold text-base text-navy leading-snug group-hover:text-teal transition-colors text-left">
                      {snippet.title}
                    </h4>
                    <p className="text-slate-600 text-xs font-light leading-relaxed line-clamp-3 text-left">
                      {snippet.description}
                    </p>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="mt-6 pt-4 border-t border-slate-100 space-y-4">
                  <div className="flex flex-wrap gap-1">
                    {snippet.tags.map(t => (
                      <span key={t} className="px-2 py-0.5 bg-slate-50 border border-slate-200 text-slate-500 rounded font-mono text-[9px]">
                        #{t}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">By <strong className="font-semibold text-navy">{snippet.author}</strong></span>
                    <button
                      onClick={() => onNavigate("python")}
                      className="bg-teal text-white hover:bg-cyan-800 text-[11.5px] font-bold px-3 py-1.5 rounded-lg active:translate-y-px transition cursor-pointer shadow-sm"
                      id={`featured-code-run-${snippet.id}`}
                    >
                      Run Code
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

        </section>

        {/* ------------------ 4. FEATURED TURTLE ART SECTION ------------------ */}
        <section className="bg-gradient-to-b from-white via-slate-50/50 to-white py-24 scroll-mt-6 border-t border-b border-slate-150 relative overflow-hidden">
          {/* Elegant ambient radial glows matching the SaaS palette with continuous floating loops */}
          <motion.div 
            animate={{
              x: [0, 20, -10, 0],
              y: [0, -15, 20, 0],
            }}
            transition={{
              duration: 14,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#FF9B6A]/10 rounded-full blur-[100px] pointer-events-none -z-10"
          ></motion.div>
          <motion.div 
            animate={{
              x: [0, -15, 10, 0],
              y: [0, 20, -15, 0],
            }}
            transition={{
              duration: 16,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#5F8F97]/10 rounded-full blur-[100px] pointer-events-none -z-10"
          ></motion.div>

          <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
            
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-12"
            >
              <div className="space-y-2 text-left bg-transparent">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FF9B6A]/10 rounded-full text-xs font-bold text-[#FF9B6A] border border-[#FF9B6A]/25">
                  <PenTool className="w-3.5 h-3.5 text-[#FF9B6A]" />
                  <span>Visual Magic &bull; Creative Turtle Art</span>
                </div>
                <h3 className="font-display font-extrabold text-2xl md:text-3xl text-navy">
                  Generative Art Gallery
                </h3>
                <p className="text-slate-500 text-xs max-w-xl">
                  Swap abstract syntax for gorgeous spirals, symmetric mandalas, and colorful patterns. Write a few lines of code to paint beautiful geometry live.
                </p>
              </div>
              <button
                onClick={() => onNavigate("turtle")}
                className="group font-display font-bold text-sm text-teal hover:text-navy transition flex items-center gap-1 cursor-pointer hover:underline"
                id="featured-turtles-show-all"
              >
                <span>Explore Interactive Canvas</span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition duration-150" />
              </button>
            </motion.div>

            {/* Visual Curious Gallery Layout representing curated generative art showcase */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredTurtles.slice(0, 3).map((turtle, index) => {
                const colors = ["#FF9B6A", "#5F8F97", "#FFBD2E"];
                const pickColor = colors[index % colors.length];
                return (
                  <motion.div 
                    key={turtle.id}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="sketch-card p-6 flex flex-col justify-between hover:scale-[1.01] hover:-translate-y-1 transition duration-300 overflow-hidden group bg-white border border-slate-200"
                  >
                    <div>
                      {/* Elegant gallery-framed preview box */}
                      <div className="h-48 w-full bg-slate-50 rounded-2xl relative flex items-center justify-center overflow-hidden border border-slate-100 mb-5 shadow-sm group-hover:shadow transition duration-350">
                        {/* Soft ambient pastel glow behind the art */}
                        <div 
                          className="absolute w-36 h-36 rounded-full blur-3xl opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-500" 
                          style={{ backgroundColor: pickColor }}
                        ></div>
                        
                        {/* Artfully plotted geometric illustration (mathematical elegant curves / spirals) */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-4">
                          <svg 
                            viewBox="0 0 100 100" 
                            className="w-28 h-28 opacity-85 transform group-hover:rotate-45 group-hover:scale-[1.05] transition-all duration-[6s] ease-out"
                          >
                            <g stroke={pickColor} strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                              {index === 0 && (
                                // Geometric spiral / mandala
                                <>
                                  {[...Array(10)].map((_, i) => (
                                    <circle 
                                      key={i} 
                                      cx="50" 
                                      cy="50" 
                                      r={12 + i * 3} 
                                      strokeDasharray="4, 2"
                                      className="origin-center"
                                      style={{ 
                                        transformOrigin: '50px 50px',
                                        transform: `rotate(${i * 15}deg)`
                                      }} 
                                    />
                                  ))}
                                </>
                              )}
                              {index === 1 && (
                                // Mathematical rosette/rhodonea curve
                                <>
                                  {[...Array(8)].map((_, i) => (
                                    <rect 
                                      key={i} 
                                      x="25" 
                                      y="25" 
                                      width="50" 
                                      height="50" 
                                      rx={i * 2}
                                      style={{ 
                                        transform: `rotate(${i * 22.5}deg)`,
                                        transformOrigin: '50px 50px',
                                      }} 
                                    />
                                  ))}
                                </>
                              )}
                              {index >= 2 && (
                                // Golden ratio flower / spiral segments
                                <>
                                  {[...Array(14)].map((_, i) => {
                                    const angle = (i * 137.5 * Math.PI) / 180;
                                    const r = 2.6 * Math.sqrt(i);
                                    const cx = 50 + r * Math.cos(angle);
                                    const cy = 50 + r * Math.sin(angle);
                                    return (
                                      <circle 
                                        key={i} 
                                        cx={cx} 
                                        cy={cy} 
                                        r={1.2 + i * 0.15} 
                                        fill={pickColor}
                                        fillOpacity={0.12 + (i * 0.05)}
                                      />
                                    );
                                  })}
                                </>
                              )}
                            </g>
                          </svg>
                        </div>

                        {/* Small elegant minimalist frame metadata */}
                        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/95 border border-slate-100 shadow-sm backdrop-blur-xs">
                          <Terminal className="w-3 h-3 text-slate-500" />
                          <span className="text-[9px] text-slate-650 font-mono font-bold">active_turtle.py</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className={`px-2.5 py-1 text-[11px] font-semibold rounded-full border border-slate-100 shadow-sm ${
                            turtle.difficulty === "Beginner" 
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                              : "bg-blue-50 text-blue-700 border-blue-100"
                          }`}>
                            {turtle.difficulty}
                          </span>
                          <span className="text-xs text-peach font-extrabold flex items-center gap-1">
                            <Heart className="w-3.5 h-3.5 fill-peach text-peach" /> {turtle.likes} Likes
                          </span>
                        </div>
                        
                        <div>
                          <h4 className="font-display font-extrabold text-base text-navy text-left leading-normal group-hover:text-teal transition-colors">
                            {turtle.title}
                          </h4>
                          <p className="text-slate-600 text-xs font-light line-clamp-2 mt-1.5 text-left leading-relaxed">
                            {turtle.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">By <strong className="text-navy font-semibold">{turtle.author}</strong></span>
                      <button
                        onClick={() => onNavigate("turtle")}
                        className="font-bold text-xs text-peach hover:text-navy transition cursor-pointer flex items-center gap-1 hover:underline"
                        id={`featured-turtle-run-${turtle.id}`}
                      >
                        <span>Draw Live</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

          </div>
        </section>

        {/* ------------------ 5. FEATURED PROJECTS SECTION ------------------ */}
        <section className="bg-white py-24 scroll-mt-6 border-b border-slate-150">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-10"
            >
              <div className="space-y-2 text-left bg-transparent">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-100 rounded-full text-xs font-bold text-amber-900">
                  <FolderGit2 className="w-3.5 h-3.5 animate-pulse" />
                  <span>Real Creations &bull; Project Blueprints</span>
                </div>
                <h3 className="font-display font-extrabold text-2xl md:text-3xl text-navy">
                  Inspiring Mini-Projects
                </h3>
                <p className="text-slate-500 text-xs">
                  Discover step-by-step scripts to construct games, password generators, and simple interactive programs.
                </p>
              </div>
              <button
                onClick={() => onNavigate("projects")}
                className="group font-display font-bold text-sm text-teal hover:text-navy transition flex items-center gap-1 cursor-pointer hover:underline"
                id="featured-projects-show-all"
              >
                <span>View All Projects</span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition duration-150" />
              </button>
            </motion.div>

            {/* Modular cards representing full blueprints with elegant motion stagger and scale */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredProjects.slice(0, 3).map((item, idx) => (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5, delay: idx * 0.1, ease: "easeOut" }}
                  whileHover={{ y: -6, scale: 1.01, transition: { duration: 0.25 } }}
                  className="bg-slate-50/50 hover:bg-white border border-slate-200 hover:border-teal p-6 rounded-2xl group flex flex-col justify-between hover:shadow-md"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold font-mono px-2 py-0.5 bg-white border border-slate-200 rounded-full text-slate-500 uppercase">
                        {item.difficulty}
                      </span>
                      <span className="text-xs text-teal font-extrabold font-mono bg-teal/5 px-2 py-0.5 rounded-full">
                        {item.tags[0] || "Python"}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h4 className="font-display font-extrabold text-base text-navy group-hover:text-teal transition-colors text-left">
                        {item.title}
                      </h4>
                      <p className="text-slate-650 text-xs font-light leading-relaxed line-clamp-3 text-left">
                        {item.description}
                      </p>
                    </div>

                    {/* Features block */}
                    <div className="space-y-1.5 pt-1 text-left">
                      <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wide">Key Ingredients:</p>
                      <ul className="space-y-1">
                        {item.features.slice(0, 2).map((feat, i) => (
                          <li key={i} className="text-[11px] text-slate-500 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-peach rounded-full shrink-0"></span>
                            <span className="truncate">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs pt-4 mt-6 border-t border-slate-100">
                    <span className="text-[11px] text-slate-400">By <strong className="font-semibold text-navy">{item.author}</strong></span>
                    <button
                      onClick={() => onNavigate("projects")}
                      className="font-bold text-teal hover:text-navy flex items-center gap-0.5 cursor-pointer hover:scale-102 transition"
                      id={`featured-project-view-${item.id}`}
                    >
                      <span>View Blueprint</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

          </div>
        </section>

        {/* ------------------ 6. FEATURED BLOGS SECTION ------------------ */}
        <section className="bg-[#F8FAFC]/70 py-24 scroll-mt-6 border-b border-slate-150">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-10"
            >
              <div className="space-y-2 text-left bg-transparent">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-violet-100 rounded-full text-xs font-bold text-violet-800 border border-violet-200">
                  <BookOpenText className="w-3.5 h-3.5 text-violet-600" />
                  <span>Share the Knowledge &bull; Student Stories</span>
                </div>
                <h3 className="font-display font-extrabold text-2xl md:text-3xl text-navy">
                  Insights & Tutorials
                </h3>
                <p className="text-slate-500 text-xs text-left">
                  Learn extra coding tips, beginner guides, and creative stories shared directly by our community learners.
                </p>
              </div>
              <button
                onClick={() => onNavigate("blogs")}
                className="group font-display font-bold text-sm text-[#FF9B6A] hover:text-navy transition flex items-center gap-1 cursor-pointer hover:underline"
                id="featured-blogs-show-all"
              >
                <span>Read More Stories</span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition duration-150" />
              </button>
            </motion.div>

            {/* Blog Posts curated list */}
            {blogs.length === 0 ? (
              <div className="text-center p-8 border border-dashed border-slate-300 rounded-2xl bg-white max-w-lg mx-auto">
                <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-xs text-slate-500 font-light">No articles compiled yet in the space.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {blogs.slice(0, 3).map((article, idx) => (
                  <motion.div 
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.5, delay: idx * 0.1, ease: "easeOut" }}
                    whileHover={{ y: -6, scale: 1.01, transition: { duration: 0.25 } }}
                    className="sketch-card p-6 flex flex-col justify-between overflow-hidden group bg-white border border-slate-200"
                  >
                    <div className="space-y-4">
                      
                      {/* Image Thumbnail placeholder using the article's color */}
                      <div className="h-40 w-full rounded-xl relative flex items-center justify-center overflow-hidden border border-slate-200 mb-2 bg-gradient-to-br from-slate-100 to-slate-200 shadow-inner">
                        <div className="absolute inset-0 opacity-10 bg-radial-gradient"></div>
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow animate-pulse" style={{ backgroundColor: article.imageColor || "#5F8F97" }}>
                          {article.category[0].toUpperCase()}
                        </div>
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm border border-slate-100 px-2 py-0.5 rounded-full text-[10px] font-mono text-navy font-bold">
                          {article.category}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
                        <span>&bull;</span>
                        <span>{article.publicationDate}</span>
                      </div>

                      <h4 className="font-display font-extrabold text-base text-navy leading-snug group-hover:text-teal transition duration-200 text-left">
                        {article.title}
                      </h4>
                      
                      <p className="text-slate-600 text-xs font-light leading-relaxed line-clamp-3 text-left">
                        {article.excerpt}
                      </p>

                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-black text-slate-700 font-mono">
                          {article.author[0].toUpperCase()}
                        </div>
                        <div className="text-left">
                          <p className="text-[10px] font-bold text-navy leading-none">By {article.author}</p>
                          <p className="text-[8px] text-[#5F8F97] font-medium leading-none mt-0.5">{article.authorRole}</p>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => onNavigate("blogs")}
                        className="text-xs font-bold text-teal hover:text-navy transition flex items-center gap-0.5 cursor-pointer"
                        id={`featured-blog-read-${article.id}`}
                      >
                        <span>Read</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

          </div>
        </section>

      </div>

      {/* ------------------ 7. ROADMAP SECTION ------------------ */}
      <section className="bg-[#121B2E] text-[#F8FAFC] py-24 relative overflow-hidden border-t border-b border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal/15 via-[#0F172A] to-[#0F172A] -z-10"></div>
        
        <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-16 relative z-10">
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.98, y: 15 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center max-w-2xl mx-auto space-y-3 bg-transparent"
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal/10 rounded-full border border-teal/20 text-xs font-bold text-teal">
              <Map className="w-3.5 h-3.5" />
              <span>Your Coding Journey</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl md:text-4xl text-white">
              Step-by-Step Learning Goals
            </h2>
            <p className="text-slate-400 text-sm font-light">
              We divide programming basics into simple, exciting checkpoints. You'll make something fun and beautiful at every stage.
            </p>
          </motion.div>

          {/* Clean connected card grid with simplified natural copywriting */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
            <div className="hidden md:block absolute top-[28px] left-[10%] right-[10%] h-0.5 border-t border-dashed border-teal/20 -z-10"></div>

            {roadmapSteps.map((stepItem, idx) => (
              <motion.div 
                key={stepItem.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: idx * 0.1, ease: "easeOut" }}
                whileHover={{ y: -6, borderColor: "#FF9B6A", transition: { duration: 0.2 } }}
                className="bg-[#1E293B]/70 border border-slate-700/60 rounded-2xl p-5 space-y-4 hover:bg-[#1E293B]/95 transition duration-300 relative group text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-black text-2xl text-slate-500 group-hover:text-teal transition-colors duration-200">
                    {stepItem.step}
                  </span>
                  <span className="px-2 py-0.5 bg-[#FF9B6A] text-slate-900 font-mono text-[9px] rounded font-bold uppercase tracking-wider">
                    {stepItem.step === "01" || stepItem.step === "02" ? "Phase 1" : stepItem.step === "03" ? "Phase 2" : "Phase 3"}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-display font-extrabold text-sm text-white group-hover:text-[#FF9B6A] transition-colors duration-200">
                    {stepItem.title}
                  </h3>
                  <p className="text-[10.5px] font-bold text-teal tracking-wide uppercase font-mono">
                    {stepItem.topic}
                  </p>
                </div>

                <p className="text-slate-400 text-xs font-light leading-relaxed">
                  {stepItem.desc}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center pt-4"
          >
            <button
              onClick={() => onNavigate("dashboard")}
              className="sketch-button-primary py-3.5 px-8 text-base cursor-pointer shadow-[0_10px_20px_rgba(255,155,106,0.25)]"
              id="roadmap-cta-progress"
            >
              <GraduationCap className="w-5 h-5 text-white" />
              <span>Track progress in your dashboard</span>
            </button>
          </motion.div>

        </div>
      </section>

      {/* ------------------ 8. COMMUNITY / PUBLISH SECTION ------------------ */}
      <section className="bg-white pt-16 pb-8 border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 md:px-8">
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.98, y: 30 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            whileHover={{ y: -4, scale: 1.005, transition: { duration: 0.25 } }}
            className="bg-gradient-to-br from-[#1E293B] to-[#121B2E] text-white rounded-[32px] p-8 md:p-12 relative overflow-hidden shadow-2xl border border-slate-800"
          >
            
            {/* Absolute visual ambient details */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-[#FF9B6A]/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
            <div className="absolute bottom-0 left-0 w-36 h-36 bg-[#5F8F97]/15 rounded-full blur-2xl -ml-12 -mb-12"></div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center text-left">
              
              <div className="lg:col-span-8 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-bold text-[#FF9B6A]">
                  <Users className="w-4 h-4 text-[#FF9B6A]" />
                  <span>Join Our Learning Family</span>
                </div>
                
                <h2 className="font-display font-black text-3xl md:text-4xl text-white leading-tight">
                  Share Your Creation
                </h2>
                
                <p className="text-slate-300 text-sm font-light leading-relaxed">
                  Made a gorgeous spiral pattern or a cool mini-game? Upload it to show your fellow learners! Your code will appear immediately for others to test, customize, and admire.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => onNavigate("upload")}
                    className="sketch-button-primary bg-[#FF9B6A] border-none text-slate-950 font-bold hover:bg-[#F8854B]"
                    id="community-cta-publish"
                  >
                    <span>Upload your blueprint</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Graphical student statistics widget */}
              <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-teal">Ecosystem Summary</h4>
                
                <div className="space-y-3 font-mono text-xs">
                  <div className="flex justify-between items-center bg-slate-950/40 p-2.5 rounded border border-slate-800/40">
                    <span className="text-slate-400">Shared Programs:</span>
                    <span className="text-teal font-extrabold">{featuredCodes.length + featuredTurtles.length + featuredProjects.length}</span>
                  </div>
                  
                  <div className="flex justify-between items-center bg-slate-950/40 p-2.5 rounded border border-slate-800/40">
                    <span className="text-slate-400">Student Creations:</span>
                    <span className="text-peach font-extrabold">{communitySubmissions.length}</span>
                  </div>

                  <div className="flex justify-between items-center bg-slate-950/40 p-2.5 rounded border border-slate-800/40">
                    <span className="text-slate-400">Space Status:</span>
                    <span className="text-emerald-400 font-extrabold flex items-center gap-1">Active 🟢</span>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 leading-normal font-sans pt-1">
                  Connect on the dashboard to collect milestones and view direct educational scripts.
                </p>
              </div>

            </div>

          </motion.div>

        </div>
      </section>

    </div>
  );
}
