/**
 * Reusable and resilient Pyodide Web Worker controller.
 * Manages the background worker lifecycle, redirects real-time stdin/stdout,
 * triggers input UI elements, and supports force-terminating infinite loops.
 */

export interface ExecutionResult {
  success: boolean;
  duration: number; // in ms
  stdout: string[];
  stderr: string[];
  error?: string;
  traces?: any[];
}

type OnStdoutListener = (text: string) => void;
type OnStderrListener = (text: string) => void;
type OnInputRequestedListener = (prompt: string, runId: string) => void;
type OnStatusListener = (status: { type: string; text: string }) => void;

class PyodideManager {
  private worker: Worker | null = null;
  private currentRunId = "";
  private resolveExecution: ((res: ExecutionResult) => void) | null = null;
  
  private isInitializing = false;
  private isReady = false;
  private readyPromise: Promise<void> | null = null;
  private readyResolve: (() => void) | null = null;
  
  private stdoutListeners: Set<OnStdoutListener> = new Set();
  private stderrListeners: Set<OnStderrListener> = new Set();
  private inputRequestedListeners: Set<OnInputRequestedListener> = new Set();
  private statusListeners: Set<OnStatusListener> = new Set();

  private collectedStdout: string[] = [];
  private collectedStderr: string[] = [];
  private startTime = 0;
  private isWaitingInput = false;
  private longRunningTimeoutId: NodeJS.Timeout | null = null;

  constructor() {
    this.registerServiceWorker();

    // Warm-preload Pyodide in the background after a delay
    setTimeout(() => {
      if (!this.worker && !this.isInitializing && !this.isReady) {
        this.initWorker();
      }
    }, 1500);
  }

  /**
   * Safe registration of background Service Worker for interactive stdin responses.
   */
  private async registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });
        console.log("Stdin Service Worker registered successfully: ", registration.scope);
      } catch (err) {
        console.error("Failed registering service worker: ", err);
      }
    }
  }

  /**
   * Initializes or recreates the background Web Worker thread.
   */
  public initWorker() {
    if (this.worker) {
      this.worker.terminate();
    }

    this.worker = new Worker(new URL("./pyodideWorker.ts", import.meta.url));

    this.isInitializing = true;
    this.isReady = false;
    this.readyPromise = new Promise((resolve) => {
      this.readyResolve = resolve;
    });

    this.worker.onmessage = (event: MessageEvent) => {
      const { type, text, status, runId, prompt, success, duration, error, traces } = event.data;

      // Ensure we only process messages matching the active execution session where appropriate
      if (runId && runId !== this.currentRunId && type !== "STATUS" && type !== "INIT_COMPLETE") {
        return;
      }

      switch (type) {
        case "INIT_COMPLETE":
          this.isInitializing = false;
          this.isReady = true;
          if (this.readyResolve) {
            this.readyResolve();
            this.readyResolve = null;
          }
          break;

        case "STATUS":
          this.statusListeners.forEach((l) => l({ type: status, text: text }));
          break;

        case "STDOUT":
          this.collectedStdout.push(text);
          this.stdoutListeners.forEach((l) => l(text));
          break;

        case "STDERR":
          this.collectedStderr.push(text);
          this.stderrListeners.forEach((l) => l(text));
          break;

        case "INPUT_REQUEST":
          this.isWaitingInput = true;
          this.inputRequestedListeners.forEach((l) => l(prompt || "", runId));
          break;

        case "RUN_COMPLETE":
          this.isWaitingInput = false;
          if (this.longRunningTimeoutId) {
            clearTimeout(this.longRunningTimeoutId);
            this.longRunningTimeoutId = null;
          }
          if (this.resolveExecution) {
            this.resolveExecution({
              success,
              duration,
              stdout: [...this.collectedStdout],
              stderr: [...this.collectedStderr],
              error,
              traces,
            });
            this.resolveExecution = null;
          }
          break;

        case "TURTLE_LIVE_TRACE":
          // Can be used for live trace updates if needed
          break;
      }
    };

    // Initialize Pyodide WASM environment in the background
    this.worker.postMessage({ type: "INIT" });
  }

  /**
   * Restarts the worker instantly if locked or user hits "Stop/Reset Code".
   */
  public stop() {
    this.isWaitingInput = false;
    
    // Terminate worker if it exists
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }

    // Reset initialization state to allow lazy re-initialization
    this.isInitializing = false;
    this.isReady = false;
    this.readyPromise = null;
    this.readyResolve = null;

    if (this.longRunningTimeoutId) {
      clearTimeout(this.longRunningTimeoutId);
      this.longRunningTimeoutId = null;
    }
    
    if (this.resolveExecution) {
      this.resolveExecution({
        success: false,
        duration: 0,
        stdout: [...this.collectedStdout],
        stderr: [...this.collectedStderr, "⚠️ Execution force-stopped by user."],
        error: "Execution force-stopped.",
      });
      this.resolveExecution = null;
    }
  }

  public addStdoutListener(listener: OnStdoutListener) {
    this.stdoutListeners.add(listener);
  }

  public removeStdoutListener(listener: OnStdoutListener) {
    this.stdoutListeners.delete(listener);
  }

  public addStderrListener(listener: OnStderrListener) {
    this.stderrListeners.add(listener);
  }

  public removeStderrListener(listener: OnStderrListener) {
    this.stderrListeners.delete(listener);
  }

  public addInputRequestedListener(listener: OnInputRequestedListener) {
    this.inputRequestedListeners.add(listener);
  }

  public removeInputRequestedListener(listener: OnInputRequestedListener) {
    this.inputRequestedListeners.delete(listener);
  }

  public addStatusListener(listener: OnStatusListener) {
    this.statusListeners.add(listener);
  }

  public removeStatusListener(listener: OnStatusListener) {
    this.statusListeners.delete(listener);
  }

  /**
   * Resumes the synchronous background thread by responding to Service Worker fetch.
   */
  public submitStdin(value: string) {
    this.isWaitingInput = false;
    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: "INPUT_RESPONSE",
        id: this.currentRunId,
        value: value,
      });
    }
  }

  /**
   * Executes Python code asynchronously on the web worker.
   */
  public async runCode(code: string): Promise<ExecutionResult> {
    // If a request is already running, terminate it
    if (this.resolveExecution) {
      this.stop();
    }

    // Lazy initialization of worker
    if (!this.worker) {
      this.initWorker();
    }

    // Await ready state
    if (this.readyPromise) {
      await this.readyPromise;
    }

    this.currentRunId = `run_${Date.now()}`;
    this.collectedStdout = [];
    this.collectedStderr = [];
    this.startTime = performance.now();

    // Long-Running Code Warning
    this.longRunningTimeoutId = setTimeout(() => {
      if (this.resolveExecution) {
        this.stderrListeners.forEach(l => l("\n⚠️ Long-running code detected...\n"));
      }
    }, 60000);

    return new Promise((resolve) => {
      this.resolveExecution = resolve;
      if (this.worker && this.isReady) {
        this.worker.postMessage({
          type: "RUN",
          code,
          id: this.currentRunId,
        });
      } else {
        // Fallback if worker still isn't ready
        resolve({
          success: false,
          duration: 0,
          stdout: [],
          stderr: ["⚠️ Worker failed to initialize."],
          error: "Worker not ready.",
        });
      }
    });
  }

  public getIsWaitingInput() {
    return this.isWaitingInput;
  }

  public getCurrentRunId() {
    return this.currentRunId;
  }
}

export const pyRuntimeManager = new PyodideManager();
