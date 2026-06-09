import { TurtleTraceCommand } from "../types";
import { toCanvas } from "./coordinateTransformer";

export * from "../types";

class TurtleRuntimeEngine {
  private traces: TurtleTraceCommand[] = [];

  public getTraces(): TurtleTraceCommand[] {
    return this.traces;
  }

  public clearTraces() {
    this.traces = [];
  }

  public addTrace(cmd: TurtleTraceCommand) {
    this.traces.push(cmd);
  }

  /**
   * Translates Python standard coordinate spaces into standard 500x400 HTML5 Canvas scale.
   */
  public getCanvasCoords(pythonX: number, pythonY: number, canvasWidth?: number, canvasHeight?: number): { x: number; y: number } {
    return toCanvas(pythonX, pythonY, canvasWidth, canvasHeight);
  }
}

export const turtleRuntimeEngine = new TurtleRuntimeEngine();
