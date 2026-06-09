import { pyRuntimeManager, ExecutionResult } from "../runtime/pyodideManager";

/**
 * previewService
 * Interfaces with execution environments (Pyodide, workers, canvas engines)
 * and formats streaming stdout/stdin feeds for terminal rendering panels.
 */
export const previewService = {
  /**
   * Executes Python code asynchronously on the web worker.
   */
  async executeCode(code: string): Promise<ExecutionResult> {
    return await pyRuntimeManager.runCode(code);
  },

  /**
   * Safe termination of execution environments (cancels loops or infinite logs).
   */
  stopExecution(): void {
    pyRuntimeManager.stop();
  },

  /**
   * Registers a listener to process stdout streams in real-time.
   * Returns a cleanup closure function.
   */
  listenToStdout(onStdout: (text: string) => void): () => void {
    pyRuntimeManager.addStdoutListener(onStdout);
    return () => {
      pyRuntimeManager.removeStdoutListener(onStdout);
    };
  },

  /**
   * Registers a listener to process stderr streams in real-time.
   * Returns a cleanup closure function.
   */
  listenToStderr(onStderr: (text: string) => void): () => void {
    pyRuntimeManager.addStderrListener(onStderr);
    return () => {
      pyRuntimeManager.removeStderrListener(onStderr);
    };
  },

  /**
   * Registers a listener to detect and trigger input requirements prompt blocks.
   * Returns a cleanup closure function.
   */
  listenToInputRequest(onInputRequested: (prompt: string, runId: string) => void): () => void {
    pyRuntimeManager.addInputRequestedListener(onInputRequested);
    return () => {
      pyRuntimeManager.removeInputRequestedListener(onInputRequested);
    };
  },

  /**
   * Registers a listener to monitor initialization or worker status metrics.
   * Returns a cleanup closure function.
   */
  listenToStatus(onStatus: (status: { type: string; text: string }) => void): () => void {
    pyRuntimeManager.addStatusListener(onStatus);
    return () => {
      pyRuntimeManager.removeStatusListener(onStatus);
    };
  },

  /**
   * Responds to an input request.
   */
  submitStdin(value: string): void {
    pyRuntimeManager.submitStdin(value);
  },

  /**
   * Generates step logs mimicking execution for custom student walkthroughs/previews.
   */
  generateMockConsoleLogs(type: "rpg" | "pomodoro" | "cipher" | "generic"): string[] {
    switch (type) {
      case "rpg":
        return [
          "🧙 Welcome, Guido! Your adventure begins.",
          "🛡️ Encounter! A wild Red Slime emerges (HP: 40, Attack: 8)",
          "⚔️ You swing your sword and deal 15 damage!",
          "💥 The Red Slime strikes back, dealing 8 scratch damage.",
          "🎒 You open your bag and choose: 'Health Potion'.",
          "✨ Regenerated 50 HP! Current health: 100/100",
          "⚔️ With a final slash, you deal 25 critical damage!",
          "🏆 Red Slime defeated! You looted 12 Gold Pieces."
        ];
      case "pomodoro":
        return [
          "⏱️ Starting Pomodoro Focus Session...",
          "[##########] 24:59 remaining",
          "[#########_] 24:58 remaining",
          "... [23.5 minutes skipped for preview] ...",
          "🔔 Work session finished! Keep exploring.",
          "🍵 Short Break time! Take 5 deep breaths."
        ];
      case "cipher":
        return [
          "🔒 Initiating CypherPad encryption matrix...",
          "🔑 Input Key Salt established: 'FunWithTurtle' (Shift scale: 14)",
          "Source: 'Python is beautiful and creative!'",
          "Lock  : 'Dmhvcb wg psgibhiziz obr qfsohwjs!'",
          "📂 Writing secure payload to 'vault.txt'...",
          "Unlock: 'Python is beautiful and creative!'"
        ];
      default:
        return [
          "🐍 Loading Python system interpreter binaries...",
          "✔ Modules successfully bound.",
          "Process completed with exit code: 0"
        ];
    }
  }
};
