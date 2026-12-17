export interface Stop {
  time: string
  name: string
  moment: string
}

export interface Cabin {
  id: number
  name: string
  detail: string
  pricePerBerth: number
  perks: string[]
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
    detail: "A deep seat in a six-person compartment.",
    pricePerBerth: 49,
    perks: ["Blanket and eye mask", "Shared compartment of six", "Breakfast to buy on board"],
    plan: [3, 3],
    maxTravellers: 6,
  },
  {
    id: 1,
    name: "Couchette",
    detail: "A proper bunk to lie flat, with fresh bedding.",
    pricePerBerth: 89,
    perks: ["Pillow, duvet and sheets", "Four bunks per cabin", "Breakfast included"],
    plan: [2, 2],
    maxTravellers: 4,
  },
  {
    id: 2,
    name: "Private sleeper",
    detail: "A lockable cabin of your own with a washbasin.",
    pricePerBerth: 169,
    perks: ["Real beds, made up for you", "Washbasin and towels", "Breakfast brought to your door"],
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
