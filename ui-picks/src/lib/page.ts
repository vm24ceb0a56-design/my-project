export const prefersReducedMotion: boolean =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

// When the page is hosted on claude.ai, a new version reloads it. These hooks keep
// the visitor's booking choices across that reload.
export interface SavedBooking {
  cabinId?: number
  travellers?: number
}

interface HotApi {
  data?: SavedBooking
  snapshot?: (get: () => SavedBooking) => void
}

export const hot: HotApi | undefined = (window as unknown as { claude?: { hot?: HotApi } }).claude?.hot
export const savedBooking: SavedBooking = hot?.data ?? {}
