import { TextHoverEffect } from "@/components/ui/text-hover-effect" // Aceternity UI

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-night pt-16">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6 px-6 text-paper/70">
        <p className="max-w-[40ch]">
          Lantern Line is a fictional railway, built to demo components from Aceternity UI, Magic UI, Spell UI, Cult UI
          and Smooth UI.
        </p>
        <a href="#top" className="h-fit rounded-sm underline decoration-paper/30 underline-offset-4 hover:decoration-lamp">
          Back to the platform
        </a>
      </div>
      <div className="mx-auto -mb-[4%] mt-6 h-[clamp(9rem,26vw,22rem)] max-w-7xl">
        <TextHoverEffect text="LANTERN" duration={0.15} />
      </div>
    </footer>
  )
}
