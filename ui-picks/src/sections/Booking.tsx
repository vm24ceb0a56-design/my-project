import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import confetti from "canvas-confetti"
import { TextureButton } from "@/components/ui/texture-button" // Cult UI
import NumberFlow from "@/components/smoothui/number-flow" // Smooth UI
import { NumberTicker } from "@/components/ui/number-ticker" // Magic UI
import { CABINS } from "@/data"
import { hot, savedBooking } from "@/lib/page"
import { CabinCard } from "./CabinCard"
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

  return (
    <section id="book" aria-labelledby="book-title" className="relative bg-paper text-night">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <h2 id="book-title" className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-none tracking-[-0.03em]">
          Pick where you'll sleep
        </h2>
        <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-night/70">
          Three ways to spend the night. Tilt a card to look inside, then choose one. Prices are per person, one way.
        </p>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {CABINS.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ delay: i * 0.12, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <CabinCard cabin={c} isSelected={c.id === cabinId} onSelect={changeCabin} />
            </motion.div>
          ))}
        </div>

        <div className="mt-14 grid items-start gap-10 rounded-[32px] bg-white/60 p-6 ring-1 ring-night/10 md:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={cabin.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
            >
              <CabinPlan cabin={cabin} occupied={seats} />
            </motion.div>
          </AnimatePresence>

          <div>
            <p className="text-sm font-semibold text-night/60">Your choice</p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight">{cabin.name}, tonight at 19:42</p>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-8">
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
                <p className="mt-2 text-xs text-night/55">Up to {cabin.maxTravellers} in this cabin</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-night/60">
                  {seats} × €{cabin.pricePerBerth}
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
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {bookingId !== null && (
            <motion.div key={bookingId} exit={{ opacity: 0, height: 0 }}>
              <p role="status" className="mt-6 text-sm text-night/70">
                Booked for tonight. This is a demo, so no real ticket was issued.
              </p>
              <Ticket cabin={cabin} travellers={seats} total={total} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
