import { useRef } from "react"
import { motion, useScroll, useTransform } from "motion/react"
import { Timeline } from "@/components/ui/timeline" // Aceternity UI
import { StarsBackground } from "@/components/ui/stars-background" // Aceternity UI
import { STOPS } from "@/data"

// Sky colour through the night: dusk, midnight, the small hours, first light, sunrise
const SKY_STOPS = [0, 0.3, 0.6, 0.85, 1]
const SKY_COLORS = ["#14213D", "#0d1730", "#0a1228", "#3b3560", "#8a5a6a"]

export function Journey() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] })
  const sky = useTransform(scrollYProgress, SKY_STOPS, SKY_COLORS)
  const starsOpacity = useTransform(scrollYProgress, [0, 0.15, 0.7, 0.95], [0, 1, 1, 0])
  const sunY = useTransform(scrollYProgress, [0.75, 1], ["60%", "0%"])
  const sunOpacity = useTransform(scrollYProgress, [0.72, 0.95], [0, 1])

  const entries = STOPS.map((stop, i) => ({
    title: stop.time,
    content: (
      <motion.div
        initial={{ opacity: 0, x: 40, filter: "blur(6px)" }}
        whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-20% 0px" }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-xl rounded-2xl bg-night/50 p-6 ring-1 ring-white/10 backdrop-blur-sm"
      >
        <p className="text-sm text-lamp">{i === 0 ? "Departure" : i === STOPS.length - 1 ? "Arrival" : `Stop ${i}`}</p>
        <h3 className="mt-1 text-2xl font-bold text-paper md:text-3xl">{stop.name}</h3>
        <p className="mt-3 text-lg leading-relaxed text-paper/75">{stop.moment}</p>
      </motion.div>
    ),
  }))

  return (
    <motion.section
      id="journey"
      ref={ref}
      aria-labelledby="journey-title"
      style={{ backgroundColor: sky }}
      className="relative isolate overflow-hidden"
    >
      <motion.div style={{ opacity: starsOpacity }} className="absolute inset-0 -z-10">
        <StarsBackground starDensity={0.00018} />
      </motion.div>
      <motion.div
        aria-hidden
        style={{ y: sunY, opacity: sunOpacity }}
        className="pointer-events-none absolute -bottom-[40vh] left-1/2 -z-10 size-[80vh] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#ffd98a_0%,#F5B841_22%,rgba(224,122,46,0.45)_45%,transparent_70%)]"
      />

      <div className="mx-auto max-w-6xl px-6 pt-28">
        <h2 id="journey-title" className="max-w-[16ch] text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[1] tracking-[-0.03em] text-paper">
          Thirteen hours, mostly spent asleep.
        </h2>
        <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-paper/70">
          Scroll through the night. Dinner as you leave the Netherlands, sleep through Germany, breakfast on the Danube.
        </p>
      </div>
      <Timeline data={entries} />
    </motion.section>
  )
}
