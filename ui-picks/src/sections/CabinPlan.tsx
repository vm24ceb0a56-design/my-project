import { motion } from "motion/react"
import type { Cabin } from "@/data"

interface CabinPlanProps {
  cabin: Cabin
  occupied: number
}

/** Top-down drawing of one compartment. Berths light up as travellers are added. */
export function CabinPlan({ cabin, occupied }: CabinPlanProps) {
  let berthIndex = 0
  return (
    <figure className="relative rounded-[28px] bg-night p-5 shadow-[inset_0_2px_0_rgba(255,255,255,0.06)]">
      {/* Window along the outer wall, with night passing outside */}
      <div aria-hidden className="relative mb-4 h-7 overflow-hidden rounded-full bg-[#0a1124] ring-1 ring-white/10">
        <div className="absolute inset-0 animate-[window-pass_6s_linear_infinite] bg-[repeating-linear-gradient(90deg,transparent_0_46px,rgba(245,184,65,0.55)_46px_48px,transparent_48px_120px)] motion-reduce:animate-none" />
      </div>
      <div className="flex flex-col gap-3">
        {cabin.plan.map((count, row) => (
          <div key={row} className="flex gap-3">
            {Array.from({ length: count }, () => {
              const index = berthIndex++
              const isTaken = index < occupied
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    backgroundColor: isTaken ? "#F5B841" : "rgba(220,227,236,0.08)",
                    boxShadow: isTaken ? "0 0 28px -4px rgba(245,184,65,0.7)" : "0 0 0 0 rgba(0,0,0,0)",
                  }}
                  transition={{ delay: index * 0.05, type: "spring", stiffness: 300, damping: 22 }}
                  className="flex h-20 flex-1 items-end rounded-2xl p-3 ring-1 ring-white/10"
                >
                  {/* Pillow */}
                  <span className={`h-3 w-8 rounded-full ${isTaken ? "bg-night/30" : "bg-paper/15"}`} />
                </motion.div>
              )
            })}
          </div>
        ))}
      </div>
      <figcaption className="mt-4 text-sm text-paper/60">
        {occupied} of {cabin.maxTravellers} {cabin.id === 0 ? "seats" : "berths"} yours
      </figcaption>
    </figure>
  )
}
