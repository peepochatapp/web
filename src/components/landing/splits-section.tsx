import * as React from "react"

import {
  MockAvatar,
  MockComposer,
  MockLine,
  MockPaneHeader,
} from "@/components/landing/mock-chat"
import { MockCursor } from "@/components/landing/mock-cursor"
import { useChatFeed } from "@/hooks/landing/use-chat-feed"
import { useDemo } from "@/hooks/landing/use-demo"
import { useIntersectionVisible } from "@/hooks/use-intersection-visible"
import {
  clampAdjacentSplitSizes,
  moveSplitLayoutPane,
  resizeSplitLayoutChildren,
  type ChatSplitLayoutNode,
  type SplitLayoutEdge,
} from "@/lib/chat/layout/split-layout"
import {
  LANDING_CHANNELS,
  type LandingChannel,
} from "@/lib/landing/landing-channels"
import {
  LEFT_CHAT_POOL,
  RIGHT_CHAT_POOL,
  rotatePool,
  type LandingChatTemplate,
} from "@/lib/landing/landing-chat"
import {
  getDividerSizes,
  getSplitDropTarget,
  getSplitGeometry,
  type PercentRect,
  type SplitDividerGeometry,
  type SplitDropTarget,
} from "@/lib/landing/split-geometry"

const CHANNELS_BY_LOGIN: Record<string, LandingChannel> = {
  rcwlol: LANDING_CHANNELS.rcwlol,
  dhinkha: LANDING_CHANNELS.dhinkha,
  toastercat_: LANDING_CHANNELS.toastercat,
  xrayc4: LANDING_CHANNELS.xrayc4,
}
const CHANNEL_LOGINS = Object.keys(CHANNELS_BY_LOGIN)

const ALL_CHAT = [...LEFT_CHAT_POOL, ...RIGHT_CHAT_POOL]
const FEEDS: Record<
  string,
  { seed: LandingChatTemplate[]; pool: LandingChatTemplate[]; every: number }
> = Object.fromEntries(
  CHANNEL_LOGINS.map((login, index) => [
    login,
    {
      seed: rotatePool(ALL_CHAT, index * 5 + 2),
      pool: rotatePool(ALL_CHAT, index * 5 + 1),
      every: 2700 + index * 600,
    },
  ])
)

const MIN_PANE_SIZE = 18
const KEYBOARD_STEP = 3

type LayoutPreset = {
  name: string
  layout: ChatSplitLayoutNode
}

const pane = (channel: string, size: number) => ({
  node: { type: "pane" as const, channel },
  size,
})

const split = (
  direction: "row" | "column",
  children: { node: ChatSplitLayoutNode; size: number }[]
): ChatSplitLayoutNode => ({ type: "split", direction, children })

const [FIRST, SECOND, THIRD, FOURTH] = CHANNEL_LOGINS as [
  string,
  string,
  string,
  string,
]

const PRESETS: readonly LayoutPreset[] = [
  {
    name: "One big, two small",
    layout: split("row", [
      pane(FIRST, 58),
      { node: split("column", [pane(SECOND, 50), pane(THIRD, 50)]), size: 42 },
    ]),
  },
  {
    name: "Side by side",
    layout: split("row", [pane(FIRST, 50), pane(SECOND, 50)]),
  },
  {
    name: "Stacked",
    layout: split("column", [pane(FIRST, 50), pane(SECOND, 50)]),
  },
  {
    name: "Four at once",
    layout: split("row", [
      { node: split("column", [pane(FIRST, 50), pane(THIRD, 50)]), size: 50 },
      { node: split("column", [pane(SECOND, 50), pane(FOURTH, 50)]), size: 50 },
    ]),
  },
]

const WIDE_PRESET = 0
const NARROW_PRESET = 2

function toStyle(rect: PercentRect): React.CSSProperties {
  return {
    left: `${rect.left}%`,
    top: `${rect.top}%`,
    width: `${rect.width}%`,
    height: `${rect.height}%`,
  }
}

function getLayoutLogins(layout: ChatSplitLayoutNode) {
  return getSplitGeometry(layout).panes.map((entry) => entry.channel)
}

function SplitPane({
  login,
  active,
  onHeaderPointerDown,
}: {
  login: string
  active: boolean
  onHeaderPointerDown: (
    login: string,
    event: React.PointerEvent<HTMLElement>
  ) => void
}) {
  const channel = CHANNELS_BY_LOGIN[login]!
  const feed = FEEDS[login]!
  const { messages, isNew } = useChatFeed({
    id: `split-${login}`,
    seed: feed.seed,
    pool: feed.pool,
    intervalMs: feed.every,
    active,
  })

  return (
    <>
      <MockPaneHeader
        channel={channel}
        data-pane-header={login}
        className="mock-pane-header cursor-grab select-none active:cursor-grabbing"
        onPointerDown={(event) => onHeaderPointerDown(login, event)}
      />
      <div className="mock-log">
        {messages.map((message) => (
          <MockLine
            key={message.id}
            message={message}
            entering={isNew(message)}
          />
        ))}
      </div>
      <MockComposer channel={channel.displayName} />
    </>
  )
}

type DragState = {
  login: string
  x: number
  y: number
  target: SplitDropTarget | null
}

function dividerKey(divider: SplitDividerGeometry) {
  return `${divider.path.join(".")}:${divider.index}`
}

export function SplitsSection() {
  const { ref: visibleRef, visible } = useIntersectionVisible<HTMLDivElement>()
  const [presetIndex, setPresetIndex] = React.useState<number | null>(() =>
    window.matchMedia("(max-width: 44rem)").matches
      ? NARROW_PRESET
      : WIDE_PRESET
  )
  const [layout, setLayoutState] = React.useState<ChatSplitLayoutNode>(
    () => PRESETS[presetIndex ?? WIDE_PRESET]!.layout
  )
  const layoutRef = React.useRef(layout)
  const [animated, setAnimated] = React.useState(true)
  const [activeDivider, setActiveDivider] = React.useState<string | null>(null)
  const [drag, setDrag] = React.useState<DragState | null>(null)

  const setLayout = (next: ChatSplitLayoutNode | undefined) => {
    if (next) {
      layoutRef.current = next
      setLayoutState(next)
    }
  }

  const applyPreset = (index: number) => {
    setAnimated(true)
    setPresetIndex(index)
    setLayout(PRESETS[index]!.layout)
  }

  const resize = (path: readonly number[], index: number, position: number) => {
    const divider = getSplitGeometry(layoutRef.current).dividers.find(
      (entry) =>
        entry.index === index && entry.path.join(".") === path.join(".")
    )
    if (!divider) {
      return
    }
    setAnimated(false)
    setPresetIndex(null)
    setLayout(
      resizeSplitLayoutChildren({
        layout: layoutRef.current,
        channels: getLayoutLogins(layoutRef.current),
        path: divider.path,
        sizes: clampAdjacentSplitSizes(
          getDividerSizes(divider, position),
          divider.index,
          MIN_PANE_SIZE
        ),
      })
    )
  }

  const move = (source: string, target: string, edge: SplitLayoutEdge) => {
    setAnimated(true)
    setPresetIndex(null)
    setLayout(
      moveSplitLayoutPane({
        layout: layoutRef.current,
        channels: getLayoutLogins(layoutRef.current),
        sourceChannel: source,
        targetChannel: target,
        edge,
      })
    )
  }

  const trackDrag = (login: string, x: number, y: number) => {
    const stage = stageRef.current
    if (!stage) {
      return null
    }
    const target = getSplitDropTarget(
      getSplitGeometry(layoutRef.current).panes,
      login,
      { x: (x / stage.offsetWidth) * 100, y: (y / stage.offsetHeight) * 100 }
    )
    setDrag({ login, x, y, target })
    return target
  }

  const { stageRef, cursorRef, takeOver } = useDemo<HTMLDivElement>(
    async (demo) => {
      const { stage } = demo
      const header = (login: string) =>
        stage.querySelector<HTMLElement>(`[data-pane-header="${login}"]`)
      const at = (x: number, y: number) => ({
        x: (stage.offsetWidth * x) / 100,
        y: (stage.offsetHeight * y) / 100,
      })

      const dragPane = async (login: string, x: number, y: number) => {
        await demo.moveTo(header(login), { anchor: { x: 0.3 } })
        await demo.press()
        let target: SplitDropTarget | null = null
        try {
          await demo.moveTo(at(x, y), {
            duration: 1300,
            onMove: (point) => {
              target = trackDrag(login, point.x, point.y)
            },
          })
          await demo.sleep(350)
        } finally {
          setDrag(null)
        }
        if (target) {
          const { channel, edge } = target as SplitDropTarget
          move(login, channel, edge)
        }
        await demo.sleep(1300)
      }

      const narrow = stage.offsetWidth < 560
      applyPreset(narrow ? NARROW_PRESET : WIDE_PRESET)
      await demo.sleep(1800)

      if (narrow) {
        await dragPane(FIRST, 50, 96)
        demo.hideCursor()
        await demo.sleep(1400)
        applyPreset(3)
        await demo.sleep(2600)
        return
      }

      const divider = getSplitGeometry(layoutRef.current).dividers[0]!
      await demo.moveTo(at(divider.position, 50))
      await demo.press()
      setActiveDivider(dividerKey(divider))
      try {
        await demo.moveTo(at(38, 50), {
          duration: 1100,
          onMove: (point) => resize([], 0, (point.x / stage.offsetWidth) * 100),
        })
      } finally {
        setActiveDivider(null)
      }
      await demo.sleep(500)

      await dragPane(THIRD, 3, 60)
      await dragPane(SECOND, 50, 96)
      demo.hideCursor()
      await demo.sleep(1000)
      applyPreset(3)
      await demo.sleep(3200)
    }
  )

  const startPaneDrag = (
    login: string,
    event: React.PointerEvent<HTMLElement>
  ) => {
    if (event.button !== 0 || event.pointerType === "touch") {
      return
    }
    event.preventDefault()
    takeOver()

    const stage = stageRef.current
    if (!stage) {
      return
    }
    const header = event.currentTarget
    const { pointerId } = event
    let target: SplitDropTarget | null = null

    const handleMove = (moveEvent: PointerEvent) => {
      const rect = stage.getBoundingClientRect()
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
      setDrag(null)
      if (commit && target) {
        move(login, target.channel, target.edge)
      }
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
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) {
      return divider.position
    }
    return divider.direction === "row"
      ? ((event.clientX - rect.left) / rect.width) * 100
      : ((event.clientY - rect.top) / rect.height) * 100
  }

  const geometry = getSplitGeometry(layout)
  const dragChannel = drag ? CHANNELS_BY_LOGIN[drag.login] : undefined

  return (
    <section
      id="splits"
      className="lp-section lp-section--tint pt-[clamp(11.5rem,21vw,17rem)]"
    >
      <div className="mb-[clamp(1.6rem,3vw,2.6rem)] flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
        <h2 className="lp-heading max-w-[9.5em]">
          Arrange it however you like.
        </h2>
        <div
          role="group"
          aria-label="Layouts"
          className="flex shrink-0 gap-2.5"
        >
          {PRESETS.map((preset, index) => (
            <button
              key={preset.name}
              type="button"
              aria-label={preset.name}
              aria-pressed={presetIndex === index}
              title={preset.name}
              onClick={() => {
                takeOver()
                applyPreset(index)
              }}
              className="group relative h-12 w-16 cursor-pointer rounded-md"
            >
              {getSplitGeometry(preset.layout).panes.map((entry) => (
                <span
                  key={entry.channel}
                  className="absolute p-px"
                  style={toStyle(entry.rect)}
                >
                  <span className="block size-full rounded-[5px] border-2 border-(--lp-ink) group-hover:bg-(--lp-ink)/10 group-aria-pressed:bg-(--lp-ink)" />
                </span>
              ))}
            </button>
          ))}
        </div>
      </div>

      <div ref={visibleRef}>
        <div
          ref={stageRef}
          role="group"
          aria-label="Example split with resizable chats"
          className="split-demo mock mock-window--raised h-[34rem] text-[clamp(12.5px,1.1vw,16px)] md:h-[clamp(28rem,46vw,44rem)]"
          data-animated={animated ? "" : undefined}
        >
          {CHANNEL_LOGINS.map((login) => {
            const entry = geometry.panes.find((item) => item.channel === login)
            return entry ? (
              <section
                key={login}
                className="mock-pane"
                style={toStyle(entry.rect)}
              >
                <SplitPane
                  login={login}
                  active={visible}
                  onHeaderPointerDown={startPaneDrag}
                />
              </section>
            ) : null
          })}

          {geometry.dividers.map((divider) => {
            const row = divider.direction === "row"
            const key = dividerKey(divider)
            return (
              <div
                key={key}
                role="separator"
                tabIndex={0}
                aria-orientation={row ? "vertical" : "horizontal"}
                aria-label={
                  row ? "Resize left and right" : "Resize top and bottom"
                }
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
                onPointerDown={(event) => {
                  if (event.button !== 0) {
                    return
                  }
                  takeOver()
                  event.currentTarget.setPointerCapture(event.pointerId)
                  setActiveDivider(key)
                }}
                onPointerMove={(event) => {
                  if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                    resize(
                      divider.path,
                      divider.index,
                      getPointerPosition(divider, event)
                    )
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
                  takeOver()
                  resize(
                    divider.path,
                    divider.index,
                    divider.position +
                      (direction === 0 ? -KEYBOARD_STEP : KEYBOARD_STEP)
                  )
                }}
              />
            )
          })}

          {drag?.target ? (
            <div
              className="split-drop-zone"
              style={toStyle(drag.target.zone)}
            />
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
          <MockCursor ref={cursorRef} />
        </div>
      </div>
    </section>
  )
}
