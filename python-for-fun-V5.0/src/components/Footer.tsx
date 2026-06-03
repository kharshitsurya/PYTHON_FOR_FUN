import { Terminal, Github, Heart, Sparkles, AlertCircle, Instagram, Facebook, Youtube, Mail, ArrowRight, Code2, Users } from "lucide-react";
import Logo from "./Logo";

interface FooterProps {
  setActivePage: (page: string) => void;
}

export default function Footer({ setActivePage }: FooterProps) {
  return (
    <footer className="bg-[#FBFCFD]/80 backdrop-blur-xl text-slate-600 py-6 px-4 md:px-8 border-t border-slate-200/60 relative overflow-hidden">
      {/* Ambient glowing background elements */}
      <div className="absolute top-0 right-[10%] w-[500px] h-[500px] bg-teal/5 rounded-full blur-[100px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-[0%] left-[5%] w-[400px] h-[400px] bg-[#FF9B6A]/5 rounded-full blur-[100px] pointer-events-none -z-10"></div>
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-200 to-transparent pointer-events-none"></div>

      <div className="max-w-6xl mx-auto space-y-10 relative z-10">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Brand Information */}
          <div className="col-span-1 md:col-span-4 space-y-3">
            <div className="flex items-center -ml-2">
              <Logo type="full" className="w-[150px] sm:w-[170px] h-[40px]" />
            </div>
            <p className="text-slate-500 text-xs font-light leading-relaxed max-w-[260px]">
              Crafting the future of visual coding. We transform abstract syntax into artistic expression, one line at a time.
            </p>
            
            <div className="flex items-center gap-2.5 pt-2">
              {[
                { Icon: Instagram, href: "#", color: "hover:text-pink-600 hover:border-pink-200 text-slate-400" },
                { Icon: Facebook, href: "#", color: "hover:text-blue-600 hover:border-blue-200 text-slate-400" },
                { Icon: Youtube, href: "#", color: "hover:text-red-600 hover:border-red-200 text-slate-400" },
                { Icon: Mail, href: "mailto:hello@example.com", color: "hover:text-teal hover:border-teal/40 text-slate-400" },
              ].map(({ Icon, href, color }, i) => (
                <a
                  key={i}
                  href={href}
                  className={`w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group ${color}`}
                >
                  <Icon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:scale-110" />
                </a>
              ))}
            </div>
          </div>

          {/* Study Paths */}
          <div className="md:col-span-3">
            <h3 className="font-display font-semibold text-navy text-[10px] tracking-[0.15em] uppercase mb-4 flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-teal/60"></span> Study Paths
            </h3>
            <ul className="space-y-2.5 text-xs">
              {[
                { label: "Python Console Codes", page: "python" },
                { label: "Turtle Creative Studio", page: "turtle" },
                { label: "Full Mini-Projects", page: "projects" },
                { label: "Creative Blog Hub", page: "blogs" },
              ].map((item) => (
                <li key={item.page}>
                  <button 
                    onClick={() => setActivePage(item.page)} 
                    className="group flex items-center gap-1.5 text-slate-500 hover:text-navy transition-colors duration-300 text-left"
                  >
                    <span className="relative">
                      {item.label}
                      <span className="absolute -bottom-px left-0 w-0 h-[1px] bg-teal/40 transition-all duration-300 group-hover:w-full"></span>
                    </span>
                    <ArrowRight className="w-2.5 h-2.5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-teal" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Creative Club */}
          <div className="md:col-span-3">
            <h3 className="font-display font-semibold text-navy text-[10px] tracking-[0.15em] uppercase mb-4 flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-[#FF9B6A]/60"></span> Creative Club
            </h3>
            <ul className="space-y-2.5 text-xs">
              {[
                { label: "Student Dashboard", page: "dashboard" },
                { label: "Showcase Your Code", page: "upload" },
                { label: "Support & FAQs", page: "contact" },
                { label: "Community Guidelines", page: "#" },
              ].map((item, idx) => (
                <li key={idx}>
                  <button 
                    onClick={() => item.page !== "#" ? setActivePage(item.page) : undefined} 
                    className="group flex items-center gap-1.5 text-slate-500 hover:text-navy transition-colors duration-300 text-left"
                  >
                    <span className="relative">
                      {item.label}
                      <span className="absolute -bottom-px left-0 w-0 h-[1px] bg-[#FF9B6A]/50 transition-all duration-300 group-hover:w-full"></span>
                    </span>
                    <ArrowRight className="w-2.5 h-2.5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-[#FF9B6A]" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2">
            <h3 className="font-display font-semibold text-navy text-[10px] tracking-[0.15em] uppercase mb-4 flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-violet-400/60"></span> Quick Links
            </h3>
            <ul className="space-y-2.5 text-xs">
              {[
                { label: "About Python", page: "#" },
                { label: "Platform Roadmap", page: "#" },
                { label: "Contact Us", page: "contact" },
                { label: "Privacy Policy", page: "#" },
              ].map((item, idx) => (
                <li key={idx}>
                  <button 
                    onClick={() => item.page !== "#" ? setActivePage(item.page) : undefined} 
                    className="group flex items-center gap-1.5 text-slate-500 hover:text-navy transition-colors duration-300 text-left"
                  >
                    <span className="relative">
                      {item.label}
                      <span className="absolute -bottom-px left-0 w-0 h-[1px] bg-violet-400/50 transition-all duration-300 group-hover:w-full"></span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Elevated Bottom Info Bar */}
        <div className="bg-white rounded-[20px] p-5 md:px-8 md:py-6 flex flex-col xl:flex-row items-center justify-between gap-6 shadow-[0_4px_30px_rgb(0,0,0,0.03)] border border-slate-100 mt-6 relative z-10">
          
          <div className="flex flex-col md:flex-row items-center justify-between w-full gap-8 xl:gap-0">
            {/* Section 1 */}
            <div className="flex items-center gap-4 w-full xl:w-auto justify-center xl:justify-start">
              <div className="w-12 h-12 rounded-[14px] bg-white border border-slate-100 flex items-center justify-center shadow-[0_2px_10px_rgb(0,0,0,0.02)] shrink-0 group">
                <Heart className="w-5 h-5 text-[#FF9B6A] group-hover:scale-110 transition-transform duration-300" />
              </div>
              <div className="flex flex-col gap-1 text-left">
                <p className="text-[13px] font-medium text-slate-600">Built with creativity, curiosity, and Python.</p>
                <div className="flex items-center gap-2.5 text-[12px] text-slate-500">
                  <span>Learn</span>
                  <span className="w-1 h-1 rounded-full bg-teal"></span>
                  <span>Build</span>
                  <span className="w-1 h-1 rounded-full bg-[#FF9B6A]"></span>
                  <span>Share</span>
                  <span className="w-1 h-1 rounded-full bg-[#FF9B6A]"></span>
                  <span>Inspire</span>
                </div>
              </div>
            </div>

            <div className="hidden xl:block w-px h-10 bg-slate-100 mx-6"></div>

            {/* Section 2 */}
            <div className="flex items-center gap-4 w-full xl:w-auto justify-center xl:justify-start">
              <div className="w-12 h-12 rounded-[14px] bg-white border border-slate-100 flex items-center justify-center shadow-[0_2px_10px_rgb(0,0,0,0.02)] shrink-0 group">
                <Users className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform duration-300" />
              </div>
              <div className="flex flex-col gap-1 text-left">
                <p className="text-[13px] font-medium text-slate-600">Empowering the next generation</p>
                <p className="text-[12px] text-slate-500">of creative coders.</p>
              </div>
            </div>
            
            <div className="hidden xl:block w-px h-10 bg-slate-100 mx-6"></div>

            {/* Section 3 */}
            <div className="flex items-center w-full xl:w-auto justify-center xl:justify-start">
              <a 
                href="https://github.com/python" 
                target="_blank" 
                referrerPolicy="no-referrer"
                className="group flex items-center gap-2.5 text-teal font-medium text-[13px] hover:text-teal/80 transition-colors"
              >
                <Github className="w-5 h-5 text-slate-700 group-hover:text-teal transition-colors duration-300" />
                <span>View on GitHub</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </a>
            </div>

            <div className="hidden xl:block w-px h-10 bg-slate-100 mx-6"></div>

            {/* Section 4 */}
            <div className="flex flex-col gap-1 text-center xl:text-left w-full xl:w-auto">
              <p className="text-[13px] font-medium text-slate-600">© 2026</p>
              <p className="text-[12px] text-slate-500">Python for fun</p>
            </div>
          </div>

        </div>

      </div>
    </footer>
  );
}
