import * as React from "react"

import {
  MockComposer,
  MockLine,
  MockPaneHeader,
} from "@/components/landing/mock-chat"
import {
  SplitBoard,
  SplitLayoutPreview,
  type SplitPaneDragHandler,
} from "@/components/landing/split-board"
import { useChatFeed } from "@/hooks/landing/use-chat-feed"
import { useDemo } from "@/hooks/landing/use-demo"
import { useSplitBoard } from "@/hooks/landing/use-split-board"
import { useIntersectionVisible } from "@/hooks/use-intersection-visible"
import {
  moveSplitLayoutPane,
  resizeSplitLayoutChildren,
  type ChatSplitLayoutNode,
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
import { getSplitGeometry } from "@/lib/landing/split-geometry"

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
const ROTATE_INTERVAL_MS = 3500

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
  onHeaderPointerDown: SplitPaneDragHandler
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

export function SplitsSection() {
  const { ref: visibleRef, visible } = useIntersectionVisible<HTMLDivElement>()
  const [layout, setLayoutState] = React.useState<ChatSplitLayoutNode>(
    () =>
      PRESETS[
        window.matchMedia("(max-width: 44rem)").matches
          ? NARROW_PRESET
          : WIDE_PRESET
      ]!.layout
  )
  const layoutRef = React.useRef(layout)

  const setLayout = (next: ChatSplitLayoutNode | undefined) => {
    if (next) {
      layoutRef.current = next
      setLayoutState(next)
    }
  }

  const board = useSplitBoard({
    layoutRef,
    onMove: (sourceChannel, targetChannel, edge) =>
      setLayout(
        moveSplitLayoutPane({
          layout: layoutRef.current,
          channels: getLayoutLogins(layoutRef.current),
          sourceChannel,
          targetChannel,
          edge,
        })
      ),
    onResize: (path, sizes) =>
      setLayout(
        resizeSplitLayoutChildren({
          layout: layoutRef.current,
          channels: getLayoutLogins(layoutRef.current),
          path,
          sizes,
        })
      ),
  })

  const applyPreset = (preset: LayoutPreset) => {
    board.setAnimated(true)
    setLayout(preset.layout)
  }

  const { stageRef, takeOver } = useDemo<HTMLDivElement>(async (demo) => {
    await demo.sleep(ROTATE_INTERVAL_MS)
    const current = PRESETS.findIndex(
      (preset) => preset.layout === layoutRef.current
    )
    applyPreset(PRESETS[(current + 1) % PRESETS.length]!)
  })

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
          {PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              aria-label={preset.name}
              aria-pressed={layout === preset.layout}
              title={preset.name}
              onClick={() => {
                takeOver()
                applyPreset(preset)
              }}
              className="group relative h-12 w-16 cursor-pointer rounded-md"
            >
              <SplitLayoutPreview
                layout={preset.layout}
                className="rounded-[5px] border-2 border-(--lp-ink) group-hover:bg-(--lp-ink)/10 group-aria-pressed:bg-(--lp-ink)"
              />
            </button>
          ))}
        </div>
      </div>

      <div ref={visibleRef}>
        <div ref={stageRef}>
          <SplitBoard
            layout={layout}
            controls={board}
            channels={CHANNELS_BY_LOGIN}
            label="Example split with resizable chats"
            className="mock mock-window--raised h-[34rem] rounded-[0.9rem] text-[clamp(12.5px,1.1vw,16px)] md:h-[clamp(28rem,46vw,44rem)]"
            onInteract={takeOver}
            renderPane={(login, onDragStart) => (
              <SplitPane
                login={login}
                active={visible}
                onHeaderPointerDown={onDragStart}
              />
            )}
          />
        </div>
      </div>
    </section>
  )
}
