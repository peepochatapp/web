import * as React from "react"

import { useLandingMotion } from "@/hooks/landing/landing-motion"
import { cn } from "@/lib/utils"

export function TiltStage({
  planeRef,
  restX = 5,
  restY = -7,
  className,
  children,
}: {
  planeRef: React.RefObject<HTMLDivElement | null>
  restX?: number
  restY?: number
  className?: string
  children: React.ReactNode
}) {
  const { paused, reducedMotion } = useLandingMotion()
  const still = paused || reducedMotion

  const setTilt = (x: number, y: number) => {
    planeRef.current?.style.setProperty("--tilt-x", `${x.toFixed(2)}deg`)
    planeRef.current?.style.setProperty("--tilt-y", `${y.toFixed(2)}deg`)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (still || event.pointerType !== "mouse") {
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    setTilt(y * -5, x * 7)
  }

  return (
    <div
      className={cn("tilt-stage", className)}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt(0, 0)}
    >
      <div
        ref={planeRef}
        className="tilt-stage-plane"
        style={
          {
            "--tilt-rest-x": `${restX}deg`,
            "--tilt-rest-y": `${restY}deg`,
          } as React.CSSProperties
        }
      >
        {children}
      </div>
    </div>
  )
}
