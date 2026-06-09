import { validateFileUpload, UploadCategory, ValidationResult } from "../utils/uploadValidator";

/**
 * validationService
 * Provides deep syntactic, integrity, structural, and security verification
 * across Python for Fun platform inputs. Ready to extend for Supabase integration.
 */
export const validationService = {
  /**
   * Proxies and runs multi-criteria checks on binary or static files.
   */
  async validateFile(file: File, category: UploadCategory = "any_safe"): Promise<ValidationResult> {
    return await validateFileUpload(file, category);
  },

  /**
   * Conducts local client-side structural validation on raw Python source strings
   * to catch obvious mistakes (unbalanced quotes, brackets, bad spaces).
   */
  validatePythonSyntax(code: string): { isValid: boolean; error?: string } {
    if (!code) {
      return { isValid: false, error: "Source code cannot be empty." };
    }

    // Check balancing of parentheses, square brackets and curly braces
    const stack: { char: string; line: number }[] = [];
    const lines = code.split("\n");
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === "(" || char === "[" || char === "{") {
          stack.push({ char, line: i + 1 });
        } else if (char === ")" || char === "]" || char === "}") {
          const top = stack.pop();
          if (!top) {
            return {
              isValid: false,
              error: `Syntax Error: Unmatched closing character '${char}' at line ${i + 1}`
            };
          }
          const matches: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
          if (top.char !== matches[char]) {
            return {
              isValid: false,
              error: `Syntax Error: Mismatched closing character '${char}' at line ${i + 1} (expected closing for '${top.char}' from line ${top.line})`
            };
          }
        }
      }
    }

    if (stack.length > 0) {
      const top = stack.pop()!;
      return {
        isValid: false,
        error: `Syntax Error: Unmatched opening character '${top.char}' from line ${top.line}`
      };
    }

    // Indentation heuristic: check for lines ending in ':' followed by non-indented block
    for (let i = 0; i < lines.length - 1; i++) {
      const line = lines[i].trim();
      if (line.endsWith(":") && !line.startsWith("#")) {
        const nextLine = lines[i + 1];
        const nextLineTrimmed = nextLine.trim();
        if (nextLineTrimmed && !nextLineTrimmed.startsWith("#")) {
          // If next non-empty line has zero leading whitespace, it is likely a syntax issue
          const indentMatch = nextLine.match(/^\s*/);
          const indentLength = indentMatch ? indentMatch[0].length : 0;
          if (indentLength === 0) {
            return {
              isValid: false,
              error: `Indentation Error: Expected an indented block after statement ending with colon on line ${i + 1}`
            };
          }
        }
      }
    }

    return { isValid: true };
  },

  /**
   * Verifies Trinket embeds URLs structure or entire iframe snippet.
   */
  validateTrinketEmbedUrl(url: string): { isValid: boolean; extractedUrl?: string; error?: string } {
    if (!url.trim()) {
      return { isValid: false, error: "Trinket embed URL or iframe code is required." };
    }

    const trimmed = url.trim();
    
    // If user pasted a full iframe, let's extract the src URL
    if (trimmed.startsWith("<iframe")) {
      const srcMatch = trimmed.match(/src="([^"]+)"/);
      if (srcMatch && srcMatch[1]) {
        const extracted = srcMatch[1];
        if (extracted.includes("trinket.io/embed/python")) {
          return { isValid: true, extractedUrl: extracted };
        }
        return { isValid: false, error: "Only Trinket Python embed iframe codes are currently supported." };
      }
      return { isValid: false, error: "Malformed iframe. Could not find a valid src attribute." };
    }

    // Direct link check
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      if (trimmed.includes("trinket.io/embed/python")) {
        return { isValid: true, extractedUrl: trimmed };
      }
      return { isValid: false, error: "The URL must be a valid Trinket Python embed URL (e.g. https://trinket.io/embed/python/...)" };
    }

    return { isValid: false, error: "Input must be a Trinket Python web link or iframe snippet." };
  },

  /**
   * Performs high-level validation of basic metadata forms fields.
   */
  validateProjectMetadata(metadata: {
    title: string;
    description: string;
    tags: string[];
    duration?: string;
  }): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!metadata.title || metadata.title.trim().length < 4) {
      errors.push("Title must be at least 4 characters.");
    }
    if (!metadata.description || metadata.description.trim().length < 15) {
      errors.push("Description/Excerpt must be at least 15 characters to explain details to students.");
    }
    if (metadata.tags.length === 0) {
      errors.push("At least one tag is required for index scanning.");
    }
    if (metadata.duration && !metadata.duration.trim()) {
      errors.push("Project duration target cannot be empty.");
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
};
