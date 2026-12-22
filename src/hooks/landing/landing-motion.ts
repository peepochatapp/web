import * as React from "react"

export type LandingMotion = {
  paused: boolean
  reducedMotion: boolean
}

export const LandingMotionContext = React.createContext<LandingMotion>({
  paused: false,
  reducedMotion: false,
})

export function useLandingMotion() {
  return React.useContext(LandingMotionContext)
}
