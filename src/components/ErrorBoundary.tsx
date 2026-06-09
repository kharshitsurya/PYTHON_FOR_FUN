import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
  name?: string; // Descriptive name (e.g., "Python Executor", "Tiptap Editor")
  size?: "small" | "medium" | "large";
  onReset?: () => void;
  onCatch?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[ErrorBoundary - ${this.props.name || "Default"}] Caught an unhandled error:`, error, errorInfo);
    if (this.props.onCatch) {
      try {
        this.props.onCatch(error, errorInfo);
      } catch (err) {
        console.error("Failed to run onCatch hook in ErrorBoundary", err);
      }
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const systemName = this.props.name || "Isolated System";
      const layoutSize = this.props.size || "medium";

      if (layoutSize === "small") {
        return (
          <div className="flex items-center justify-between gap-3 p-3 bg-red-50 border border-red-100 rounded-xl text-red-800 text-xs font-sans">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span className="font-medium text-red-900 leading-snug line-clamp-1">
                {systemName} failed to load
              </span>
            </div>
            <button
              onClick={this.handleReset}
              className="inline-flex items-center gap-1.5 px-2 py-1 bg-red-100 hover:bg-red-200 text-red-950 rounded-lg text-[10px] font-bold tracking-tight transition"
              title="Reset component state"
              type="button"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          </div>
        );
      }

      if (layoutSize === "medium") {
        return (
          <div className="p-6 bg-slate-50 border border-slate-200/80 rounded-2xl shadow-sm text-center max-w-lg mx-auto my-4 font-sans">
            <div className="w-12 h-12 bg-amber-50 border border-amber-200 rounded-full flex items-center justify-center mx-auto mb-4 text-amber-500">
              <AlertCircle className="w-6 h-6" />
            </div>
            
            <h4 className="text-sm font-bold text-slate-800 mb-1">
              {systemName} module encountered an issue
            </h4>
            
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto mb-4 font-light">
              This component encountered a rendering error, but the rest of the application is running safely. Click below to try reloading this system.
            </p>

            {this.state.error && (
              <div className="mb-4 bg-slate-100 p-2.5 rounded-lg border border-slate-200 text-left max-h-32 overflow-y-auto">
                <code className="text-[10px] font-mono text-slate-605 block whitespace-pre-wrap leading-normal">
                  {this.state.error.toString()}
                </code>
              </div>
            )}

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={this.handleReset}
                className="flex items-center gap-2 px-4 py-2 bg-[#5F8F97] hover:bg-[#4d7981] text-white rounded-xl text-xs font-bold transition shadow-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Block</span>
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition"
              >
                Reload App
              </button>
            </div>
          </div>
        );
      }

      // Large Layout (Full screen/Full page replacement)
      return (
        <div className="py-16 px-4 md:px-8 text-center bg-white border border-slate-100 rounded-3xl shadow-sm max-w-xl mx-auto my-12 font-sans">
          <div className="w-16 h-16 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
            <AlertCircle className="w-8 h-8" />
          </div>
          
          <h2 className="text-2xl font-black text-slate-800 tracking-tight mb-2 col-indigo-900">
            System Degradation Encountered
          </h2>
          
          <p className="text-sm text-slate-505 font-light leading-relaxed max-w-sm mx-auto mb-6">
            A critical error occurred while loading the {systemName} page. However, our safety layers successfully isolated the crash to protect your credentials and unsaved platform edits.
          </p>

          {this.state.error && (
            <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-left max-h-48 overflow-y-auto shadow-inner">
              <span className="text-[10px] font-mono font-bold text-red-500 uppercase block mb-1">Diagnostic Report:</span>
              <code className="text-xs font-mono text-slate-600 block whitespace-pre-wrap leading-relaxed">
                {this.state.error.stack ? this.state.error.stack.split("\n").slice(0, 3).join("\n") : this.state.error.toString()}
              </code>
            </div>
          )}

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="px-5 py-2.5 bg-[#FF9B6A] hover:bg-[#e88a59] text-white rounded-xl text-sm font-bold transition shadow-md shadow-[#FF9B6A]/10 flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry / Recover</span>
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-sm font-bold transition"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
