import { lazy, Suspense, useState } from "react"
import { motion, useMotionValueEvent, useScroll } from "motion/react"
import { TextFlippingBoard } from "@/components/ui/text-flipping-board" // Aceternity UI
import { StarsBackground } from "@/components/ui/stars-background" // Aceternity UI
import { ShootingStars } from "@/components/ui/shooting-stars" // Aceternity UI
import { TextAnimate } from "@/components/ui/text-animate" // Magic UI
import { BOARD_ROWS } from "@/data"
import { prefersReducedMotion } from "@/lib/page"

// Spell UI light rays pull in three.js, so load them after first paint
const LightRays = lazy(() => import("@/components/light-rays"))

const EASE_OUT = [0.16, 1, 0.3, 1] as const

function Nav() {
  const { scrollY } = useScroll()
  const [isScrolled, setIsScrolled] = useState(false)
  useMotionValueEvent(scrollY, "change", (y) => setIsScrolled(y > 40))

  return (
    <div className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <motion.nav
        aria-label="Main"
        initial={{ y: -40, opacity: 0 }}
        animate={{
          y: 0,
          opacity: 1,
          maxWidth: isScrolled ? 560 : 1152,
          backgroundColor: isScrolled ? "rgba(20,33,61,0.72)" : "rgba(20,33,61,0)",
          paddingLeft: isScrolled ? 20 : 8,
          paddingRight: isScrolled ? 8 : 8,
        }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className={`flex w-full items-center justify-between rounded-full py-2 backdrop-blur-md ${isScrolled ? "ring-1 ring-white/10" : ""}`}
      >
        <a href="#top" className="flex items-center gap-2 rounded-full text-lg font-bold tracking-tight text-paper">
          <span aria-hidden className="size-2.5 rounded-full bg-lamp shadow-[0_0_12px_3px_rgba(245,184,65,0.7)]" />
          Lantern Line
        </a>
        <div className="flex items-center gap-1 text-sm">
          <a href="#journey" className="hidden rounded-full px-3 py-2 text-paper/75 transition-colors hover:text-paper sm:block">
            The journey
          </a>
          <a
            href="#book"
            className="rounded-full bg-lamp px-4 py-2 font-semibold text-night transition-transform hover:scale-[1.04] active:scale-95"
          >
            Book a cabin
          </a>
        </div>
      </motion.nav>
    </div>
  )
}

export function Hero() {
  return (
    <header id="top" className="relative isolate overflow-hidden">
      <StarsBackground className="-z-20" starDensity={0.0002} allStarsTwinkle={!prefersReducedMotion} twinkleProbability={0.8} />
      {!prefersReducedMotion && (
        <ShootingStars className="-z-20" starColor="#ffe2a6" trailColor="#F5B841" minDelay={1600} maxDelay={4200} />
      )}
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
      {/* Fade the sky into the next band so the stars don't end on a hard edge */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-night" />

      <Nav />

      <div className="mx-auto grid min-h-[100svh] max-w-6xl items-center gap-12 px-6 pb-20 pt-32 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <TextAnimate
            as="h1"
            by="word"
            animation="blurInUp"
            duration={0.9}
            className="text-[clamp(2.6rem,6vw,4.75rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-paper"
          >
            Fall asleep in Amsterdam. Wake up in Vienna.
          </TextAnimate>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8, ease: EASE_OUT }}
            className="mt-6 max-w-[34ch] text-lg leading-relaxed text-paper/75"
          >
            One overnight train, eight stops, thirteen hours. Board after dinner and step out at breakfast, with no airport
            in between.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8, ease: EASE_OUT }}
            className="mt-8 flex flex-wrap items-center gap-5"
          >
            <a
              href="#book"
              className="group relative overflow-hidden rounded-full bg-lamp px-6 py-3.5 font-semibold text-night shadow-[0_0_40px_-6px_rgba(245,184,65,0.8)] transition-transform hover:scale-[1.03] active:scale-95"
            >
              <span className="relative z-10">See cabins and prices</span>
              {/* A glint sweeps across the button on hover */}
              <span
                aria-hidden
                className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/50 blur-md transition-transform duration-700 group-hover:translate-x-[420%]"
              />
            </a>
            <a href="#journey" className="rounded-sm text-paper/80 underline decoration-paper/30 underline-offset-4 hover:decoration-lamp">
              Ride the route
            </a>
          </motion.div>
        </div>

        <motion.div
          className="dark"
          initial={{ opacity: 0, y: 60, rotateX: 25, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          transition={{ delay: 0.3, duration: 1.2, ease: EASE_OUT }}
          style={{ transformPerspective: 1200 }}
        >
          <TextFlippingBoard
            rows={BOARD_ROWS}
            duration={prefersReducedMotion ? 0.2 : 1.6}
            className="max-w-none bg-[#0c1222] shadow-[0_40px_120px_-30px_rgba(245,184,65,0.35)] ring-1 ring-white/5"
          />
          <p className="mt-3 text-right text-sm text-paper/50">Tonight's departures, Amsterdam Centraal</p>
        </motion.div>
      </div>
    </header>
  )
}
