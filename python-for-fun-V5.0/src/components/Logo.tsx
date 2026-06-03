import { ComponentProps } from "react";

interface LogoProps extends ComponentProps<"svg"> {
  type?: "full" | "icon" | "letters";
  className?: string;
}

export default function Logo({ type = "full", className = "w-12 h-12", ...props }: LogoProps) {
  // Brand Colors from the uploaded mockup:
  // Teal Accent: #0F6F74 (for "Python" and Snake Cross)
  // Orange/Peach Accent: #FF5A26 (for "for fun")
  
  const tealColor = "#0F6F74";
  const orangeColor = "#FF5A26";

  // 1. Beautiful high-fidelity Teal Snake Cross Icon
  if (type === "icon") {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        {...props}
      >
        {/* Symmetric rounded snake cross interlocking shapes */}
        <g stroke={tealColor} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
          {/* Top Snake segment */}
          <path
            d="M 60,60 L 60,35 C 60,20 68,12 80,12 C 92,12 100,20 100,35 L 100,48 C 100,56 92,64 80,64 L 60,64"
            className="opacity-95"
          />
          {/* Left / Bottom Snake segment */}
          <path
            d="M 60,60 L 60,85 C 60,100 52,108 40,108 C 28,108 20,100 20,85 L 20,72 C 20,64 28,56 40,56 L 60,56"
            className="opacity-95"
          />
          {/* Symmetrical Cross background structure to complete the plus-shape */}
          <path
            d="M 40,35 C 40,20 48,12 60,12 A 1 1 0 0Client 1 1"
            strokeWidth="0" // Helper placeholder for spacing
          />
          {/* Complete the block cross outer shapes with smooth flow */}
          <path d="M 40,12 C 51,12 60,20 60,32" />
          <path d="M 80,108 C 69,108 60,100 60,88" />
          <path d="M 12,40 C 12,51 20,60 32,60" />
          <path d="M 108,80 C 108,69 100,60 88,60" />
          
          {/* Horizontal arms */}
          <path d="M 32,40 H 88 C 100,40 108,48 108,60 C 108,72 100,80 88,80 H 32 C 20,80 12,72 12,60 C 12,48 20,40 32,40 Z" />
          {/* Vertical arms */}
          <path d="M 40,32 V 88 C 40,100 48,108 60,108 C 72,108 80,100 80,88 V 32 C 80,20 72,12 60,12 C 48,12 40,20 40,32 Z" />
        </g>
        
        {/* Two white separating lines to outline interlocking */}
        <path d="M 40,56 H 80" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
        <path d="M 60,32 V 88" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />

        {/* Eyes for the snakes inside the loops */}
        <circle cx="60" cy="30" r="5" fill={tealColor} />
        <circle cx="60" cy="90" r="5" fill={tealColor} />
      </svg>
    );
  }

  // Helper component to render sketchy lines inside letters
  const renderScribbles = (
    lines: { x1: number; y1: number; x2: number; y2: number }[],
    color: string
  ) => {
    return lines.map((l, i) => (
      <line
        key={i}
        x1={l.x1}
        y1={l.y1}
        x2={l.x2}
        y2={l.y2}
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.8"
      />
    ));
  };

  // 2. Sketched letters representing the user's handdrawn "Python for fun" text
  if (type === "letters") {
    return (
      <svg
        viewBox="0 0 380 90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        {...props}
      >
        {/* --- WORD 1: "Python" (Teal) --- */}
        <g stroke={tealColor} strokeLinecap="round" strokeLinejoin="round">
          {/* Letter P (x=10, y=55) */}
          <g transform="translate(10, 55)">
            <path d="M 0,0 V -42 C 0,-42 12,-42 18,-32 C 24,-22 18,-14 6,-14 H 0" strokeWidth="2.8" />
            <path d="M 1,-41 V 1" strokeWidth="1.2" opacity="0.75" />
            {renderScribbles([
              { x1: 2, y1: -38, x2: 12, y2: -28 },
              { x1: 2, y1: -28, x2: 12, y2: -18 },
              { x1: 10, y1: -36, x2: 18, y2: -26 },
              { x1: 2, y1: -10, x2: 2, y2: 0 },
            ], tealColor)}
          </g>

          {/* Letter y (x=42, y=55) */}
          <g transform="translate(42, 55)">
            <path d="M 0,-24 L 8,0 L 16,-24" strokeWidth="2.5" />
            <path d="M 8,0 C 8,8 4,14 -4,14" strokeWidth="2.5" />
            {renderScribbles([
              { x1: 2, y1: -20, x2: 6, y2: -12 },
              { x1: 10, y1: -20, x2: 14, y2: -12 },
              { x1: 6, y1: 2, x2: 2, y2: 10 },
            ], tealColor)}
          </g>

          {/* Letter t (x=68, y=55) */}
          <g transform="translate(68, 55)">
            <path d="M 6,-34 V 0 C 6,4 10,4 12,2" strokeWidth="2.5" />
            <path d="M 0,-24 H 14" strokeWidth="2.5" />
            {renderScribbles([
              { x1: 5, y1: -18, x2: 7, y2: -10 },
              { x1: 5, y1: -8, x2: 7, y2: -2 },
            ], tealColor)}
          </g>

          {/* Letter h (x=88, y=55) */}
          <g transform="translate(88, 55)">
            <path d="M 0,-38 V 0 M 0,-14 C 4,-20 12,-20 14,-14 V 0" strokeWidth="2.5" />
            {renderScribbles([
              { x1: 1, y1: -32, x2: 1, y2: -22 },
              { x1: 1, y1: -10, x2: 1, y2: -2 },
              { x1: 6, y1: -16, x2: 10, y2: -8 },
              { x1: 13, y1: -10, x2: 13, y2: -2 },
            ], tealColor)}
          </g>

          {/* Letter o (x=112, y=55) */}
          <g transform="translate(112, 55)">
            <path d="M 8,-20 C 14,-20 16,-14 16,-10 C 16,-6 14,0 8,0 C 2,0 0,-6 0,-10 C 0,-14 2,-20 8,-20 Z" strokeWidth="2.5" />
            {renderScribbles([
              { x1: 3, y1: -15, x2: 11, y2: -5 },
              { x1: 5, y1: -17, x2: 13, y2: -7 },
            ], tealColor)}
          </g>

          {/* Letter n (x=136, y=55) */}
          <g transform="translate(136, 55)">
            <path d="M 0,-20 V 0 M 0,-14 C 4,-20 12,-20 14,-14 V 0" strokeWidth="2.5" />
            {renderScribbles([
              { x1: 1, y1: -16, x2: 1, y2: -6 },
              { x1: 6, y1: -16, x2: 10, y2: -8 },
              { x1: 13, y1: -12, x2: 13, y2: -2 },
            ], tealColor)}
          </g>
        </g>

        {/* --- WORD 2: "for" (Orange) --- */}
        <g stroke={orangeColor} strokeLinecap="round" strokeLinejoin="round">
          {/* Letter f (x=175, y=55) */}
          <g transform="translate(175, 55)">
            <path d="M 12,-32 C 8,-32 4,-28 4,-20 V 0 M 0,-22 H 10" strokeWidth="2.5" />
            {renderScribbles([
              { x1: 3, y1: -16, x2: 5, y2: -8 },
              { x1: 3, y1: -8, x2: 5, y2: 0 },
            ], orangeColor)}
          </g>

          {/* Letter o (x=194, y=55) */}
          <g transform="translate(194, 55)">
            <path d="M 8,-20 C 14,-20 16,-14 16,-10 C 16,-6 14,0 8,0 C 2,0 0,-6 0,-10 C 0,-14 2,-20 8,-20 Z" strokeWidth="2.5" />
            {renderScribbles([
              { x1: 3, y1: -15, x2: 11, y2: -5 },
              { x1: 5, y1: -17, x2: 13, y2: -7 },
            ], orangeColor)}
          </g>

          {/* Letter r (x=218, y=55) */}
          <g transform="translate(218, 55)">
            <path d="M 0,-20 V 0 M 0,-14 C 3,-19 8,-19 10,-15" strokeWidth="2.5" />
            {renderScribbles([
              { x1: 1, y1: -14, x2: 1, y2: -4 },
              { x1: 3, y1: -16, x2: 7, y2: -11 },
            ], orangeColor)}
          </g>
        </g>

        {/* --- WORD 3: "fun" (Orange) --- */}
        <g stroke={orangeColor} strokeLinecap="round" strokeLinejoin="round">
          {/* Letter f (x=248, y=55) */}
          <g transform="translate(248, 55)">
            <path d="M 12,-32 C 8,-32 4,-28 4,-20 V 0 M 0,-22 H 10" strokeWidth="2.5" />
            {renderScribbles([
              { x1: 3, y1: -16, x2: 5, y2: -8 },
              { x1: 3, y1: -8, x2: 5, y2: 0 },
            ], orangeColor)}
          </g>

          {/* Letter u (x=268, y=55) */}
          <g transform="translate(268, 55)">
            <path d="M 0,-20 V -4 C 0,2 10,2 10,-4 V -20 M 10,-8 V 0" strokeWidth="2.5" />
            {renderScribbles([
              { x1: 1, y1: -16, x2: 1, y2: -8 },
              { x1: 9, y1: -16, x2: 9, y2: -8 },
              { x1: 4, y1: -2, x2: 7, y2: 1 },
            ], orangeColor)}
          </g>

          {/* Letter n (x=290, y=55) */}
          <g transform="translate(290, 55)">
            <path d="M 0,-20 V 0 M 0,-14 C 4,-20 12,-20 14,-14 V 0" strokeWidth="2.5" />
            {renderScribbles([
              { x1: 1, y1: -16, x2: 1, y2: -6 },
              { x1: 6, y1: -16, x2: 10, y2: -8 },
              { x1: 13, y1: -12, x2: 13, y2: -2 },
            ], orangeColor)}
          </g>
        </g>
      </svg>
    );
  }

  // 3. FULL LOGO: Gorgeous unified layout combining:
  // - High-fidelity Snake Cross Icon (Left)
  // - Sketchy "Python for fun" Wordmark Text (Right)
  return (
    <svg
      viewBox="0 0 460 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      {/* 3a. Rounded interlocking snake-cross icon (translated) */}
      <g transform="translate(5, -5)">
        <g stroke={tealColor} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round">
          {/* Symmetrical rounded interlocking shapes representing Python snakes */}
          <path d="M 32,32 V 78 C 32,88 38,94 48,94 C 58,94 64,88 64,78 V 32 C 64,22 58,16 48,16 C 38,16 32,22 32,32 Z" />
          <path d="M 24,40 H 72 C 82,40 88,46 88,56 C 88,66 82,72 72,72 H 24 C 14,72 8,66 8,56 C 8,46 14,40 24,40 Z" />
          
          <path d="M 48,56 H 80" stroke="#FFFFFF" strokeWidth="4.8" strokeLinecap="round" />
          <path d="M 48,32 V 78" stroke="#FFFFFF" strokeWidth="4.8" strokeLinecap="round" />
        </g>
        
        {/* Eyes inside the loop arcs represent double-snakes interlocking */}
        <circle cx="48" cy="30" r="3.2" fill={tealColor} />
        <circle cx="48" cy="80" r="3.2" fill={tealColor} />
      </g>

      {/* 3b. "Python" (Teal) (starting x=110, y=65) */}
      <g stroke={tealColor} strokeLinecap="round" strokeLinejoin="round">
        {/* P */}
        <g transform="translate(110, 65)">
          <path d="M 0,0 V -42 C 0,-42 12,-42 18,-32 C 24,-22 18,-14 6,-14 H 0" strokeWidth="2.6" />
          <path d="M 1,-41 V 1" strokeWidth="1.1" opacity="0.75" />
          {renderScribbles([
            { x1: 2, y1: -38, x2: 12, y2: -28 },
            { x1: 2, y1: -28, x2: 12, y2: -18 },
            { x1: 10, y1: -36, x2: 18, y2: -26 },
            { x1: 2, y1: -10, x2: 2, y2: 0 },
          ], tealColor)}
        </g>

        {/* y */}
        <g transform="translate(138, 65)">
          <path d="M 0,-24 L 8,0 L 16,-24" strokeWidth="2.3" />
          <path d="M 8,0 C 8,8 4,14 -4,14" strokeWidth="2.3" />
          {renderScribbles([
            { x1: 2, y1: -20, x2: 6, y2: -12 },
            { x1: 10, y1: -20, x2: 14, y2: -12 },
            { x1: 6, y1: 2, x2: 2, y2: 10 },
          ], tealColor)}
        </g>

        {/* t */}
        <g transform="translate(162, 65)">
          <path d="M 6,-34 V 0 C 6,4 10,4 12,2" strokeWidth="2.3" />
          <path d="M 0,-24 H 14" strokeWidth="2.3" />
          {renderScribbles([
            { x1: 5, y1: -18, x2: 7, y2: -10 },
            { x1: 5, y1: -8, x2: 7, y2: -2 },
          ], tealColor)}
        </g>

        {/* h */}
        <g transform="translate(180, 65)">
          <path d="M 0,-38 V 0 M 0,-14 C 4,-20 12,-20 14,-14 V 0" strokeWidth="2.3" />
          {renderScribbles([
            { x1: 1, y1: -32, x2: 1, y2: -22 },
            { x1: 1, y1: -10, x2: 1, y2: -2 },
            { x1: 6, y1: -16, x2: 10, y2: -8 },
            { x1: 13, y1: -10, x2: 13, y2: -2 },
          ], tealColor)}
        </g>

        {/* o */}
        <g transform="translate(202, 65)">
          <path d="M 8,-20 C 14,-20 16,-14 16,-10 C 16,-6 14,0 8,0 C 2,0 0,-6 0,-10 C 0,-14 2,-20 8,-20 Z" strokeWidth="2.3" />
          {renderScribbles([
            { x1: 3, y1: -15, x2: 11, y2: -5 },
            { x1: 5, y1: -17, x2: 13, y2: -7 },
          ], tealColor)}
        </g>

        {/* n */}
        <g transform="translate(224, 65)">
          <path d="M 0,-20 V 0 M 0,-14 C 4,-20 12,-20 14,-14 V 0" strokeWidth="2.3" />
          {renderScribbles([
            { x1: 1, y1: -16, x2: 1, y2: -6 },
            { x1: 6, y1: -16, x2: 10, y2: -8 },
            { x1: 13, y1: -12, x2: 13, y2: -2 },
          ], tealColor)}
        </g>
      </g>

      {/* 3c. "for" (Orange) (starting x=260, y=65) */}
      <g stroke={orangeColor} strokeLinecap="round" strokeLinejoin="round">
        {/* f */}
        <g transform="translate(260, 65)">
          <path d="M 12,-32 C 8,-32 4,-28 4,-20 V 0 M 0,-22 H 10" strokeWidth="2.3" />
          {renderScribbles([
            { x1: 3, y1: -16, x2: 5, y2: -8 },
            { x1: 3, y1: -8, x2: 5, y2: 0 },
          ], orangeColor)}
        </g>

        {/* o */}
        <g transform="translate(277, 65)">
          <path d="M 8,-20 C 14,-20 16,-14 16,-10 C 16,-6 14,0 8,0 C 2,0 0,-6 0,-10 C 0,-14 2,-20 8,-20 Z" strokeWidth="2.3" />
          {renderScribbles([
            { x1: 3, y1: -15, x2: 11, y2: -5 },
            { x1: 5, y1: -17, x2: 13, y2: -7 },
          ], orangeColor)}
        </g>

        {/* r */}
        <g transform="translate(299, 65)">
          <path d="M 0,-20 V 0 M 0,-14 C 3,-19 8,-19 10,-15" strokeWidth="2.3" />
          {renderScribbles([
            { x1: 1, y1: -14, x2: 1, y2: -4 },
            { x1: 3, y1: -16, x2: 7, y2: -11 },
          ], orangeColor)}
        </g>
      </g>

      {/* 3d. "fun" (Orange) (starting x=325, y=65) */}
      <g stroke={orangeColor} strokeLinecap="round" strokeLinejoin="round">
        {/* f */}
        <g transform="translate(325, 65)">
          <path d="M 12,-32 C 8,-32 4,-28 4,-20 V 0 M 0,-22 H 10" strokeWidth="2.3" />
          {renderScribbles([
            { x1: 3, y1: -16, x2: 5, y2: -8 },
            { x1: 3, y1: -8, x2: 5, y2: 0 },
          ], orangeColor)}
        </g>

        {/* u */}
        <g transform="translate(342, 65)">
          <path d="M 0,-20 V -4 C 0,2 10,2 10,-4 V -20 M 10,-8 V 0" strokeWidth="2.3" />
          {renderScribbles([
            { x1: 1, y1: -16, x2: 1, y2: -8 },
            { x1: 9, y1: -16, x2: 9, y2: -8 },
            { x1: 4, y1: -2, x2: 7, y2: 1 },
          ], orangeColor)}
        </g>

        {/* n */}
        <g transform="translate(362, 65)">
          <path d="M 0,-20 V 0 M 0,-14 C 4,-20 12,-20 14,-14 V 0" strokeWidth="2.3" />
          {renderScribbles([
            { x1: 1, y1: -16, x2: 1, y2: -6 },
            { x1: 6, y1: -16, x2: 10, y2: -8 },
            { x1: 13, y1: -12, x2: 13, y2: -2 },
          ], orangeColor)}
        </g>
      </g>
    </svg>
  );
}
