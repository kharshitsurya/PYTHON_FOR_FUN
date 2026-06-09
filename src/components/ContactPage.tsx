import { useState, FormEvent } from "react";
import { 
  Mail, 
  Send, 
  ChevronRight, 
  HelpCircle, 
  Check, 
  Sparkles, 
  MessageSquare,
  MessageCircle,
  Users,
  Instagram,
  Youtube,
  Facebook,
  ChevronDown,
  Terminal,
  Code
} from "lucide-react";
import { motion } from "motion/react";

interface ContactPageProps {
  setActivePage?: (page: string) => void;
}

export default function ContactPage({ setActivePage }: ContactPageProps) {
  
  // Message form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [msg, setMsg] = useState("");
  
  const [isSending, setIsSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // FAQ Accordion State - first item open by default
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !msg.trim()) return;

    setIsSending(true);

    setTimeout(() => {
      setIsSending(false);
      setSubmitted(true);
      // clean values
      setName("");
      setEmail("");
      setSubject("");
      setMsg("");
    }, 1250);
  };

  const faqItems = [
    {
      q: "Does this require Python installed on my computer?",
      a: "No! All programs (including Turtle graphics and library scripts) run instantly inside your browser using our built-in coordinate compiler. You can inspect drafts and see results directly before choosing to save or download packages."
    },
    {
      q: "Can I save my progress and upload code examples?",
      a: "Yes! Connecting a profile enables automatic XP tracking. You can write custom Turtle geometric scripts, upload them, and watch them appear instantly on the shared community dashboard."
    },
    {
      q: "Is Seymour Papert's original Turtle logic fully recreated?",
      a: "We support standard vector commands like forward, backward, left, right, penup, pendown, speed, and circle. Complex loops can be fully parameterized with custom palettes to create beautiful, complex math art!"
    }
  ];

  const socialLinks = [
    {
      id: "instagram",
      title: "Instagram Art",
      platform: "Instagram",
      handle: "@python.for.fun",
      followers: "12.4K followers",
      desc: "Explore gorgeous student artwork, math animations, turtle geometry reels, and community challenges.",
      icon: Instagram,
      gradient: "from-amber-400 via-rose-500 to-indigo-600",
      glowBg: "rgba(244,63,94,0.1)",
      url: "https://instagram.com"
    },
    {
      id: "youtube",
      title: "Video Blueprints",
      platform: "YouTube",
      handle: "Python For Fun Channel",
      followers: "24.5K subscribers",
      desc: "Step-by-step video lessons, speedrun turtle codes, game designs, and direct Python compilers explainers.",
      icon: Youtube,
      gradient: "from-rose-600 to-red-500",
      glowBg: "rgba(239,68,68,0.1)",
      url: "https://youtube.com"
    },
    {
      id: "facebook",
      title: "Teacher-Parent Circle",
      platform: "Facebook Group",
      handle: "Python for Fun Community",
      followers: "4,200 active educators",
      desc: "Share curriculum maps, coordinate geometry worksheets, and student coding creations in our mentor group.",
      icon: Facebook,
      gradient: "from-blue-600 to-indigo-800",
      glowBg: "rgba(59,130,246,0.1)",
      url: "https://facebook.com"
    },
    {
      id: "newsletter",
      title: "Weekly Recipes",
      platform: "Direct Inbox",
      handle: "The Turtle Digest",
      followers: "8,900 readers",
      desc: "Sign up to receive free visual math blueprints, direct coding templates, and student feature showcases.",
      icon: Mail,
      gradient: "from-[#5F8F97] to-[#86C8BC]",
      glowBg: "rgba(95,143,151,0.1)",
      url: "mailto:educators@pythonforfun.org"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-20 min-h-screen text-left">
      
      {/* SECTION 1 — IMMERSIVE CINEMATIC OUTLINE HERO BANNER */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0A0E1A] rounded-[32px] p-6 sm:p-14 text-white relative overflow-hidden shadow-2xl border border-slate-800"
      >
        {/* Modern geometric decoration pattern */}
        <div className="absolute inset-0 opacity-[0.08] bg-[radial-gradient(#ffffff_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-peach/10 rounded-full blur-3xl pointer-events-none animate-pulse [animation-duration:10s]" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-[#5F8F97]/15 rounded-full blur-3xl pointer-events-none animate-pulse [animation-duration:12s]" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-peach/10 border border-peach/25 text-[#FF9B6A] text-xs font-mono font-semibold tracking-wide uppercase font-sans">
              <Sparkles className="w-3.5 h-3.5 text-[#FF9B6A] animate-spin [animation-duration:12s]" />
              <span>Ecosystem Connection Hub</span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-[1.1] tracking-tight text-white">
              Let’s Build Something <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF9B6A] to-[#FFB088]">Creative Together</span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl font-light font-sans">
              Have questions, ideas, collaborations, or project suggestions? Reach out and become part of the Python for fun creative coding community.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => {
                  const el = document.getElementById("connect-community-section");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="bg-gradient-to-r from-[#FF9B6A] to-[#F8854B] hover:opacity-95 text-white font-mono text-xs uppercase font-extrabold tracking-widest px-6 py-3.5 rounded-xl shadow-lg shadow-[#FF9B6A]/20 hover:-translate-y-0.5 transition duration-200 flex items-center gap-2 cursor-pointer border-none"
                id="contact-join-community-btn"
              >
                <span>Join Community</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  const el = document.getElementById("contact-dm-form");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="bg-slate-800/80 hover:bg-slate-850 text-slate-200 text-xs font-bold font-mono border border-slate-700 uppercase tracking-widest px-6 py-3.5 rounded-xl transition hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer"
                id="contact-explore-projects-btn"
              >
                <Terminal className="w-4 h-4 text-[#FF9B6A]" />
                <span>Talk to us</span>
              </button>
            </div>
          </div>

          {/* SaaS Style Mockup Card — layered interactive dashboard preview */}
          <div className="lg:col-span-5 hidden lg:block relative text-slate-800">
            <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-2xl space-y-4 max-w-sm ml-auto relative rotate-2 hover:rotate-0 transition-transform duration-300">
              <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-peach/10 flex items-center justify-center">
                    <Code className="w-3.5 h-3.5 text-[#FF9B6A]" />
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-800">community_join.py</span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 font-mono text-[9px] font-bold">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                  Active Hub
                </span>
              </div>

              {/* Decorative block */}
              <div className="space-y-2.5 font-mono text-[11px] leading-relaxed text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-left">
                <p className="text-[#5F8F97] font-bold"># Infinite Spiral Welcome</p>
                <div>
                  <span className="text-purple-600 font-bold">def</span> <span className="text-blue-600">welcome_coder</span>(user):
                  <div className="pl-3 text-slate-600">t = turtle.Turtle()</div>
                  <div className="pl-3 text-[#FF9B6A]">t.color(<span className="text-emerald-600">"peach"</span>)</div>
                  <div className="pl-3 text-purple-600">for <span className="text-slate-600">i</span> in range(<span className="text-rose-500">360</span>):</div>
                  <div className="pl-6 text-slate-600">t.forward(i * 0.75)</div>
                  <div className="pl-6 text-slate-600">t.left(<span className="text-rose-500">59</span>)</div>
                </div>
              </div>

              <div className="bg-[#FFF8F5] p-3 rounded-xl border border-peach/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <Users className="w-3.5 h-3.5 text-[#FF9B6A]" />
                  <span className="font-sans font-medium text-[10px] text-slate-600">Join over <strong className="text-slate-900 font-bold">4,500+ educators</strong></span>
                </div>
                <span className="text-[#FF9B6A] font-mono text-[9px] font-bold">Code together</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* SECTION 2 & 3 — CONTACT FORM & INTERACTIVE FAQS SPLIT */}
      <div id="contact-dm-form" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start scroll-mt-24">
        
        {/* LEFT COLUMN: Message Box Card */}
        <div className="lg:col-span-7">
          <div className="bg-white border border-slate-100 p-6 sm:p-8 rounded-[30px] shadow-xl space-y-6 relative hover:shadow-2xl transition duration-300 overflow-hidden text-left">
            <div className="absolute top-0 left-0 w-full h-[5px] bg-[#FF9B6A]"></div>

            <div className="space-y-1.5">
              <h3 className="font-display font-extrabold text-xl text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#FF9B6A]" />
                <span>Send us a Direct Message</span>
              </h3>
              <p className="text-xs text-slate-500 font-light font-sans leading-relaxed">
                No automatic machine responses. Real human teachers and creative coders review and respond to every message within 24 hours.
              </p>
            </div>

            {submitted && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex gap-3.5 text-xs text-emerald-900 leading-relaxed"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-emerald-950">Message Transmitted!</h4>
                  <p className="text-slate-600 text-[11px] font-light">
                    Your packet was received and indexed. We have set up a support ticket and will reach out to you directly via input address.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="text-xs underline text-emerald-700 font-bold hover:text-slate-900 cursor-pointer mt-1.5 block border-none bg-transparent"
                    id="contact-suc-ack-btn"
                  >
                    Transmit another message
                  </button>
                </div>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 font-sans">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 text-[10px] tracking-wider uppercase font-mono flex items-center gap-1">
                    Your Name <span className="text-rose-500 font-sans">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Grace Hopper"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl p-3 font-sans text-xs focus:ring-4 focus:ring-[#5F8F97]/10 focus:outline-none focus:border-[#5F8F97] shadow-sm transition-all duration-200"
                    id="contact-name-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 text-[10px] tracking-wider uppercase font-mono flex items-center gap-1">
                    Email Address <span className="text-rose-500 font-sans">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="grace@hopper.org"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl p-3 font-sans text-xs focus:ring-4 focus:ring-[#5F8F97]/10 focus:outline-none focus:border-[#5F8F97] shadow-sm transition-all duration-200"
                    id="contact-email-input"
                  />
                </div>
              </div>

              <div className="space-y-1.5 text-left">
                <label className="font-bold text-slate-700 text-[10px] tracking-wider uppercase font-mono flex items-center gap-1">
                  Subject of Enquiry
                </label>
                <input
                  type="text"
                  placeholder="Classroom licensing, collaborative code setup, or visual design"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl p-3 font-sans text-xs focus:ring-4 focus:ring-[#5F8F97]/10 focus:outline-none focus:border-[#5F8F97] shadow-sm transition-all duration-200"
                  id="contact-subj-input"
                />
              </div>

              <div className="space-y-1.5 text-left">
                <label className="font-bold text-slate-700 text-[10px] tracking-wider uppercase font-mono flex items-center gap-1">
                  Message Details <span className="text-rose-500 font-sans">*</span>
                </label>
                <textarea
                  required
                  placeholder="How can we help your learning journey or coordinate code structure?"
                  rows={5}
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl p-3 font-sans text-xs focus:ring-4 focus:ring-[#5F8F97]/10 focus:outline-none focus:border-[#5F8F97] shadow-sm transition-all duration-200 resize-none"
                  id="contact-msg-textarea"
                />
              </div>

              <div className="pt-2 text-right">
                <button
                  type="submit"
                  disabled={isSending || submitted}
                  className="bg-gradient-to-r from-[#FF9B6A] to-[#F8854B] hover:opacity-95 text-white text-xs font-mono font-bold uppercase tracking-widest px-6 py-3.5 rounded-xl shadow-lg shadow-[#FF9B6A]/15 cursor-pointer disabled:opacity-50 transition hover:-translate-y-0.5 duration-200 flex items-center justify-center gap-2 ml-auto border-none"
                  id="contact-form-submit-btn"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSending ? "Compiling transmission..." : "Transmit Message"}</span>
                </button>
              </div>

            </form>

          </div>
        </div>

        {/* RIGHT COLUMN: Modern Responsive FAQ Accordions */}
        <div className="lg:col-span-5 space-y-6 text-left">
          <div className="space-y-2">
            <span className="text-[#5F8F97] font-semibold font-mono text-xs uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-[#5F8F97]" /> Help Center
            </span>
            <h3 className="font-display font-extrabold text-2xl text-slate-900">
              Common Questions
            </h3>
            <p className="text-slate-500 text-xs sm:text-sm font-light leading-relaxed font-sans">
              Find quick answers regarding our visual editor math frameworks, offline classroom compilers, and profile progress points.
            </p>
          </div>

          <div className="space-y-4 pt-1 font-sans">
            {faqItems.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div 
                  key={idx} 
                  className="bg-white border border-slate-100 rounded-2xl shadow-sm transition-all duration-300 hover:shadow-md overflow-hidden relative"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 flex items-center justify-between text-left font-display font-extrabold text-sm text-slate-800 hover:text-[#5F8F97] transition-all cursor-pointer border-none bg-transparent"
                  >
                    <span>{item.q}</span>
                    <ChevronDown 
                      className={`w-4 h-4 text-[#5F8F97] shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : "rotate-0"
                      }`} 
                    />
                  </button>
                  
                  <div 
                    className={`transition-all duration-350 ease-in-out px-4 overflow-hidden text-xs text-slate-500 font-light leading-relaxed border-t border-slate-50/50 ${
                      isOpen ? "max-h-40 pt-3.5 pb-4 opacity-100" : "max-h-0 pt-0 pb-0 opacity-0 pointer-events-none"
                    }`}
                  >
                    {item.a}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* SECTION 4 — MODERN SOCIAL & COMMUNITY LINKS */}
      <section id="connect-community-section" className="space-y-8 pt-6 text-left">
        <div className="space-y-2 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1 px-3 py-1 bg-peach/10 border border-peach/20 rounded-full text-peach text-[10px] font-mono font-bold uppercase tracking-widest font-sans">
            <MessageCircle className="w-3.5 h-3.5 text-peach" />
            <span>Connect With Us</span>
          </div>
          <h3 className="font-display font-black text-2xl sm:text-3xl text-slate-900">
            Join the Creative Python Ecosystem
          </h3>
          <p className="text-slate-500 text-xs sm:text-sm font-light leading-relaxed font-sans">
            Follow our educational tutorials, participate in monthly Turtle Art challenges, share scripts, and join thousands of visual learners coding just for fun.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4 font-sans">
          {socialLinks.map((link) => {
            const SocialIcon = link.icon;
            
            return (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer referrer"
                className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1.5 duration-300 group flex flex-col justify-between text-left relative overflow-hidden no-underline"
              >
                {/* Glow decor background based on link theme */}
                <div 
                  className="absolute -top-12 -right-12 w-24 h-24 rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-500" 
                  style={{ backgroundColor: link.glowBg }}
                />

                <div className="space-y-4 relative z-10">
                  {/* Styled Gradient Platform Icon */}
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${link.gradient} p-2.5 flex items-center justify-center text-white shadow-md relative`}>
                    <SocialIcon className="w-5 h-5 text-white" />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono font-bold text-slate-400 group-hover:text-[#FF9B6A] duration-300">
                      {link.platform}
                    </span>
                    <h4 className="text-slate-900 font-display font-extrabold text-sm group-hover:text-[#5F8F97] duration-300 leading-snug">
                      {link.title}
                    </h4>
                    <span className="text-[10px] font-mono font-extrabold text-slate-500 block">
                      {link.handle}
                    </span>
                  </div>

                  <p className="text-slate-500 text-xs font-light leading-relaxed">
                    {link.desc}
                  </p>
                </div>

                <div className="pt-5 border-t border-slate-50 mt-4 flex items-center justify-between text-xs relative z-10">
                  <span className="text-slate-400 font-mono text-[9px] font-bold">
                    {link.followers}
                  </span>
                  <span className="text-[#FF9B6A] group-hover:text-[#F8854B] font-mono text-[10px] font-bold flex items-center gap-1">
                    <span>Connect</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 duration-200" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </section>

    </div>
  );
}
