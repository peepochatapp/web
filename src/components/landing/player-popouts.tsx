import type * as React from "react"

import { MockAvatar } from "@/components/landing/mock-chat"
import {
  MockWindow,
  MockWindowControls,
} from "@/components/landing/mock-window"
import { StreamScene } from "@/components/landing/stream-scene"
import { toChannelPerson } from "@/lib/landing/landing-channels"
import { LANDING_STREAMS, STREAM_LOGINS } from "@/lib/landing/landing-streams"
import type { PopoutWindow } from "@/lib/landing/popout-windows"

export function PlayerPopouts({
  windows,
  playing,
  onRaise,
  onMove,
  onClose,
}: {
  windows: readonly PopoutWindow[]
  playing: boolean
  onRaise: (login: string) => void
  onMove: (element: HTMLElement, login: string, x: number, y: number) => void
  onClose: (login: string) => void
}) {
  const startDrag = (login: string, event: React.PointerEvent<HTMLElement>) => {
    const bar = event.currentTarget
    const popout = bar.closest<HTMLElement>("[data-popout]")
    if (
      !popout ||
      event.button !== 0 ||
      (event.target as Element).closest("button")
    ) {
      return
    }
    const offset = {
      x: popout.offsetLeft - event.clientX,
      y: popout.offsetTop - event.clientY - window.scrollY,
    }

    const handleMove = (moveEvent: PointerEvent) =>
      onMove(
        popout,
        login,
        moveEvent.clientX + offset.x,
        moveEvent.clientY + window.scrollY + offset.y
      )
    const finish = () => {
      bar.removeEventListener("pointermove", handleMove)
      bar.removeEventListener("pointerup", finish)
      bar.removeEventListener("pointercancel", finish)
    }

    bar.setPointerCapture(event.pointerId)
    bar.addEventListener("pointermove", handleMove)
    bar.addEventListener("pointerup", finish)
    bar.addEventListener("pointercancel", finish)
  }

  return STREAM_LOGINS.map((login) => {
    const index = windows.findIndex((entry) => entry.login === login)
    const entry = windows[index]
    if (!entry) {
      return null
    }
    const stream = LANDING_STREAMS[login]!
    const { displayName } = stream.channel

    return (
      <div
        key={login}
        role="group"
        aria-label={`${displayName}'s popout player`}
        data-popout={login}
        className="player-popout"
        style={{
          left: `min(${entry.x}%, 100% - var(--popout-width))`,
          top: `${entry.y}%`,
          zIndex: 10 + index,
        }}
        onPointerDown={() => onRaise(login)}
      >
        <MockWindow className="text-[clamp(11.5px,0.95vw,14px)]">
          <div
            className="mock-bar"
            onPointerDown={(event) => startDrag(login, event)}
          >
            <MockAvatar person={toChannelPerson(stream.channel)} />
            <b className="mr-auto ml-[0.3em]">
              {displayName} - Peepochat Player
            </b>
            <MockWindowControls
              closeLabel={`Close ${displayName}'s popout`}
              onClose={() => onClose(login)}
            />
          </div>
          <StreamScene stream={stream} playing={playing} />
        </MockWindow>
      </div>
    )
  })
}
