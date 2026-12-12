import { CITIES, LAND_DOTS, type CityKey } from "./worldMapData";

// Cropped view of the 1000x500 map (trims the poles).
const VIEW = { x: 0, y: 40, w: 1000, h: 340 };
const [jx, jy] = CITIES.jaipur;

const ORIGINS: { key: CityKey; label: string }[] = [
  { key: "london", label: "London" }, { key: "newyork", label: "New York" }, { key: "toronto", label: "Toronto" },
  { key: "lagos", label: "Lagos" }, { key: "addis", label: "Addis Ababa" }, { key: "nairobi", label: "Nairobi" },
  { key: "dubai", label: "Dubai" }, { key: "tashkent", label: "Tashkent" }, { key: "dhaka", label: "Dhaka" },
  { key: "sydney", label: "Sydney" },
];

// Latitude / longitude grid (every 30 degrees) in map coordinates.
const MERIDIANS = Array.from({ length: 11 }, (_, i) => (i + 1) * (1000 / 12));
const PARALLELS = [83.3, 166.7, 250, 333.3];

function arc([x1, y1]: readonly [number, number]) {
  const mx = (x1 + jx) / 2;
  const my = (y1 + jy) / 2 - Math.hypot(jx - x1, jy - y1) * 0.28;
  return `M${x1} ${y1}Q${mx} ${my} ${jx} ${jy}`;
}

const CSS = `
.wm-arc{stroke-dasharray:1;stroke-dashoffset:1;animation:wm-draw 1.8s ease-out forwards;animation-delay:calc(var(--i)*.18s + .3s)}
@keyframes wm-draw{to{stroke-dashoffset:0}}
.wm-ring{transform-box:fill-box;transform-origin:center;animation:wm-pulse 2.6s ease-out infinite}
.wm-ring-b{animation-delay:1.3s}
@keyframes wm-pulse{from{transform:scale(1);opacity:.9}to{transform:scale(5);opacity:0}}
@media (prefers-reduced-motion:reduce){.wm-arc{animation:none;stroke-dashoffset:0}.wm-ring{animation:none;opacity:0}.wm-dot{display:none}}
`;

export default function WorldMap() {
  return (
    <div className="relative">
      <style>{CSS}</style>
      <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} role="img"
        aria-label="World map with a pin on Jaipur, India, where Srishti Hospital is located" className="block h-auto w-full">
        <defs>
          {/* Dots glow brighter the closer they are to Jaipur */}
          <radialGradient id="wm-glow" gradientUnits="userSpaceOnUse" cx={jx} cy={jy} r="430" className="text-lilac-200">
            <stop offset="0" stopColor="currentColor" stopOpacity="1" />
            <stop offset="0.45" stopColor="currentColor" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.16" />
          </radialGradient>
        </defs>

        {/* graticule */}
        <g fill="none" strokeWidth="0.6" strokeDasharray="2 5" className="stroke-white/15">
          {MERIDIANS.map(x => <path key={x} d={`M${x} ${VIEW.y}V${VIEW.y + VIEW.h}`} />)}
          {PARALLELS.map(y => <path key={y} d={`M0 ${y}H1000`} className={y === 250 ? "stroke-white/30" : ""} />)}
        </g>

        <path d={LAND_DOTS} fill="none" strokeWidth="3.8" strokeLinecap="round" stroke="url(#wm-glow)" />

        {/* routes: soft glow + crisp line + a dot travelling towards Jaipur */}
        {ORIGINS.map((o, i) => {
          const d = arc(CITIES[o.key]);
          const style = { "--i": i } as React.CSSProperties;
          return (
            <g key={o.key}>
              <path d={d} pathLength={1} fill="none" strokeWidth="5" strokeLinecap="round" className="wm-arc stroke-lilac-500/25" style={style} />
              <path id={`wm-arc-${i}`} d={d} pathLength={1} fill="none" strokeWidth="1.4" strokeLinecap="round" className="wm-arc stroke-lilac-500" style={style} />
              <circle r="2.4" className="wm-dot fill-white" opacity="0">
                <animateMotion dur="5s" begin={`${2.4 + i * 0.55}s`} repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1">
                  <mpath href={`#wm-arc-${i}`} />
                </animateMotion>
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="5s" begin={`${2.4 + i * 0.55}s`} repeatCount="indefinite" />
              </circle>
            </g>
          );
        })}

        {ORIGINS.map(o => {
          const [x, y] = CITIES[o.key];
          return (
            <g key={o.key}>
              <circle cx={x} cy={y} r="4.5" className="fill-white/20" />
              <circle cx={x} cy={y} r="2.6" className="fill-white" />
              <text x={x + 7} y={y - 7} fontSize="11" fontWeight="600" className="fill-white/85 max-sm:hidden">{o.label}</text>
            </g>
          );
        })}

        {/* Srishti pin */}
        <circle cx={jx} cy={jy} r="8" fill="none" strokeWidth="1.5" className="wm-ring stroke-lilac-500" />
        <circle cx={jx} cy={jy} r="8" fill="none" strokeWidth="1.5" className="wm-ring wm-ring-b stroke-lilac-500" />
        <circle cx={jx} cy={jy} r="13" className="fill-lilac-500/25" />
        <circle cx={jx} cy={jy} r="7" strokeWidth="2.5" className="fill-lilac-500 stroke-white" />
        <circle cx={jx} cy={jy} r="2.2" className="fill-navy-900" />
      </svg>

      <div className="absolute flex -translate-x-1/2 translate-y-5 flex-col whitespace-nowrap rounded-xl bg-white px-3 py-2 text-xs leading-snug text-navy-900 shadow-[0_12px_32px_rgba(0,0,0,0.35)] sm:translate-y-7 sm:px-4 sm:text-sm"
        style={{ left: `${(jx / VIEW.w) * 100}%`, top: `${((jy - VIEW.y) / VIEW.h) * 100}%` }}>
        <strong className="font-display text-sm sm:text-lg">Srishti Hospital</strong>
        <span className="text-ink/70">Jagatpura, Jaipur, India</span>
      </div>
    </div>
  );
}
