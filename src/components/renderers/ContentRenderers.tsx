import React from "react";

// 1. REUSABLE CODE BLOCK RENDERER STYLE
interface CodeBlockRendererProps {
  language?: string;
  code: string;
  onCopy?: () => void;
}

export const CodeBlockRenderer: React.FC<CodeBlockRendererProps> = ({
  language = "python",
  code,
  onCopy
}) => {
  return (
    <div className="bg-[#0b0e14] rounded-2xl border border-slate-800 overflow-hidden shadow-lg relative font-mono text-xs my-6 text-left select-text" id="modular-code-block-renderer">
      <div className="flex items-center justify-between bg-slate-900 px-4 py-2 border-b border-white/5 select-none text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          <span className="text-[10px] ml-2 font-mono">{language}.py</span>
        </div>
        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            className="text-[10px] text-peach hover:underline uppercase font-bold cursor-pointer hover:text-white"
          >
            Copy code
          </button>
        )}
      </div>
      <pre className="p-4 overflow-x-auto text-slate-300 leading-6 select-text whitespace-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
};

// 2. REUSABLE IMAGE RENDERER STYLE
interface ImageRendererProps {
  src: string;
  alt?: string;
}

export const ImageRenderer: React.FC<ImageRendererProps> = ({ src, alt = "Inline block visual" }) => {
  return (
    <div className="my-6 max-w-full text-center relative group select-none" id="modular-image-renderer">
      <img
        referrerPolicy="no-referrer"
        src={src}
        alt={alt}
        className="rounded-xl shadow-lg border border-slate-100 max-h-[380px] object-contain mx-auto transition-transform duration-300 group-hover:scale-[1.01]"
      />
      {alt && alt !== "Inline block visual" && (
        <p className="text-[10.5px] italic text-slate-400 mt-2 font-sans font-light select-none">
          🏷️ {alt}
        </p>
      )}
    </div>
  );
};
