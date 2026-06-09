/**
 * editorService
 * Provides code analysis, syntax metrics audits, templates,
 * and support operations for the Python/Turtle editor components.
 */
export const editorService = {
  /**
   * Performs quick line-level scans of Python scripts to calculate difficulty parameters or count metrics.
   */
  analyzePythonCode(code: string): {
    linesOfCode: number;
    commentLines: number;
    functionsDetected: string[];
    importsDetected: string[];
    hasLoop: boolean;
    hasRecursion: boolean;
    hasClasses: boolean;
  } {
    if (!code) {
      return {
        linesOfCode: 0,
        commentLines: 0,
        functionsDetected: [],
        importsDetected: [],
        hasLoop: false,
        hasRecursion: false,
        hasClasses: false
      };
    }

    const lines = code.split("\n");
    let loc = 0;
    let comments = 0;
    const functions: string[] = [];
    const imports: string[] = [];
    let hasLoop = false;
    let hasRecursion = false;
    let hasClasses = false;

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) return;

      if (trimmed.startsWith("#")) {
        comments++;
      } else {
        loc++;
      }

      // Check imports
      if (trimmed.startsWith("import ") || trimmed.startsWith("from ")) {
        imports.push(trimmed);
      }

      // Check functions
      if (trimmed.startsWith("def ")) {
        const funcName = trimmed.replace("def ", "").split("(")[0].trim();
        functions.push(funcName);
      }

      // Check loops or classes
      if (trimmed.startsWith("for ") || trimmed.startsWith("while ")) {
        hasLoop = true;
      }
      if (trimmed.startsWith("class ")) {
        hasClasses = true;
      }
    });

    // Check recursion: Simple heuristic where a function name is called again inside its subsequent blocks
    functions.forEach(name => {
      if (code.match(new RegExp(`def\\s+${name}[\\s\\S]+return\\s+${name}\\(`, "g")) ||
          code.match(new RegExp(`def\\s+${name}[\\s\\S]+${name}\\(`, "g"))) {
        hasRecursion = true;
      }
    });

    return {
      linesOfCode: loc,
      commentLines: comments,
      functionsDetected: functions,
      importsDetected: imports,
      hasLoop,
      hasRecursion,
      hasClasses
    };
  },

  /**
   * Checks code strings against generic safety guidelines to notify users of potential blockages.
   */
  inspectSecurities(code: string): { isClean: boolean; reason?: string } {
    const dangerousPatterns = [
      { pattern: /__import__\s*\(\s*['"]os['"]\s*\)/, reason: "Manual bypass importing of 'os' module detected." },
      { pattern: /subprocess\.(Popen|run|call|check_output)/, reason: "Direct execution of subshells is blocked." },
      { pattern: /sys\.modules/, reason: "Runtime systems hijacking attempts are blocked." },
      { pattern: /eval\s*\(/, reason: "Use of insecure 'eval()' function evaluations is discouraged." },
      { pattern: /exec\s*\(/, reason: "Use of insecure 'exec()' function compilation is blocked." }
    ];

    for (const d of dangerousPatterns) {
      if (d.pattern.test(code)) {
        return { isClean: false, reason: d.reason };
      }
    }

    return { isClean: true };
  },

  /**
   * Generates highly functional boilerplate mock templates based on requested categories to support creative starters.
   */
  getBoilerplate(type: "fizzbuzz" | "turtle_star" | "turtle_mesh" | "empty_python" | "empty_turtle"): string {
    switch (type) {
      case "fizzbuzz":
        return `# FizzBuzz with custom dictionaries\ndef run_fizzbuzz(limit):\n    for i in range(1, limit + 1):\n        ans = ""\n        if i % 3 == 0: ans += "Fizz"\n        if i % 5 == 0: ans += "Buzz"\n        print(f"{i} -> {ans or i}")\n\nrun_fizzbuzz(15)`;
      case "turtle_star":
        return `# Cosmic Starburst drawing script\nspeed(10)\ncolor("#FF9B6A")\nfor i in range(36):\n    width(i // 10 + 1)\n    forward(100)\n    left(170)\n    color("#5F8F97" if i % 2 == 0 else "#FF9B6A")`;
      case "turtle_mesh":
        return `# Neon Matrix Mesh\nspeed(10)\nwidth(2)\nfor i in range(40):\n    color("#5F8F97" if i % 2 == 0 else "#FF9B6A")\n    for _ in range(4):\n        forward(i * 5)\n        right(90)\n    right(15)`;
      case "empty_turtle":
        return `# Simple Turtle Playground\nspeed(6)\ncolor("#5F8F97")\nwidth(3)\n\n# Your creative strokes go here!`;
      default:
        return `# Hello, Python Star!\n\ndef greet():\n    print("Welcome to Python for Fun!")\n\ngreet()`;
    }
  }
};
