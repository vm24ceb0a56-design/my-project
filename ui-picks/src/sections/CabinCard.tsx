import {
  BedDouble,
  BellRing,
  Check,
  Coffee,
  Croissant,
  Droplets,
  KeyRound,
  Lamp,
  Lock,
  Luggage,
  Plug,
  Ruler,
  ShowerHead,
  Users,
  Wine,
  type LucideIcon,
} from "lucide-react"
import { CardBody, CardContainer, CardGlare, CardItem } from "@/components/ui/3d-card" // Aceternity UI
import type { AmenityIcon, Cabin } from "@/data"
import { CabinIllustration } from "./CabinIllustration"

const ICONS: Record<AmenityIcon, LucideIcon> = {
  bed: BedDouble,
  coffee: Coffee,
  croissant: Croissant,
  plug: Plug,
  lock: Lock,
  key: KeyRound,
  droplets: Droplets,
  lamp: Lamp,
  luggage: Luggage,
  wine: Wine,
  shower: ShowerHead,
  bell: BellRing,
}

interface CabinCardProps {
  cabin: Cabin
  isSelected: boolean
  onSelect: (id: number) => void
}

export function CabinCard({ cabin, isSelected, onSelect }: CabinCardProps) {
  const unit = cabin.id === 0 ? "seat" : "berth"
  const specs = [
    { icon: Ruler, label: "Compartment", value: `${cabin.area} m²` },
    { icon: BedDouble, label: cabin.id === 0 ? "Seat" : "Bed", value: cabin.bedSize },
    { icon: Users, label: "Sharing", value: cabin.occupancy },
  ]

  return (
    <CardContainer isLifted={isSelected} containerClassName="py-0 w-full h-full" className="h-full w-full">
      <CardBody
        className={`relative flex h-full w-full flex-col rounded-[28px] bg-[#111c38] p-5 text-paper transition-shadow duration-300 ${
          isSelected
            ? "shadow-[0_30px_80px_-30px_rgba(245,184,65,0.55)] ring-2 ring-lamp"
            : "shadow-[0_30px_60px_-35px_rgba(20,33,61,0.9)] ring-1 ring-white/10"
        }`}
      >
        <CardGlare />

        <CardItem translateZ={40} className="flex w-full items-start justify-between gap-3">
          <div>
            <h3 className="text-2xl font-extrabold tracking-tight">{cabin.name}</h3>
            <p className="mt-1 text-sm text-paper/65">{cabin.tagline}</p>
          </div>
          {cabin.badge && (
            <span className="shrink-0 rounded-full bg-lamp/15 px-2.5 py-1 text-xs font-semibold text-lamp ring-1 ring-lamp/30">
              {cabin.badge}
            </span>
          )}
        </CardItem>

        <CardItem translateZ={90} rotateX={6} className="mt-4 w-full overflow-hidden rounded-2xl ring-1 ring-white/10">
          <CabinIllustration cabinId={cabin.id} label={`Drawing of the ${cabin.name.toLowerCase()} compartment`} />
        </CardItem>

        <CardItem translateZ={30} as="dl" className="mt-4 w-full divide-y divide-white/10 rounded-2xl bg-white/[0.04] px-4 ring-1 ring-white/5">
          {specs.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center justify-between gap-4 py-2.5 text-sm">
              <dt className="flex items-center gap-2 text-paper/60">
                <Icon aria-hidden className="size-4" />
                {label}
              </dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
        </CardItem>

        <CardItem translateZ={20} as="ul" className="mt-4 w-full space-y-2.5 text-sm">
          {cabin.amenities.map(({ icon, label }) => {
            const Icon = ICONS[icon]
            return (
              <li key={label} className="flex items-center gap-3 text-paper/85">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-lamp/10 text-lamp">
                  <Icon aria-hidden className="size-4" />
                </span>
                {label}
              </li>
            )
          })}
          <li className="flex items-center gap-3 text-paper/85">
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-lamp/10 text-lamp">
              <Coffee aria-hidden className="size-4" />
            </span>
            {cabin.breakfast}
          </li>
        </CardItem>

        <CardItem translateZ={60} className="mt-auto flex w-full items-end justify-between gap-4 pt-6">
          <p>
            <span className="text-4xl font-extrabold tracking-tight">€{cabin.pricePerBerth}</span>
            <span className="ml-1.5 text-sm text-paper/55">per {unit}</span>
          </p>
          <button
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(cabin.id)}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-all active:scale-95 ${
              isSelected
                ? "bg-lamp text-night shadow-[0_0_30px_-6px_rgba(245,184,65,0.9)]"
                : "bg-white/10 text-paper hover:bg-white/20"
            }`}
          >
            {isSelected && <Check aria-hidden className="size-4" />}
            {isSelected ? "Selected" : "Choose"}
          </button>
        </CardItem>
      </CardBody>
    </CardContainer>
  )
}
