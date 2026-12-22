import * as React from "react"

import { useLandingMotion } from "@/hooks/landing/landing-motion"
import { DemoPlayer, type DemoScript } from "@/lib/landing/demo-player"

export function useDemo<T extends HTMLElement>(script: DemoScript) {
  const { paused, reducedMotion } = useLandingMotion()
  const stageRef = React.useRef<T>(null)
  const cursorRef = React.useRef<HTMLDivElement>(null)
  const playerRef = React.useRef<DemoPlayer | null>(null)
  const scriptRef = React.useRef(script)
  const takenOverRef = React.useRef(false)
  const pausedRef = React.useRef(paused)

  React.useEffect(() => {
    scriptRef.current = script
  }, [script])

  React.useEffect(() => {
    const stage = stageRef.current
    if (!stage) {
      return
    }

    const player = new DemoPlayer(stage, cursorRef.current, {
      instant: reducedMotion,
    })
    playerRef.current = player
    player.setPaused(pausedRef.current)
    if (!takenOverRef.current) {
      player.loop((demo) => scriptRef.current(demo))
    }

    const observer = new IntersectionObserver(
      (entries) => {
        player.setVisible(entries.at(-1)?.isIntersecting ?? false)
      },
      { threshold: 0.1 }
    )
    observer.observe(stage)

    return () => {
      observer.disconnect()
      player.stop()
      playerRef.current = null
    }
  }, [reducedMotion])

  React.useEffect(() => {
    pausedRef.current = paused
    playerRef.current?.setPaused(paused)
  }, [paused])

  const takeOver = React.useCallback(() => {
    if (takenOverRef.current) {
      return false
    }
    takenOverRef.current = true
    playerRef.current?.stop()
    return true
  }, [])

  const play = React.useCallback((next: DemoScript) => {
    takenOverRef.current = true
    return playerRef.current?.play(next) ?? Promise.resolve(false)
  }, [])

  return { stageRef, cursorRef, takeOver, play }
}
