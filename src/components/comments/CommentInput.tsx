import React, { useState } from "react";
import { Send, LogIn, Sparkles, MessageCircle, Bug, HelpCircle, Heart } from "lucide-react";
import { UserSession } from "../../types";

interface CommentInputProps {
  currentUser: UserSession;
  onPostComment: (content: string, category: string) => void;
  onLogInRedirect?: () => void;
  placeholder?: string;
  isReply?: boolean;
}

export const CommentInput: React.FC<CommentInputProps> = ({
  currentUser,
  onPostComment,
  onLogInRedirect,
  placeholder = "Share a helpful hint, ask a question, or say thank you...",
  isReply = false
}) => {
  const [text, setText] = useState("");
  const [category, setCategory] = useState("Appreciation");
  const maxChars = 500;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser.isLoggedIn || !text.trim()) return;
    onPostComment(text.trim(), category);
    setText("");
  };

  const categories = [
    { name: "Appreciation", icon: Heart, color: "text-rose-500 bg-rose-50 border-rose-100 hover:bg-rose-100" },
    { name: "Question", icon: HelpCircle, color: "text-blue-500 bg-blue-50 border-blue-100 hover:bg-blue-100" },
    { name: "Idea", icon: Sparkles, color: "text-amber-500 bg-amber-50 border-amber-100 hover:bg-amber-100" },
    { name: "Bug", icon: Bug, color: "text-teal bg-slate-100 border-teal/10 hover:bg-teal/10" }
  ];

  if (!currentUser.isLoggedIn) {
    return (
      <div 
        className="bg-slate-50 border border-slate-200/85 p-6 rounded-2xl text-center select-none shadow-3xs"
        id="comment-input-unauth"
      >
        <MessageCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
        <p className="text-slate-600 text-xs font-semibold font-display">Log in to join the discussion</p>
        <p className="text-slate-400 text-[11px] mb-3 font-light leading-relaxed">
          Ask questions, toggle code walkthroughs, or support fellow learners on this platform.
        </p>
        {onLogInRedirect && (
          <button
            type="button"
            onClick={onLogInRedirect}
            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-teal text-white cursor-pointer px-4 py-2 rounded-xl text-xs font-bold transition shadow-3xs active:scale-95"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In Account</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <form 
      onSubmit={handleSubmit} 
      className="bg-white border border-slate-200/85 p-4 rounded-2xl shadow-3xs space-y-3 relative hover:border-slate-300 transition"
      id="comment-input-form"
    >
      <div className="flex items-start gap-3">
        {/* User avatar circle */}
        <div className="w-8 h-8 bg-slate-900 border border-slate-100 flex items-center justify-center text-[11px] font-black text-rose-500 rounded-full shrink-0 select-none">
          {currentUser.username.substring(0, 2).toUpperCase()}
        </div>

        <div className="flex-1 space-y-2">
          <textarea
            value={text}
            onChange={(e) => setText((e.target as HTMLTextAreaElement).value.substring(0, maxChars))}
            placeholder={placeholder}
            rows={isReply ? 2 : 3}
            className="w-full text-xs text-slate-700 bg-transparent placeholder-slate-400/80 outline-none resize-none border-0 focus:ring-0 leading-relaxed py-1"
            maxLength={maxChars}
            required
          />
          
          <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
            {/* Category selection */}
            {!isReply ? (
              <div className="flex flex-wrap gap-1.5">
                {categories.map((c) => {
                  const Icon = c.icon;
                  const isSelected = category === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setCategory(c.name)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 border transition cursor-pointer select-none ${
                        isSelected 
                          ? `${c.color.split(" ")[0]} ${c.color.split(" ")[1]} border-current shadow-4xs font-extrabold`
                          : "text-slate-500 bg-slate-50 border-slate-100 hover:bg-slate-100"
                      }`}
                    >
                      <Icon className="w-3 h-3 stroke-[2.5]" />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-[10px] text-slate-400 font-mono">
                Replying to thread
              </div>
            )}

            {/* Character counter and Send Button */}
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-mono text-slate-400 select-none">
                {text.length}/{maxChars}
              </span>
              <button
                type="submit"
                disabled={!text.trim()}
                className={`p-2 rounded-xl border flex items-center justify-center transition cursor-pointer select-none ${
                  text.trim()
                    ? "bg-teal hover:bg-slate-900 text-white border-transparent hover:scale-105 active:scale-95"
                    : "bg-slate-55 border-slate-100 text-slate-300 cursor-not-allowed"
                }`}
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
