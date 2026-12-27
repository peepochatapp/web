import * as React from "react"

import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { DemoPlayer, type DemoScript } from "@/lib/landing/demo-player"

export function useDemo<T extends HTMLElement>(script: DemoScript) {
  const reducedMotion = usePrefersReducedMotion()
  const stageRef = React.useRef<T>(null)
  const cursorRef = React.useRef<HTMLDivElement>(null)
  const playerRef = React.useRef<DemoPlayer | null>(null)
  const scriptRef = React.useRef(script)
  const takenOverRef = React.useRef(false)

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

  const takeOver = React.useCallback(() => {
    if (takenOverRef.current) {
      return false
    }
    takenOverRef.current = true
    playerRef.current?.stop()
    return true
  }, [])

  const stop = React.useCallback(() => {
    takenOverRef.current = true
    playerRef.current?.stop()
  }, [])

  const play = React.useCallback((next: DemoScript) => {
    takenOverRef.current = true
    return playerRef.current?.play(next) ?? Promise.resolve(false)
  }, [])

  return { stageRef, cursorRef, takeOver, stop, play }
}
