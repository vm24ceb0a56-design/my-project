import { motion } from "motion/react"
import type { Cabin } from "@/data"

interface TicketProps {
  cabin: Cabin
  travellers: number
  total: number
}

// Deterministic barcode widths so the same booking always prints the same code
function barcode(seed: string): number[] {
  let h = 0
  return Array.from({ length: 26 }, (_, i) => {
    h = (h * 31 + seed.charCodeAt(i % seed.length)) % 997
    return 1 + (h % 3)
  })
}

/** A ticket that feeds out of a slot, like a printer on the platform. */
export function Ticket({ cabin, travellers, total }: TicketProps) {
  const bars = barcode(`${cabin.name}${travellers}${total}`)
  return (
    <div className="mt-6">
      <div aria-hidden className="mx-auto h-3 w-[92%] rounded-full bg-night shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]" />
      <div className="-mt-1.5 overflow-hidden px-[6%]">
        <motion.article
          aria-label="Your ticket"
          initial={{ y: "-105%" }}
          animate={{ y: "0%" }}
          transition={{ duration: 1.6, ease: [0.45, 0, 0.2, 1] }}
          className="relative flex rounded-b-2xl bg-white text-night shadow-[0_24px_40px_-24px_rgba(20,33,61,0.5)]"
        >
          <div className="flex-1 p-5">
            <p className="text-sm font-semibold text-night/55">Lantern Line, tonight</p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight">Amsterdam to Vienna</p>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
              {[
                ["Departs", "19:42"],
                ["Platform", "5B"],
                ["Cabin", cabin.name],
                [travellers === 1 ? "Traveller" : "Travellers", String(travellers)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-night/50">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          {/* Perforated stub */}
          <div className="relative flex w-28 flex-col items-center justify-center border-l-2 border-dashed border-night/15 p-4">
            <span aria-hidden className="absolute -left-2.5 -top-2.5 size-5 rounded-full bg-paper" />
            <span aria-hidden className="absolute -bottom-2.5 -left-2.5 size-5 rounded-full bg-paper" />
            <p className="text-xl font-extrabold tabular-nums">€{total}</p>
            <div aria-hidden className="mt-2 flex h-10 max-w-full items-stretch gap-px overflow-hidden">
              {bars.map((w, i) => (
                <span key={i} className={i % 2 ? "bg-transparent" : "bg-night"} style={{ width: w }} />
              ))}
            </div>
          </div>
        </motion.article>
      </div>
    </div>
  )
}
