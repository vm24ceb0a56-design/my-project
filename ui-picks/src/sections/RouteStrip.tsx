import { ScrollVelocityContainer, ScrollVelocityRow } from "@/components/ui/scroll-based-velocity" // Magic UI
import { STOPS } from "@/data"
import { prefersReducedMotion } from "@/lib/page"

const OUTLINED = "text-transparent [-webkit-text-stroke:1.5px_rgba(220,227,236,0.55)]"

export function RouteStrip() {
  const speed = prefersReducedMotion ? 0 : 1
  return (
    <section aria-label="Stops on tonight's route" className="overflow-hidden border-y border-white/10 bg-steel/30 py-8">
      <ScrollVelocityContainer className="flex flex-col gap-3">
        <ScrollVelocityRow baseVelocity={2 * speed} direction={1}>
          {STOPS.map((stop, i) => (
            <span
              key={stop.name}
              className={`mx-6 text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold tracking-[-0.03em] ${i % 2 ? OUTLINED : "text-paper"}`}
            >
              {stop.name}
            </span>
          ))}
        </ScrollVelocityRow>
        <ScrollVelocityRow baseVelocity={2 * speed} direction={-1} aria-hidden>
          {STOPS.map((stop) => (
            <span key={stop.time} className="mx-8 text-xl font-semibold tabular-nums text-lamp/80">
              {stop.time}
              <span className="ml-8 text-paper/25">•</span>
            </span>
          ))}
        </ScrollVelocityRow>
      </ScrollVelocityContainer>
    </section>
  )
}
