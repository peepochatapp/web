import * as React from "react"

import { MockAvatar } from "@/components/landing/mock-chat"
import {
  getDividerKey,
  type SplitBoardControls,
} from "@/hooks/landing/use-split-board"
import type { ChatSplitLayoutNode } from "@/lib/chat/layout/split-layout"
import type { LandingChannel } from "@/lib/landing/landing-channels"
import {
  getSplitGeometry,
  type PercentRect,
  type SplitDividerGeometry,
  type SplitDropTarget,
} from "@/lib/landing/split-geometry"
import { cn } from "@/lib/utils"

const KEYBOARD_STEP = 3

export type SplitPaneDragHandler = (
  login: string,
  event: React.PointerEvent<HTMLElement>
) => void

function toStyle(rect: PercentRect): React.CSSProperties {
  return {
    left: `${rect.left}%`,
    top: `${rect.top}%`,
    width: `${rect.width}%`,
    height: `${rect.height}%`,
  }
}

export function SplitLayoutPreview({
  layout,
  className,
}: {
  layout: ChatSplitLayoutNode
  className?: string
}) {
  return getSplitGeometry(layout).panes.map((entry) => (
    <span
      key={entry.channel}
      className="absolute p-px"
      style={toStyle(entry.rect)}
    >
      <span className={cn("block size-full", className)} />
    </span>
  ))
}

export function SplitBoard({
  layout,
  controls,
  channels,
  label,
  className,
  onInteract,
  renderPane,
}: {
  layout: ChatSplitLayoutNode
  controls: SplitBoardControls
  channels: Readonly<Record<string, LandingChannel>>
  label: string
  className?: string
  onInteract: () => void
  renderPane: (
    login: string,
    onDragStart: SplitPaneDragHandler
  ) => React.ReactNode
}) {
  const {
    boardRef,
    animated,
    activeDivider,
    setActiveDivider,
    drag,
    trackDrag,
    finishDrag,
    resize,
  } = controls
  const geometry = getSplitGeometry(layout)
  const dragChannel = drag ? channels[drag.login] : undefined

  const startPaneDrag: SplitPaneDragHandler = (login, event) => {
    if (event.button !== 0 || event.pointerType === "touch") {
      return
    }
    event.preventDefault()
    onInteract()

    const header = event.currentTarget
    const board = header.closest("[data-split-board]")
    if (!board) {
      return
    }
    const { pointerId } = event
    let target: SplitDropTarget | null = null

    const handleMove = (moveEvent: PointerEvent) => {
      const rect = board.getBoundingClientRect()
      target = trackDrag(
        login,
        moveEvent.clientX - rect.left,
        moveEvent.clientY - rect.top
      )
    }
    const finish = (commit: boolean) => {
      header.removeEventListener("pointermove", handleMove)
      header.removeEventListener("pointerup", handleUp)
      header.removeEventListener("pointercancel", handleCancel)
      finishDrag(login, commit ? target : null)
    }
    const handleUp = () => finish(true)
    const handleCancel = () => finish(false)

    header.setPointerCapture(pointerId)
    header.addEventListener("pointermove", handleMove)
    header.addEventListener("pointerup", handleUp)
    header.addEventListener("pointercancel", handleCancel)
  }

  const getPointerPosition = (
    divider: SplitDividerGeometry,
    event: React.PointerEvent<HTMLElement>
  ) => {
    const rect = boardRef.current?.getBoundingClientRect()
    if (!rect) {
      return divider.position
    }
    return divider.direction === "row"
      ? ((event.clientX - rect.left) / rect.width) * 100
      : ((event.clientY - rect.top) / rect.height) * 100
  }

  return (
    <div
      ref={boardRef}
      role="group"
      aria-label={label}
      data-split-board
      className={cn("split-demo", className)}
      data-animated={animated ? "" : undefined}
    >
      {Object.keys(channels).map((login) => {
        const entry = geometry.panes.find((item) => item.channel === login)
        return entry ? (
          <section
            key={login}
            className="mock-pane"
            style={toStyle(entry.rect)}
          >
            {renderPane(login, startPaneDrag)}
          </section>
        ) : null
      })}

      {geometry.dividers.map((divider) => {
        const row = divider.direction === "row"
        const key = getDividerKey(divider)
        return (
          <div
            key={key}
            role="separator"
            tabIndex={0}
            aria-orientation={row ? "vertical" : "horizontal"}
            aria-label={row ? "Resize left and right" : "Resize top and bottom"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(divider.position)}
            className="split-divider"
            data-active={activeDivider === key ? "" : undefined}
            style={
              row
                ? {
                    left: `${divider.position}%`,
                    top: `${divider.bounds.top}%`,
                    height: `${divider.bounds.height}%`,
                  }
                : {
                    top: `${divider.position}%`,
                    left: `${divider.bounds.left}%`,
                    width: `${divider.bounds.width}%`,
                  }
            }
            onFocus={onInteract}
            onPointerDown={(event) => {
              if (event.button !== 0) {
                return
              }
              onInteract()
              event.currentTarget.setPointerCapture(event.pointerId)
              setActiveDivider(key)
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                resize(key, getPointerPosition(divider, event))
              }
            }}
            onLostPointerCapture={() => setActiveDivider(null)}
            onKeyDown={(event) => {
              const keys = row
                ? ["ArrowLeft", "ArrowRight"]
                : ["ArrowUp", "ArrowDown"]
              const direction = keys.indexOf(event.key)
              if (direction === -1) {
                return
              }
              event.preventDefault()
              onInteract()
              resize(
                key,
                divider.position +
                  (direction === 0 ? -KEYBOARD_STEP : KEYBOARD_STEP)
              )
            }}
          />
        )
      })}

      {drag?.target ? (
        <div className="split-drop-zone" style={toStyle(drag.target.zone)} />
      ) : null}
      {drag && dragChannel ? (
        <div
          className="split-ghost"
          style={{
            transform: `translate(${drag.x + 14}px, ${drag.y + 14}px)`,
          }}
        >
          <MockAvatar
            person={{
              name: dragChannel.displayName,
              avatarUrl: dragChannel.profileImageUrl,
            }}
          />
          {dragChannel.displayName}
        </div>
      ) : null}
    </div>
  )
}
