/// <reference no-default-lib="true"/>
/// <reference lib="webworker" />
/// <reference lib="es2020" />

// TypeScript-safe Web Worker running Pyodide in a background thread
importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.1/full/pyodide.js");

let pyodide: any = null;
let currentRunId = "";
let isInitializing = false;
let turtleTraces: any[] = [];

// Helper to center coordinate translations matching TurtleCanvas configuration
const getCanvasCoords = (pythonX: number, pythonY: number): { x: number; y: number } => {
  return {
    x: 250 + pythonX,
    y: 200 - pythonY,
  };
};

async function initPyodideInWorker() {
  if (pyodide || isInitializing) return;
  isInitializing = true;
  postMessage({ type: "STATUS", status: "initializing", text: "Initializing WebAssembly runtime..." });

  try {
    const py = await (self as any).loadPyodide({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.1/full/",
      stdout: (text: string) => {
        postMessage({ type: "STDOUT", text, runId: currentRunId });
      },
      stderr: (text: string) => {
        postMessage({ type: "STDERR", text, runId: currentRunId });
      },
    });

    pyodide = py;
    
    // Setup synchronous stdin input bridge
    (self as any)._pyodideStdinPrompt = (promptText: string) => {
      // Stream input request back to React main thread so UI highlights the input console/bar
      postMessage({ type: "INPUT_REQUEST", prompt: promptText || "Input requested:", runId: currentRunId });

      // Block background thread synchronously using an XHR GET to service worker stream
      const xhr = new XMLHttpRequest();
      xhr.open("GET", `/api-stdin/read?id=${encodeURIComponent(currentRunId)}&cb=${Date.now()}`, false);
      xhr.send(null);

      // Return user input value received in standard text form
      return xhr.responseText;
    };

    // Override builtins inside Python environment
    await pyodide.runPythonAsync(`
import js
import builtins
import sys

def bridged_input(prompt=""):
    if prompt:
        sys.stdout.write(prompt)
        sys.stdout.flush()
    user_val = js._pyodideStdinPrompt(prompt)
    sys.stdout.write(user_val + "\\n")
    sys.stdout.flush()
    return user_val

builtins.input = bridged_input

# Protect scope by limiting subprocess modules
dangerous_modules = ["subprocess", "ctypes"]
orig_import = builtins.__import__

def sandboxed_import(name, globals=None, locals=None, fromlist=(), level=0):
    if name in dangerous_modules:
        raise ImportError(f"Permission denied: Import of '{name}' is restricted in this sandboxed playground.")
    return orig_import(name, globals, locals, fromlist, level)

builtins.__import__ = sandboxed_import
`);

    // Injected Custom Turtle Graphics Framework Module
    (self as any)._addPyodideTurtleTrace = (cmd: any) => {
      const type = cmd.get("type");
      const plainCmd: any = {
        type: type,
        x1: cmd.get("x1"),
        y1: cmd.get("y1"),
        x2: cmd.get("x2"),
        y2: cmd.get("y2"),
        isDown: cmd.get("isDown"),
        color: cmd.get("color"),
        width: cmd.get("width"),
      };

      if (cmd.has("points")) {
        const rawPoints = cmd.get("points");
        const pointsArray: [number, number][] = [];
        if (rawPoints && typeof rawPoints.toJs === "function") {
          const jsPoints = rawPoints.toJs();
          for (let i = 0; i < jsPoints.length; i++) {
            pointsArray.push([jsPoints[i][0], jsPoints[i][1]]);
          }
        }
        plainCmd.points = pointsArray;
      }

      turtleTraces.push(plainCmd);
      // Optional: Stream real-time trace updates back to main thread
      postMessage({ type: "TURTLE_LIVE_TRACE", trace: plainCmd, runId: currentRunId });
    };

    await pyodide.runPythonAsync(`
import sys
import math
from types import ModuleType
import js

# Initiate module mapping
turtle_mod = ModuleType("turtle")

class TurtleState:
    def __init__(self):
        self.x = 0.0
        self.y = 0.0
        self.heading = 0.0
        self.pen_down = True
        self.color_val = "#FF9B6A"
        self.fill_color_val = "#FF9B6A"
        self.line_size = 2.0
        self.active_speed = 3
        self.filling = False
        self.fill_polygon_points = []
        self.shown = True

state = TurtleState()

class Turtle:
    def __init__(self):
        pass
    def forward(self, d): forward(d)
    def backward(self, d): backward(d)
    def left(self, a): left(a)
    def right(self, a): right(a)
    def goto(self, x, y=None): goto(x, y)
    def setposition(self, x, y=None): goto(x, y)
    def setheading(self, h): setheading(h)
    def penup(self): penup()
    def pendown(self): pendown()
    def color(self, *args): color(*args)
    def pencolor(self, *args): pencolor(*args)
    def fillcolor(self, *args): fillcolor(*args)
    def speed(self, s): speed(s)
    def pensize(self, w): pensize(w)
    def width(self, w): pensize(w)
    def circle(self, r, e=360, s=None): circle(r, e, s)
    def begin_fill(self): begin_fill()
    def end_fill(self): end_fill()
    def home(self): home()
    def reset(self): reset()
    def clear(self): clear()
    def hideturtle(self): hideturtle()
    def showturtle(self): showturtle()
    def dot(self, size=None, *color): dot(size, *color)
    def stamp(self): pass
    def shape(self, name=None): pass
    def write(self, arg, move=False, align="left", font=("Arial", 12, "normal")):
        write(arg, move, align, font)

class Screen:
    def __init__(self):
        pass
    def setup(self, width=None, height=None, startx=None, starty=None): pass
    def bgcolor(self, *args): pass
    def title(self, titlestring=None): pass
    def tracer(self, n=None, delay=None): pass
    def update(self): pass
    def clearscreen(self): pass
    def bye(self): pass
    def exitonclick(self): pass
    def mainloop(self): pass

def tracer(n=None, delay=None): pass
def mainloop(): pass
def bgcolor(*args): pass

def dot(size=None, *color):
    if size is None:
        size = max(state.line_size + 4, 3 * state.line_size)
    
    fill_c = color[0] if color else state.fill_color_val
    
    trace_data = {
        "type": "dot",
        "x": state.x,
        "y": state.y,
        "size": float(size),
        "color": fill_c
    }
    js._addPyodideTurtleTrace(js.Map.new(trace_data.items()))

def write(arg, move=False, align="left", font=("Arial", 12, "normal")):
    family = font[0] if len(font) > 0 else "Arial"
    size = font[1] if len(font) > 1 else 12
    type_ = font[2] if len(font) > 2 else "normal"
    font_str = f"{type_} {size}px {family}"
    
    trace_data = {
        "type": "write",
        "x": state.x,
        "y": state.y,
        "text": str(arg),
        "align": align,
        "font": font_str,
        "color": state.color_val
    }
    js._addPyodideTurtleTrace(js.Map.new(trace_data.items()))

def forward(distance):
    rad = math.radians(state.heading)
    next_x = state.x + distance * math.cos(rad)
    next_y = state.y + distance * math.sin(rad)
    
    trace_data = {
        "type": "line",
        "x1": state.x,
        "y1": state.y,
        "x2": next_x,
        "y2": next_y,
        "isDown": state.pen_down,
        "color": state.color_val,
        "width": state.line_size
    }
    
    if state.filling:
        state.fill_polygon_points.append((next_x, next_y))
        
    js._addPyodideTurtleTrace(js.Map.new(trace_data.items()))
    state.x = next_x
    state.y = next_y

def backward(distance):
    forward(-distance)

def right(angle):
    state.heading = (state.heading - angle) % 360

def left(angle):
    state.heading = (state.heading + angle) % 360

def penup():
    state.pen_down = False

def pendown():
    state.pen_down = True

def speed(s):
    state.active_speed = s

def pensize(width):
    state.line_size = float(width)

def color(*args):
    if len(args) == 0:
        return (state.color_val, state.fill_color_val)
    elif len(args) == 1:
        c = str(args[0])
        state.color_val = c
        state.fill_color_val = c
    elif len(args) == 2:
        state.color_val = str(args[0])
        state.fill_color_val = str(args[1])
    
    trace_data = {
        "type": "line",
        "x1": state.x,
        "y1": state.y,
        "x2": state.x,
        "y2": state.y,
        "isDown": False,
        "color": state.color_val,
        "width": state.line_size
    }
    js._addPyodideTurtleTrace(js.Map.new(trace_data.items()))

def fillcolor(*args):
    if len(args) > 0:
        state.fill_color_val = str(args[0])

def pencolor(*args):
    if len(args) > 0:
        state.color_val = str(args[0])

def setheading(to_angle):
    state.heading = float(to_angle) % 360

def goto(x, y=None):
    if y is None and (isinstance(x, list) or isinstance(x, tuple)):
        y = x[1]
        x = x[0]
    
    next_x = float(x)
    next_y = float(y)
    
    trace_data = {
        "type": "line",
        "x1": state.x,
        "y1": state.y,
        "x2": next_x,
        "y2": next_y,
        "isDown": state.pen_down,
        "color": state.color_val,
        "width": state.line_size
    }
    
    if state.filling:
        state.fill_polygon_points.append((next_x, next_y))
        
    js._addPyodideTurtleTrace(js.Map.new(trace_data.items()))
    state.x = next_x
    state.y = next_y

def position():
    return (state.x, state.y)

def pos():
    return position()

def heading():
    return state.heading

def xcor():
    return state.x

def ycor():
    return state.y

def isdown():
    return state.pen_down

def hideturtle():
    state.shown = False

def showturtle():
    state.shown = True

def ht(): hideturtle()
def st(): showturtle()

def home():
    setheading(0)
    goto(0.0, 0.0)

def begin_fill():
    state.filling = True
    state.fill_polygon_points = [(state.x, state.y)]

def end_fill():
    state.filling = False
    if len(state.fill_polygon_points) > 1:
        trace_data = {
            "type": "fill",
            "color": state.fill_color_val,
            "points": state.fill_polygon_points
        }
        js._addPyodideTurtleTrace(js.Map.new(trace_data.items()))
    state.fill_polygon_points = []

# Math emulation helper for circle()
def circle(radius, extent=360, steps=None):
    if steps is None:
        frac = abs(extent) / 360.0
        steps = 1 + int(min(11 + abs(radius) / 6.0, 59.0) * frac)

    w = float(extent) / steps
    w2 = w / 2.0

    l = 2.0 * abs(radius) * math.sin(math.radians(abs(w2)))

    if radius < 0:
        w = -w
        w2 = -w2

    left(w2)

    for i in range(steps):
        forward(l)
        left(w)

    right(w2)

# Bind aliased functions
fd = forward
backward = backward
bk = backward
back = backward
right = right
rt = right
left = left
lt = left
penup = penup
pu = penup
up = penup
pendown = pendown
pd = pendown
down = pendown
pensize = pensize
width = pensize
setpos = goto
setposition = goto
seth = setheading

def clear(): pass
def reset(): home()
def done(): pass
def mainloop(): pass

# Register functions directly on the mock module
for name, val in list(globals().items()):
    if name not in ["sys", "math", "ModuleType", "js", "TurtleState", "state"] and not name.startswith("_"):
        setattr(turtle_mod, name, val)

sys.modules["turtle"] = turtle_mod
`);

    isInitializing = false;
    postMessage({ type: "STATUS", status: "ready", text: "Interactive Python runtime loaded successfully!" });
  } catch (err: any) {
    isInitializing = false;
    postMessage({ type: "STATUS", status: "error", text: `Failed starting WebAssembly container: ${err.message || String(err)}` });
  }
}

self.onmessage = async (event: MessageEvent) => {
  const { type, code, id } = event.data;

  if (type === "INIT") {
    await initPyodideInWorker();
    postMessage({ type: "INIT_COMPLETE" });
    return;
  }

  if (type === "RUN") {
    currentRunId = id;
    turtleTraces = [];
    
    if (!pyodide) {
      await initPyodideInWorker();
    }

    postMessage({ type: "STATUS", status: "running", text: "Running Python script..." });
    const startTime = performance.now();

    try {
      // Execute the script
      await pyodide.runPythonAsync(`
import sys
import builtins

# Execute standard input code
exec(${JSON.stringify(code)}, sys.modules["__main__"].__dict__)
`);
      const duration = Math.round(performance.now() - startTime);
      postMessage({
        type: "RUN_COMPLETE",
        success: true,
        duration,
        runId: id,
        traces: turtleTraces
      });
    } catch (err: any) {
      const duration = Math.round(performance.now() - startTime);
      postMessage({
        type: "RUN_COMPLETE",
        success: false,
        error: err.message || String(err),
        duration,
        runId: id,
        traces: turtleTraces
      });
    }
  }
};
