import React from "react";
import { motion } from "motion/react";
import { Sparkles } from "lucide-react";

export interface SlashCommand {
  id: string;
  label: string;
  desc: string;
  shortcut: string;
  icon: string | React.ReactNode;
}

export const SLASH_COMMANDS: SlashCommand[] = [
  { id: "h2", label: "Heading 1", desc: "Large display section title", shortcut: "# + Space", icon: "H1" },
  { id: "h3", label: "Heading 2", desc: "Sub-section header", shortcut: "## + Space", icon: "H2" },
  { id: "blockquote", label: "Quote Block", desc: "Notion-style highlight quote", shortcut: "> + Space", icon: "“" },
  { id: "unorderedList", label: "Bulleted List", desc: "Clean bullet points", shortcut: "- + Space", icon: "•" },
  { id: "orderedList", label: "Numbered List", desc: "Sequential list steps", shortcut: "1. + Space", icon: "1." },
  { id: "todo", label: "To-do List / Tasks", desc: "Track checklist tasks easily", shortcut: "[] + Space", icon: "☑" },
  { id: "codeblock", label: "Technical Code Block", desc: "Syntax-highlighted workspace block", shortcut: "``` + Space", icon: "</>" },
  { id: "divider", label: "Horizontal Divider", desc: "Clean separation line", shortcut: "---", icon: "―" },
  { id: "img", label: "Insert Image URL", desc: "Embed an external visual layout", shortcut: "/image", icon: "🖼" }
];

interface SlashMenuProps {
  open: boolean;
  query: string;
  selectedIndex: number;
  onApplyIndex: (index: number) => void;
  onClose: () => void;
}

export const SlashMenu: React.FC<SlashMenuProps> = ({
  open,
  query,
  selectedIndex,
  onApplyIndex,
  onClose
}) => {
  const filtered = SLASH_COMMANDS.filter(
    (c) =>
      c.label.toLowerCase().includes(query) ||
      c.desc.toLowerCase().includes(query) ||
      c.id.toLowerCase().includes(query)
  );

  if (!open || filtered.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.12 }}
      className="absolute z-50 bg-white border border-slate-200/95 shadow-2xl rounded-2xl p-2.5 w-[295px] max-h-[300px] overflow-y-auto left-4 bottom-auto text-slate-850 font-sans"
      id="modular-slash-menu-block"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
        <span className="text-[9px] font-mono font-bold text-purple-600 uppercase tracking-wider flex items-center gap-1">
          <Sparkles className="w-3 h-3 stroke-[2.5]" /> Interactive Blocks
        </span>
        <span className="text-[8.5px] text-slate-400 font-sans">
          Use ↑↓ & Enter to Pick
        </span>
      </div>

      <div className="space-y-1">
        {filtered.map((cmd, idx) => (
          <button
            key={cmd.id}
            type="button"
            onClick={() => onApplyIndex(idx)}
            className={`w-full flex items-start gap-2.5 p-2 rounded-xl text-left transition cursor-pointer ${
              idx === selectedIndex
                ? "bg-purple-50 text-purple-950 border-l-3 border-purple-500"
                : "hover:bg-slate-50 text-slate-700"
            }`}
          >
            <div
              className={`mt-0.5 font-bold text-[10px] w-6 h-6 flex items-center justify-center rounded-lg ${
                idx === selectedIndex ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-500"
              }`}
            >
              {cmd.icon}
            </div>
            <div className="flex-1 min-w-0 font-sans">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold tracking-tight">
                  {cmd.label}
                </p>
                <span className="text-[8px] font-mono bg-slate-100 px-1 py-0.2 rounded text-slate-400">
                  {cmd.shortcut}
                </span>
              </div>
              <p className="text-[9.5px] text-slate-400 font-light mt-0.5">
                {cmd.desc}
              </p>
            </div>
          </button>
        ))}
      </div>
    </motion.div>
  );
};
