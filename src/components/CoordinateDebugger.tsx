import React from 'react';

const CANVAS_WIDTH = 500;
const CANVAS_HEIGHT = 400;

interface CoordinateDebuggerProps {
  canvasWidth: number;
  canvasHeight: number;
  mousePos?: { x: number; y: number } | null;
}

export const CoordinateDebugger: React.FC<CoordinateDebuggerProps> = ({ 
  canvasWidth, 
  canvasHeight,
  mousePos
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none opacity-50">
      {/* Grid Lines */}
      {Array.from({ length: 11 }).map((_, i) => (
        <div key={i} className="absolute border-slate-500/30" style={{
            left: `${(i / 10) * 100}%`,
            top: 0,
            bottom: 0,
            borderLeft: '1px solid currentColor'
        }}></div>
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="absolute border-slate-500/30" style={{
            top: `${(i / 8) * 100}%`,
            left: 0,
            right: 0,
            borderTop: '1px solid currentColor'
        }}></div>
      ))}
      
      {/* Axis Lines */}
      <div className="absolute bg-red-400" style={{ left: '50%', top: 0, bottom: 0, width: '1px' }}></div>
      <div className="absolute bg-red-400" style={{ top: '50%', left: 0, right: 0, height: '1px' }}></div>

      {/* Readout */}
      {mousePos && (
        <div className="absolute top-2 left-2 bg-black/70 text-white text-[10px] p-2 rounded pointer-events-auto">
          Canvas: {Math.round(mousePos.x)}, {Math.round(mousePos.y)}
          <br />
          Turtle: {Math.round(mousePos.x - CANVAS_WIDTH/2)}, {Math.round(CANVAS_HEIGHT/2 - mousePos.y)}
        </div>
      )}
    </div>
  );
};
