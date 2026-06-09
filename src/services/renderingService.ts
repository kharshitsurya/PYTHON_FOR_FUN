/**
 * renderingService
 * Handles visualization styles, styling tokens mappings, tag cleanups,
 * and presentation formats for consistent branding across the platform.
 */
export const renderingService = {
  /**
   * Translates Difficulty level to Tailwind CSS styling preset classes.
   */
  getDifficultyStyles(difficulty: string): { border: string; bg: string; text: string; dot: string; glow: string } {
    const d = (difficulty || "").toLowerCase();
    switch (d) {
      case "beginner":
        return {
          border: "border-emerald-200/60",
          bg: "bg-emerald-50/55",
          text: "text-emerald-700",
          dot: "bg-emerald-500",
          glow: "shadow-[0_0_12px_rgba(16,185,129,0.12)]"
        };
      case "intermediate":
        return {
          border: "border-amber-200/70",
          bg: "bg-amber-50/50",
          text: "text-amber-700",
          dot: "bg-amber-500",
          glow: "shadow-[0_0_12px_rgba(245,158,11,0.1)]"
        };
      case "advanced":
        return {
          border: "border-indigo-200/60",
          bg: "bg-indigo-50/55",
          text: "text-indigo-700",
          dot: "bg-indigo-500",
          glow: "shadow-[0_0_12px_rgba(99,102,241,0.12)]"
        };
      default:
        return {
          border: "border-slate-200/60",
          bg: "bg-slate-50/55",
          text: "text-slate-700",
          dot: "bg-slate-400",
          glow: "shadow-none"
        };
    }
  },

  /**
   * Maps category names to modern brand aesthetic token classes (Bg patterns, text accents).
   */
  getCategoryTheme(category: string): { bg: string; text: string; accent: string; darkText: string } {
    const c = (category || "").toLowerCase();
    
    if (c.includes("game") || c.includes("play")) {
      return { bg: "bg-pink-50/70", text: "text-pink-600", accent: "pink", darkText: "hover:text-pink-700" };
    }
    if (c.includes("security") || c.includes("crypt")) {
      return { bg: "bg-red-50/70", text: "text-red-600", accent: "red", darkText: "hover:text-red-700" };
    }
    if (c.includes("algo") || c.includes("structure")) {
      return { bg: "bg-sky-50/70", text: "text-sky-600", accent: "sky", darkText: "hover:text-sky-700" };
    }
    if (c.includes("art") || c.includes("draw") || c.includes("turtle")) {
      return { bg: "bg-teal-50/70", text: "text-teal-600", accent: "teal", darkText: "hover:text-teal-700" };
    }
    if (c.includes("time") || c.includes("automation") || c.includes("sys")) {
      return { bg: "bg-indigo-50/70", text: "text-indigo-600", accent: "indigo", darkText: "hover:text-indigo-700" };
    }

    // Default Fallback: Peach color scheme
    return { bg: "bg-peach/10", text: "text-[#E07A5F]", accent: "peach", darkText: "hover:text-[#c45f44]" };
  },

  /**
   * Generates a safe descriptive summary text with ellipsis if exceeding max characters.
   */
  truncateText(text: string, maxLength: number = 100): string {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + "...";
  },

  /**
   * Normalizable splitting factor converting raw tags comma lists into polished deduplicated arrays.
   */
  parseTags(rawTags: string): string[] {
    if (!rawTags) return [];
    return rawTags
      .split(/[\s,]+/)
      .map(tag => tag.replace(/#/g, "").trim().toLowerCase())
      .filter(tag => tag.length > 0 && tag.length < 25);
  },

  /**
   * Translates file byte numbers into elegant human-readable label indices.
   */
  formatBytes(bytes: number, decimals: number = 1): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  }
};
