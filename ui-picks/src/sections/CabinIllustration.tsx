// Side-view drawings of each cabin, drawn in a 320 × 200 box.
// Colours come from the page palette: night blues, lamp amber, ticket-paper whites.

const WALL = "#1a2848"
const FLOOR = "#0e1830"
const CUSHION = "#33508a"
const CUSHION_DARK = "#263d6b"
const LINEN = "#dce3ec"
const LAMP = "#F5B841"

interface WindowProps {
  x: number
  y: number
  w: number
  h: number
  id: string
}

/** A train window at night: stars, a moon, and lights streaming past. */
function TrainWindow({ x, y, w, h, id }: WindowProps) {
  const stars = [
    [0.15, 0.2], [0.3, 0.45], [0.52, 0.18], [0.7, 0.35], [0.85, 0.15], [0.4, 0.7], [0.62, 0.6], [0.2, 0.62],
  ]
  return (
    <g>
      <defs>
        <clipPath id={`win-${id}`}>
          <rect x={x} y={y} width={w} height={h} rx={10} />
        </clipPath>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070d1e" />
          <stop offset="1" stopColor="#1c2a55" />
        </linearGradient>
      </defs>
      <rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx={14} fill="#2a3b63" />
      <g clipPath={`url(#win-${id})`}>
        <rect x={x} y={y} width={w} height={h} fill={`url(#sky-${id})`} />
        {stars.map(([sx, sy], i) => (
          <circle key={i} cx={x + sx * w} cy={y + sy * h} r={0.9} fill="#fff" opacity={0.8} />
        ))}
        <circle cx={x + w * 0.78} cy={y + h * 0.28} r={6} fill="#f3e6c4" />
        <circle cx={x + w * 0.78 + 3} cy={y + h * 0.28 - 2} r={5} fill="#0b1226" />
        {/* Distant lights streaming past */}
        <g className="animate-[lights-pass_2.8s_linear_infinite] motion-reduce:animate-none">
          {[0, 60, 120, 180, 240].map((dx) => (
            <rect key={dx} x={x + dx - 40} y={y + h * 0.78} width={18} height={2} rx={1} fill={LAMP} opacity={0.7} />
          ))}
        </g>
        <rect x={x} y={y + h * 0.84} width={w} height={h * 0.16} fill="#050a17" />
        {/* Glass reflection */}
        <path d={`M${x + w * 0.1} ${y + h} L${x + w * 0.35} ${y} L${x + w * 0.45} ${y} L${x + w * 0.2} ${y + h} Z`} fill="#fff" opacity={0.05} />
      </g>
    </g>
  )
}

function ReadingLamp({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={18} fill={LAMP} opacity={0.12} className="animate-[lamp-glow_4s_ease-in-out_infinite] motion-reduce:animate-none" />
      <rect x={x - 5} y={y - 4} width={10} height={6} rx={2} fill="#3a4a72" />
      <circle cx={x} cy={y + 3} r={2.5} fill={LAMP} />
    </g>
  )
}

function Room({ children }: { children: React.ReactNode }) {
  return (
    <>
      <rect width={320} height={200} rx={16} fill={WALL} />
      <rect y={176} width={320} height={24} fill={FLOOR} />
      <rect y={174} width={320} height={3} fill="#2a3b63" />
      {children}
    </>
  )
}

/** One seat in side view. `facing` 1 faces right, -1 faces left. */
function Seat({ x, facing }: { x: number; facing: 1 | -1 }) {
  return (
    <g transform={facing === -1 ? `translate(${2 * x},0) scale(-1,1)` : undefined}>
      <rect x={x} y={122} width={62} height={16} rx={6} fill={CUSHION} />
      <rect x={x + 4} y={138} width={6} height={38} fill="#0c1428" />
      <rect x={x - 6} y={64} width={18} height={70} rx={7} fill={CUSHION_DARK} transform={`rotate(-14 ${x + 3} 134)`} />
      <rect x={x - 12} y={58} width={20} height={16} rx={6} fill={CUSHION} transform={`rotate(-14 ${x + 3} 134)`} />
      {/* Folded blanket on the seat */}
      <rect x={x + 18} y={116} width={30} height={7} rx={3} fill={LINEN} opacity={0.85} />
    </g>
  )
}

function SeatCabin() {
  return (
    <Room>
      {/* Luggage rack with a case */}
      <rect x={14} y={22} width={292} height={3} rx={1.5} fill="#3a4a72" />
      <rect x={34} y={6} width={44} height={16} rx={3} fill="#9a6b3f" />
      <rect x={52} y={3} width={8} height={4} rx={1} fill="#6e4a2a" />
      <rect x={236} y={10} width={32} height={12} rx={3} fill="#4f6a9a" />
      <TrainWindow x={116} y={40} w={88} h={66} id="seat" />
      <ReadingLamp x={60} y={36} />
      <ReadingLamp x={260} y={36} />
      <Seat x={28} facing={1} />
      <Seat x={292} facing={-1} />
      {/* Fold-down table under the window */}
      <rect x={136} y={112} width={48} height={5} rx={2} fill="#3a4a72" />
      <rect x={157} y={117} width={6} height={59} fill="#0c1428" />
      <rect x={146} y={104} width={9} height={8} rx={2} fill={LINEN} opacity={0.8} />
      <rect x={168} y={100} width={4} height={12} rx={1} fill="#7fb0d8" opacity={0.8} />
    </Room>
  )
}

/** Two stacked bunks against one wall. `side` -1 mirrors to the right wall. */
function BunkStack({ side }: { side: 1 | -1 }) {
  const mirror = side === -1 ? "translate(320,0) scale(-1,1)" : undefined
  return (
    <g transform={mirror}>
      {[70, 134].map((y) => (
        <g key={y}>
          <rect x={10} y={y} width={100} height={10} rx={3} fill="#2a3b63" />
          <rect x={12} y={y - 8} width={96} height={9} rx={4} fill={LINEN} />
          <ellipse cx={26} cy={y - 11} rx={12} ry={5} fill="#fff" />
          {/* Folded duvet */}
          <rect x={60} y={y - 14} width={44} height={8} rx={4} fill="#7fa0d0" />
          <circle cx={104} cy={y - 24} r={10} fill={LAMP} opacity={0.12} />
          <circle cx={104} cy={y - 24} r={2.2} fill={LAMP} />
          {/* Water bottle on the pillow end */}
          <rect x={40} y={y - 17} width={4} height={9} rx={1.5} fill="#7fb0d8" opacity={0.9} />
        </g>
      ))}
      {/* Ladder to the upper bunk */}
      <g stroke="#5a6d98" strokeWidth={2}>
        <line x1={112} y1={64} x2={112} y2={176} />
        <line x1={120} y1={64} x2={120} y2={176} />
        {[84, 104, 124, 150].map((y) => (
          <line key={y} x1={112} y1={y} x2={120} y2={y} />
        ))}
      </g>
    </g>
  )
}

function CouchetteCabin() {
  return (
    <Room>
      <TrainWindow x={132} y={36} w={56} h={62} id="couchette" />
      <BunkStack side={1} />
      <BunkStack side={-1} />
      {/* Small shelf under the window with a folded towel */}
      <rect x={134} y={110} width={52} height={4} rx={2} fill="#3a4a72" />
      <rect x={146} y={103} width={22} height={7} rx={2} fill={LINEN} opacity={0.8} />
    </Room>
  )
}

function SleeperCabin() {
  return (
    <Room>
      {/* Upper bed folded flat against the wall */}
      <rect x={14} y={54} width={142} height={8} rx={3} fill="#2a3b63" />
      <rect x={14} y={62} width={142} height={2} fill="#0c1428" opacity={0.5} />
      <TrainWindow x={166} y={34} w={58} h={66} id="sleeper" />
      <ReadingLamp x={30} y={84} />
      {/* Made-up bed */}
      <rect x={12} y={140} width={154} height={14} rx={4} fill="#2a3b63" />
      <rect x={14} y={128} width={150} height={13} rx={5} fill={LINEN} />
      <ellipse cx={34} cy={124} rx={18} ry={7} fill="#fff" />
      <path d="M58 122 Q 110 112 162 124 L162 140 L58 140 Z" fill="#c98a4b" />
      <path d="M58 122 Q 110 112 162 124" stroke="#e6b27a" strokeWidth={3} fill="none" />
      {/* Chocolate on the pillow */}
      <rect x={42} y={118} width={8} height={5} rx={1} fill="#5a3418" />
      {/* Washbasin cabinet with mirror and towel */}
      <rect x={238} y={40} width={66} height={56} rx={6} fill="#24345c" />
      <rect x={244} y={46} width={54} height={44} rx={4} fill="#3d5384" />
      <path d="M252 84 L270 50 L276 50 L258 84 Z" fill="#fff" opacity={0.12} />
      <rect x={236} y={112} width={70} height={64} rx={6} fill="#24345c" />
      <ellipse cx={271} cy={113} rx={26} ry={6} fill="#cfd8e6" />
      <ellipse cx={271} cy={113} rx={18} ry={3.5} fill="#9fb0c8" />
      <path d="M284 104 Q 284 98 278 98 L272 98" stroke="#cfd8e6" strokeWidth={3} fill="none" strokeLinecap="round" />
      <rect x={300} y={118} width={10} height={36} rx={3} fill={LINEN} />
      <rect x={248} y={130} width={2} height={14} rx={1} fill="#5a6d98" />
      <rect x={290} y={130} width={2} height={14} rx={1} fill="#5a6d98" />
      {/* Welcome drink on the shelf */}
      <rect x={180} y={110} width={48} height={4} rx={2} fill="#3a4a72" />
      <path d="M196 96 L206 96 L203 106 L199 106 Z" fill="#e8c27a" opacity={0.9} />
      <rect x={200} y={106} width={2} height={4} fill="#cfd8e6" />
    </Room>
  )
}

const DRAWINGS = [SeatCabin, CouchetteCabin, SleeperCabin]

export function CabinIllustration({ cabinId, label }: { cabinId: number; label: string }) {
  const Drawing = DRAWINGS[cabinId] ?? SeatCabin
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label={label} className="block h-auto w-full">
      <Drawing />
    </svg>
  )
}
