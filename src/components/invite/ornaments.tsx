import type { CSSProperties } from "react";
import type { Motif } from "@/lib/templates";

type Colors = { primary: string; accent: string };
type Props = Colors & { className?: string; style?: CSSProperties };

function svgUri(body: string, w: number, h: number) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// Repeating 72x48 border strip for each traditional motif.
export function borderTile(motif: Motif, primary: string, accent: string) {
  const p = primary;
  const a = accent;
  const bodies: Record<Motif, string> = {
    peacock: `<path d='M36 44 C36 30 36 24 36 16' stroke='${p}' stroke-width='2' fill='none'/><ellipse cx='36' cy='14' rx='8' ry='12' fill='${p}'/><ellipse cx='36' cy='14' rx='5' ry='8' fill='${a}'/><ellipse cx='36' cy='14' rx='2.5' ry='4' fill='${p}'/><path d='M0 24 Q18 6 30 22 M72 24 Q54 6 42 22' stroke='${a}' stroke-width='2' fill='none'/><circle cx='4' cy='40' r='2' fill='${a}'/><circle cx='68' cy='40' r='2' fill='${a}'/>`,
    paisley: `<path d='M36 8 C54 8 58 30 42 38 C30 44 20 34 28 26 C34 20 42 26 38 30' stroke='${p}' stroke-width='3' fill='${a}' fill-opacity='.35'/><circle cx='10' cy='24' r='3' fill='${a}'/><circle cx='62' cy='24' r='3' fill='${a}'/><path d='M0 44 H72' stroke='${p}' stroke-width='2'/>`,
    marigold: `<g fill='${a}'>${Array.from({ length: 12 }, (_, i) => `<ellipse cx='36' cy='14' rx='3.5' ry='9' transform='rotate(${i * 30} 36 24)'/>`).join("")}</g><circle cx='36' cy='24' r='5' fill='${p}'/><circle cx='6' cy='24' r='3' fill='${p}'/><circle cx='66' cy='24' r='3' fill='${p}'/>`,
    lotus: `<path d='M36 40 C26 34 24 20 36 8 C48 20 46 34 36 40Z' fill='${a}' fill-opacity='.5' stroke='${p}' stroke-width='2'/><path d='M36 40 C20 38 12 28 14 20 C24 22 32 30 36 40Z M36 40 C52 38 60 28 58 20 C48 22 40 30 36 40Z' fill='${a}' fill-opacity='.35' stroke='${p}' stroke-width='1.5'/><path d='M0 44 H72' stroke='${p}' stroke-width='2'/>`,
  };
  return svgUri(bodies[motif], 72, 48);
}

export function Ganesha({ primary, accent, className, style }: Props) {
  return (
    <svg viewBox="0 0 200 220" className={className} style={style} aria-hidden>
      <circle cx="100" cy="110" r="98" fill={accent} fillOpacity=".15" stroke={accent} strokeWidth="2" />
      <path d="M60 70 Q100 10 140 70" fill={primary} />
      <rect x="92" y="14" width="16" height="22" rx="3" fill={accent} />
      <ellipse cx="46" cy="96" rx="30" ry="38" fill={accent} fillOpacity=".6" stroke={primary} strokeWidth="3" />
      <ellipse cx="154" cy="96" rx="30" ry="38" fill={accent} fillOpacity=".6" stroke={primary} strokeWidth="3" />
      <ellipse cx="100" cy="100" rx="42" ry="46" fill={primary} />
      <circle cx="84" cy="90" r="5" fill="#fff" />
      <circle cx="116" cy="90" r="5" fill="#fff" />
      <path d="M100 100 C96 140 76 160 90 188 C96 198 110 192 106 182" stroke={accent} strokeWidth="14" strokeLinecap="round" fill="none" />
      <path d="M72 140 L60 176 M128 140 L134 168" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <path d="M86 66 H114 M92 58 H108" stroke={accent} strokeWidth="3" />
      <ellipse cx="100" cy="206" rx="60" ry="8" fill={primary} fillOpacity=".3" />
    </svg>
  );
}

const BACK = Array.from({ length: 13 }, (_, i) => (i - 6) * 13);
const FRONT = Array.from({ length: 12 }, (_, i) => (i - 5.5) * 13);

function Feather({
  angle,
  length,
  accent,
  index,
  scale = 1,
}: {
  angle: number;
  length: number;
  accent: string;
  index: number;
  scale?: number;
}) {
  const y = -length;
  return (
    <g transform={`rotate(${angle})`}>
      <g
        className="inv-feather"
        style={{ animationDelay: `${index * 0.15}s`, transformOrigin: "0px 0px" }}
      >
        <path d={`M0 0 V${y}`} stroke={accent} strokeWidth="1.6" opacity=".8" />
        <ellipse cx="0" cy={y + 6} rx={21 * scale} ry={40 * scale} fill="url(#pk-leaf)" />
        <ellipse
          cx="0"
          cy={y}
          rx={13 * scale}
          ry={19 * scale}
          fill={accent}
          className="inv-eye"
          style={{ animationDelay: `${index * 0.22}s` }}
        />
        <ellipse cx="0" cy={y} rx={9 * scale} ry={14 * scale} fill="#1c4fa0" />
        <ellipse cx="0" cy={y - 1} rx={4.5 * scale} ry={7 * scale} fill="#0a2a4a" />
        <ellipse cx="-1.5" cy={y - 3} rx={1.4 * scale} ry={2.4 * scale} fill="#7fd6e6" />
      </g>
    </g>
  );
}

export function PeacockFan({ primary, accent, className, style }: Props) {
  return (
    <svg viewBox="0 0 300 260" className={className} style={style} aria-hidden>
      <defs>
        <radialGradient id="pk-leaf" cx="50%" cy="35%" r="70%">
          <stop offset="0" stopColor="#3fb59a" />
          <stop offset="1" stopColor="#0f6a5c" />
        </radialGradient>
        <linearGradient id="pk-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a8fb0" />
          <stop offset="1" stopColor={primary} />
        </linearGradient>
      </defs>

      <g className="inv-fan-open" style={{ transformOrigin: "150px 190px" }}>
        <g transform="translate(150 190)">
          {BACK.map((a, i) => (
            <Feather key={`b${a}`} angle={a} length={150} accent={accent} index={i} />
          ))}
          {FRONT.map((a, i) => (
            <Feather key={`f${a}`} angle={a} length={112} accent={accent} index={i + 3} scale={0.85} />
          ))}
        </g>
      </g>

      <g className="inv-bob">
        <path
          d="M150 148 C124 168 116 208 126 238 C136 256 164 256 174 238 C184 208 176 168 150 148Z"
          fill="url(#pk-body)"
        />
        <path d="M134 205 C140 232 160 232 166 205" stroke={accent} strokeWidth="2" fill="none" opacity=".9" />
        <path d="M138 195 C143 218 157 218 162 195" stroke={accent} strokeWidth="1.2" fill="none" opacity=".6" />
        <path
          d="M141 162 C137 138 144 120 150 108 C156 120 163 138 159 162Z"
          fill="url(#pk-body)"
        />
        <g className="inv-crest" style={{ transformOrigin: "150px 98px" }}>
          <path d="M150 98 V74 M146 99 L137 80 M154 99 L163 80" stroke={accent} strokeWidth="1.6" fill="none" />
          <circle cx="150" cy="72" r="3.4" fill={accent} />
          <circle cx="136" cy="78" r="3" fill={accent} />
          <circle cx="164" cy="78" r="3" fill={accent} />
        </g>
        <circle cx="150" cy="104" r="10" fill={primary} />
        <circle cx="146" cy="102" r="2.2" fill="#fff" />
        <circle cx="154" cy="102" r="2.2" fill="#fff" />
        <circle cx="146" cy="102.4" r="1" fill="#0a2a4a" />
        <circle cx="154" cy="102.4" r="1" fill="#0a2a4a" />
        <path d="M147 108 L150 116 L153 108Z" fill={accent} />
      </g>
    </svg>
  );
}

export function Mandala({ primary, accent, className, style }: Props) {
  const petals = Array.from({ length: 16 }, (_, i) => i);
  return (
    <svg viewBox="0 0 200 200" className={className} style={style} aria-hidden>
      <g transform="translate(100 100)">
        <g>
          {petals.map((i) => (
            <ellipse key={i} cx="0" cy="-78" rx="9" ry="20" fill={accent} fillOpacity=".55" transform={`rotate(${i * 22.5})`} />
          ))}
        </g>
        <g className="inv-spin">
          {petals.map((i) => (
            <path key={i} d="M0 -60 Q12 -44 0 -30 Q-12 -44 0 -60Z" fill={primary} transform={`rotate(${i * 22.5})`} />
          ))}
          <circle r="62" fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray="3 5" />
        </g>
        <circle r="26" fill={primary} />
        <circle r="18" fill={accent} />
        <circle r="8" fill={primary} />
      </g>
    </svg>
  );
}

export function Divider({
  accent,
  className,
}: {
  accent: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 200 20" className={className} aria-hidden>
      <path d="M0 10 H80 M120 10 H200" stroke={accent} strokeWidth="1.5" />
      <path d="M100 2 L108 10 L100 18 L92 10Z" fill={accent} />
      <circle cx="84" cy="10" r="2.5" fill={accent} />
      <circle cx="116" cy="10" r="2.5" fill={accent} />
    </svg>
  );
}
