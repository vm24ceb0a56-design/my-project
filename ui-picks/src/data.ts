export interface Stop {
  time: string
  name: string
  moment: string
}

export type AmenityIcon = "bed" | "coffee" | "croissant" | "plug" | "lock" | "key" | "droplets" | "lamp" | "luggage" | "wine" | "shower" | "bell"

export interface Amenity {
  icon: AmenityIcon
  label: string
}

export interface Cabin {
  id: number
  name: string
  tagline: string
  badge?: string
  pricePerBerth: number
  /** Compartment floor area in square metres */
  area: number
  bedSize: string
  occupancy: string
  breakfast: string
  amenities: Amenity[]
  /** Berths drawn in the cabin plan: rows of [count] berth blocks */
  plan: number[]
  maxTravellers: number
}

export const STOPS: Stop[] = [
  { time: "19:42", name: "Amsterdam Centraal", moment: "Doors close. The restaurant car opens as the city lights slide past." },
  { time: "20:41", name: "Arnhem", moment: "Last stop in the Netherlands. Dinner is served: soup, schnitzel, a glass of Grüner Veltliner." },
  { time: "22:15", name: "Cologne", moment: "The cathedral glows beside the platform. Your attendant turns down the berths." },
  { time: "00:38", name: "Frankfurt Süd", moment: "Lights low in the corridor. Most of the train is asleep." },
  { time: "03:12", name: "Nuremberg", moment: "A quiet halt in the dark. You won't notice it." },
  { time: "05:47", name: "Passau", moment: "Across the Danube into Austria as the sky starts to pale." },
  { time: "07:20", name: "Linz", moment: "Breakfast trays roll down the corridor: coffee, rolls, apricot jam." },
  { time: "09:05", name: "Vienna Hbf", moment: "You step out rested, in the middle of the city, ready for the day." },
]

export const CABINS: Cabin[] = [
  {
    id: 0,
    name: "Reclining seat",
    tagline: "The cheapest way to cross Europe overnight.",
    pricePerBerth: 49,
    area: 4.5,
    bedSize: "Seat reclines to 125°",
    occupancy: "Shared, 6 per compartment",
    breakfast: "Coffee and pastries from the trolley, to buy",
    amenities: [
      { icon: "bed", label: "Blanket, neck pillow and eye mask" },
      { icon: "plug", label: "Shared power socket by the window" },
      { icon: "lamp", label: "Personal reading light" },
      { icon: "luggage", label: "Rack space for one large case" },
    ],
    plan: [3, 3],
    maxTravellers: 6,
  },
  {
    id: 1,
    name: "Couchette",
    tagline: "Lie flat on a proper bunk with fresh bedding.",
    badge: "Most booked",
    pricePerBerth: 89,
    area: 4.5,
    bedSize: "Bunks 70 × 190 cm",
    occupancy: "Shared, 4 per compartment",
    breakfast: "Coffee or tea, rolls, butter and apricot jam",
    amenities: [
      { icon: "bed", label: "Pillow, duvet and clean sheets" },
      { icon: "lock", label: "Door locks from the inside at night" },
      { icon: "plug", label: "Power and USB socket at every bunk" },
      { icon: "droplets", label: "Bottle of water on each pillow" },
    ],
    plan: [2, 2],
    maxTravellers: 4,
  },
  {
    id: 2,
    name: "Private sleeper",
    tagline: "A cabin of your own, made up before you board.",
    pricePerBerth: 169,
    area: 6.2,
    bedSize: "Beds 80 × 195 cm",
    occupancy: "Private, for 1 or 2",
    breakfast: "Hot breakfast brought to your door at 07:30",
    amenities: [
      { icon: "key", label: "Keycard lock, the cabin is only yours" },
      { icon: "shower", label: "Washbasin, towels and toiletries" },
      { icon: "wine", label: "Welcome drink and evening snack" },
      { icon: "bell", label: "Attendant call button by the bed" },
    ],
    plan: [1, 1],
    maxTravellers: 2,
  },
]

// time (5) + space + destination (11) + space + platform (4) = 22 board columns
const departure = (time: string, to: string, platform: string): string =>
  `${time} ${to.padEnd(11)} ${platform.padStart(4)}`.slice(0, 22)

export const BOARD_ROWS = [
  "AMSTERDAM CENTRAAL",
  "",
  departure("19:42", "VIENNA HBF", "5B"),
  departure("20:10", "PRAGUE", "7A"),
  departure("21:05", "ZURICH HB", "11"),
  departure("22:30", "COPENHAGEN", "4"),
]
