import { lazy, Suspense, useEffect, useState } from "react"
import { TextFlippingBoard } from "@/components/ui/text-flipping-board" // Aceternity UI
import { Marquee } from "@/components/ui/marquee" // Magic UI
import { TextureButton } from "@/components/ui/texture-button" // Cult UI
import NumberFlow from "@/components/smoothui/number-flow" // Smooth UI

// Spell UI light rays pull in three.js, so load them after first paint
const LightRays = lazy(() => import("@/components/light-rays"))

const prefersReducedMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

// When the page is hosted on claude.ai, a new version reloads it. These hooks keep
// the visitor's cabin and traveller choices across that reload.
type SavedBooking = { cabinId?: string; travellers?: number }
type HotApi = { data?: SavedBooking; snapshot?: (get: () => SavedBooking) => void }
const hot = (window as unknown as { claude?: { hot?: HotApi } }).claude?.hot
const saved: SavedBooking = hot?.data ?? {}

const BOARD_COLS = 22

// time (5) + space + destination (11) + space + platform (4) = 22 columns
const departure = (time: string, to: string, platform: string) =>
  `${time} ${to.padEnd(11)} ${platform.padStart(4)}`.slice(0, BOARD_COLS)

const BOARD_ROWS = [
  "AMSTERDAM CENTRAAL",
  "",
  departure("19:42", "VIENNA HBF", "5B"),
  departure("20:10", "PRAGUE", "7A"),
  departure("21:05", "ZURICH HB", "11"),
  departure("22:30", "COPENHAGEN", "4"),
]

const STOPS = [
  { time: "19:42", name: "Amsterdam Centraal" },
  { time: "20:41", name: "Arnhem" },
  { time: "22:15", name: "Cologne" },
  { time: "00:38", name: "Frankfurt Süd" },
  { time: "03:12", name: "Nuremberg" },
  { time: "05:47", name: "Passau" },
  { time: "07:20", name: "Linz" },
  { time: "09:05", name: "Vienna Hbf" },
]

type Cabin = { id: string; name: string; detail: string; pricePerBerth: number }

const CABINS: Cabin[] = [
  { id: "seat", name: "Reclining seat", detail: "Six to a compartment, blanket and eye mask.", pricePerBerth: 49 },
  { id: "couchette", name: "Couchette", detail: "Four or six bunks, bedding and breakfast.", pricePerBerth: 89 },
  { id: "sleeper", name: "Private sleeper", detail: "Lockable cabin, washbasin, breakfast in bed.", pricePerBerth: 169 },
]

function Hero() {
  return (
    <header className="relative isolate overflow-hidden">
      <Suspense fallback={null}>
      <LightRays
        className="pointer-events-none opacity-60"
        backgroundColor="transparent"
        raysColor={{ mode: "single", color: "#F5B841" }}
        intensity={11}
        rays={20}
        reach={26}
        position={72}
      />
      </Suspense>
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 pt-6">
        <a href="#" className="text-lg font-bold tracking-tight text-paper">
          Lantern Line
        </a>
        <a href="#book" className="rounded-sm text-sm text-paper/80 underline-offset-4 hover:underline">
          Book a cabin
        </a>
      </nav>

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-24">
        <div>
          <h1 className="text-[clamp(2.6rem,6vw,4.75rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-paper">
            Fall asleep in Amsterdam. Wake up in Vienna.
          </h1>
          <p className="mt-6 max-w-[34ch] text-lg leading-relaxed text-paper/75">
            One overnight train, eight stops, thirteen hours. Board after dinner and step out at breakfast,
            with no airport in between.
          </p>
        </div>

        <div className="dark">
          <TextFlippingBoard rows={BOARD_ROWS} duration={prefersReducedMotion ? 0.2 : 1.6} className="max-w-none bg-[#0c1222] ring-1 ring-white/5" />
        </div>
      </div>
    </header>
  )
}

function Route() {
  return (
    <section aria-labelledby="route-title" className="border-y border-white/10 bg-steel/40 py-10">
      <h2 id="route-title" className="mx-auto max-w-6xl px-6 text-sm font-semibold text-paper/60">
        Tonight's route, Amsterdam to Vienna
      </h2>
      <Marquee pauseOnHover className="mt-5 [--duration:55s] [--gap:3rem]">
        {STOPS.map((stop) => (
          <div key={stop.name} className="flex items-baseline gap-3">
            <span className="font-semibold tabular-nums text-lamp">{stop.time}</span>
            <span className="text-2xl font-semibold text-paper">{stop.name}</span>
          </div>
        ))}
      </Marquee>
    </section>
  )
}

function Booking() {
  const [cabinId, setCabinId] = useState(saved.cabinId ?? "couchette")
  const [travellers, setTravellers] = useState(saved.travellers ?? 2)
  useEffect(() => { hot?.snapshot?.(() => ({ cabinId, travellers })) }, [cabinId, travellers])
  const [booked, setBooked] = useState(false)
  const cabin = CABINS.find((c) => c.id === cabinId) ?? CABINS[0]
  const total = cabin.pricePerBerth * travellers
  const berthWord = travellers === 1 ? "berth" : "berths"

  return (
    <section id="book" aria-labelledby="book-title" className="bg-paper text-night">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h2 id="book-title" className="text-4xl font-extrabold tracking-[-0.02em]">
            Book a cabin
          </h2>
          <p className="mt-4 max-w-[38ch] text-lg leading-relaxed text-night/70">
            Departs nightly at 19:42 from platform 5B. Prices are per berth, one way, breakfast included
            from couchette up.
          </p>
        </div>

        <div>
          <fieldset>
            <legend className="text-sm font-semibold text-night/60">Cabin</legend>
            <div className="mt-3 divide-y divide-night/10 border-y border-night/10">
              {CABINS.map((c) => (
                <label
                  key={c.id}
                  className="flex cursor-pointer items-center gap-4 py-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-night"
                >
                  <input
                    type="radio"
                    name="cabin"
                    value={c.id}
                    checked={c.id === cabinId}
                    onChange={() => { setCabinId(c.id); setBooked(false) }}
                    className="size-4 accent-night"
                  />
                  <span className="flex-1">
                    <span className="block font-semibold">{c.name}</span>
                    <span className="block text-sm text-night/65">{c.detail}</span>
                  </span>
                  <span className="font-semibold tabular-nums">€{c.pricePerBerth}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mb-2 text-sm font-semibold text-night/60" id="travellers-label">Travellers</p>
              <NumberFlow
                value={travellers}
                min={1}
                max={6}
                onChange={(v) => { setTravellers(v); setBooked(false) }}
                className="items-start [&>div]:border-night/15 [&>div]:bg-white [&>div]:p-2"
                digitClassName="[&>div:nth-child(-n+2)]:hidden [&>div]:bg-night [&>div]:border-night"
              />
            </div>
            <div className="text-right">
              <p className="text-sm text-night/60">Total, {travellers} {berthWord}</p>
              <p className="text-4xl font-extrabold tabular-nums tracking-tight">€{total}</p>
            </div>
          </div>

          <div className="mt-8">
            <TextureButton size="lg" onClick={() => setBooked(true)} className="h-12">
              <span className="text-base font-semibold text-white">
                Book {travellers} {berthWord} for €{total}
              </span>
            </TextureButton>
            <p role="status" className="mt-3 min-h-6 text-sm text-night/70">
              {booked && `Booked: ${travellers} ${cabin.name.toLowerCase()} ${berthWord}, tonight at 19:42. This is a demo, so no ticket was issued.`}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <main className="min-h-svh bg-night font-sans text-paper">
      <Hero />
      <Route />
      <Booking />
      <footer className="bg-paper pb-10 text-sm text-night/55">
        <p className="mx-auto max-w-6xl border-t border-night/10 px-6 pt-6">
          Lantern Line is a fictional railway, built to demo components from Aceternity UI, Magic UI,
          Spell UI, Cult UI and Smooth UI.
        </p>
      </footer>
    </main>
  )
}
