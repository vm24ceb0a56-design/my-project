import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import confetti from "canvas-confetti"
import { DirectionAwareTabs } from "@/components/ui/direction-aware-tabs" // Cult UI
import { TextureButton } from "@/components/ui/texture-button" // Cult UI
import NumberFlow from "@/components/smoothui/number-flow" // Smooth UI
import { NumberTicker } from "@/components/ui/number-ticker" // Magic UI
import { CABINS, type Cabin } from "@/data"
import { hot, savedBooking } from "@/lib/page"
import { CabinPlan } from "./CabinPlan"
import { Ticket } from "./Ticket"

const CONFETTI_COLORS = ["#F5B841", "#ffd98a", "#DCE3EC", "#14213D"]

function fireConfetti(from: HTMLElement) {
  const rect = from.getBoundingClientRect()
  const origin = {
    x: (rect.left + rect.width / 2) / window.innerWidth,
    y: (rect.top + rect.height / 2) / window.innerHeight,
  }
  const shared = { origin, colors: CONFETTI_COLORS, disableForReducedMotion: true, zIndex: 60 }
  void confetti({ ...shared, particleCount: 90, spread: 75, startVelocity: 42 })
  void confetti({ ...shared, particleCount: 40, spread: 120, startVelocity: 25, scalar: 0.8 })
}

function CabinPanel({ cabin, travellers }: { cabin: Cabin; travellers: number }) {
  return (
    <div className="grid items-start gap-6 pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <CabinPlan cabin={cabin} occupied={travellers} />
      <div>
        <p className="text-3xl font-extrabold tracking-tight">
          €{cabin.pricePerBerth}
          <span className="ml-2 text-base font-semibold text-night/55">per {cabin.id === 0 ? "seat" : "berth"}</span>
        </p>
        <p className="mt-2 text-lg text-night/75">{cabin.detail}</p>
        <ul className="mt-5 space-y-2.5">
          {cabin.perks.map((perk, i) => (
            <motion.li
              key={perk}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.07 }}
              className="flex items-center gap-3"
            >
              <span aria-hidden className="size-2 shrink-0 rounded-full bg-lamp" />
              {perk}
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function Booking() {
  const [cabinId, setCabinId] = useState(savedBooking.cabinId ?? 1)
  const [travellers, setTravellers] = useState(savedBooking.travellers ?? 2)
  const [bookingId, setBookingId] = useState<number | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    hot?.snapshot?.(() => ({ cabinId, travellers }))
  }, [cabinId, travellers])

  const cabin = CABINS.find((c) => c.id === cabinId) ?? CABINS[0]
  const seats = Math.min(travellers, cabin.maxTravellers)
  const total = cabin.pricePerBerth * seats
  const unit = cabin.id === 0 ? (seats === 1 ? "seat" : "seats") : seats === 1 ? "berth" : "berths"

  const changeCabin = (id: number) => {
    setCabinId(id)
    setBookingId(null)
  }
  const changeTravellers = (n: number) => {
    setTravellers(n)
    setBookingId(null)
  }
  const book = () => {
    setBookingId(Date.now())
    if (buttonRef.current) fireConfetti(buttonRef.current)
  }

  const tabs = CABINS.map((c) => ({
    id: c.id,
    label: c.name,
    content: <CabinPanel cabin={c} travellers={Math.min(travellers, c.maxTravellers)} />,
  }))

  return (
    <section id="book" aria-labelledby="book-title" className="relative bg-paper text-night">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 id="book-title" className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-none tracking-[-0.03em]">
              Pick where you'll sleep
            </h2>
            <p className="mt-4 max-w-[44ch] text-lg leading-relaxed text-night/70">
              Departs nightly at 19:42 from platform 5B. Prices are per person, one way.
            </p>
          </div>
        </div>

        <div className="mt-10">
          <DirectionAwareTabs
            tabs={tabs}
            defaultTab={cabinId}
            onChange={changeCabin}
            className="bg-night p-1 [&_button]:px-3 [&_button]:py-2.5 [&_button]:text-[13px] sm:[&_button]:px-4 sm:[&_button]:text-sm"
          />
        </div>

        <div className="mt-10 flex flex-wrap items-end justify-between gap-8 border-t border-night/10 pt-8">
          <div>
            <p className="mb-2 text-sm font-semibold text-night/60">Travellers</p>
            <NumberFlow
              value={seats}
              min={1}
              max={cabin.maxTravellers}
              onChange={changeTravellers}
              className="items-start [&>div]:border-night/15 [&>div]:bg-white [&>div]:p-2"
              digitClassName="[&>div:nth-child(-n+2)]:hidden [&>div]:bg-night [&>div]:border-night"
            />
          </div>
          <div className="text-right">
            <p className="text-sm text-night/60">
              Total for {seats} {unit}
            </p>
            <p className="text-5xl font-extrabold tracking-tight">
              €<NumberTicker value={total} startValue={0} className="tracking-tight text-night" />
            </p>
          </div>
        </div>

        <div className="mt-8">
          <TextureButton ref={buttonRef} size="lg" onClick={book} className="h-14">
            <span className="text-lg font-semibold text-white">
              Book {seats} {unit} for €{total}
            </span>
          </TextureButton>
          <AnimatePresence mode="wait">
            {bookingId !== null && (
              <motion.div key={bookingId} exit={{ opacity: 0, height: 0 }}>
                <p role="status" className="mt-4 text-sm text-night/70">
                  Booked for tonight. This is a demo, so no real ticket was issued.
                </p>
                <Ticket cabin={cabin} travellers={seats} total={total} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
