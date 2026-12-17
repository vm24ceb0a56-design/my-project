import { MotionConfig } from "motion/react"
import { Hero } from "@/sections/Hero"
import { RouteStrip } from "@/sections/RouteStrip"
import { Journey } from "@/sections/Journey"
import { Booking } from "@/sections/Booking"
import { Footer } from "@/sections/Footer"

export default function App() {
  return (
    // reducedMotion="user" turns off transform animations for visitors who ask for less motion
    <MotionConfig reducedMotion="user">
      <main className="min-h-svh bg-night font-sans text-paper">
        <Hero />
        <RouteStrip />
        <Journey />
        <Booking />
      </main>
      <Footer />
    </MotionConfig>
  )
}
