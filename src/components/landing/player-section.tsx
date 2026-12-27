import * as React from "react"
import { XIcon } from "lucide-react"

import { MockAvatar } from "@/components/landing/mock-chat"
import { MockCursor } from "@/components/landing/mock-cursor"
import { MockAppBar, MockWindow } from "@/components/landing/mock-window"
import { PlayerChat } from "@/components/landing/player-chat"
import { PlayerPopouts } from "@/components/landing/player-popouts"
import { PlayerSidebar } from "@/components/landing/player-sidebar"
import { PlayerViewers } from "@/components/landing/player-viewers"
import {
  SplitBoard,
  type SplitPaneDragHandler,
} from "@/components/landing/split-board"
import { StreamScene } from "@/components/landing/stream-scene"
import { useDemo } from "@/hooks/landing/use-demo"
import { getDividerKey, useSplitBoard } from "@/hooks/landing/use-split-board"
import { useIntersectionVisible } from "@/hooks/use-intersection-visible"
import {
  getStagePoint,
  type DemoPoint,
  type DemoRun,
} from "@/lib/landing/demo-player"
import {
  toChannelPerson,
  type LandingChannel,
} from "@/lib/landing/landing-channels"
import {
  FINISHED_POPOUTS,
  FINISHED_WATCH_STATES,
  FIRST_STREAM,
  LANDING_STREAMS,
  openStream,
  SECOND_STREAM,
  SINGLE_STREAM_STATE,
  STREAM_LOGINS,
  THIRD_STREAM,
  type LandingPlayerMode,
} from "@/lib/landing/landing-streams"
import {
  movePopout,
  openPopout,
  raisePopout,
  type PopoutWindow,
} from "@/lib/landing/popout-windows"
import {
  getSplitGeometry,
  type SplitDropTarget,
} from "@/lib/landing/split-geometry"
import {
  watchReducer,
  type WatchAction,
  type WatchState,
} from "@/lib/player/watch-state"

const CHANNELS: Record<string, LandingChannel> = Object.fromEntries(
  STREAM_LOGINS.map((login) => [login, LANDING_STREAMS[login]!.channel])
)

const PLAYER_MODES: readonly {
  mode: LandingPlayerMode
  name: string
  description: string
}[] = [
  {
    mode: "popout",
    name: "Popout",
    description: "Each stream gets its own window.",
  },
  {
    mode: "multi",
    name: "Multi-stream",
    description: "All of your streams, side by side.",
  },
  {
    mode: "sidebar",
    name: "Sidebar",
    description: "One stream at a time. Switch between them in the sidebar.",
  },
  {
    mode: "classic",
    name: "Classic",
    description: "Only one channel. Opening another closes the old one.",
  },
]

const SIDEBAR_GAP = 2

const DEMO_ORDER: readonly LandingPlayerMode[] = [
  "multi",
  "sidebar",
  "classic",
  "popout",
]

function StreamPane({
  login,
  headerVisible,
  playing,
  onDragStart,
  onClose,
}: {
  login: string
  headerVisible: boolean
  playing: boolean
  onDragStart: SplitPaneDragHandler
  onClose: () => void
}) {
  const stream = LANDING_STREAMS[login]!
  const { channel, viewerCount } = stream

  return (
    <>
      <header
        className="mock-pane-header player-pane-header cursor-grab select-none active:cursor-grabbing"
        data-stream-header={login}
        inert={!headerVisible}
        onPointerDown={(event) => onDragStart(login, event)}
      >
        <MockAvatar person={toChannelPerson(channel)} />
        <b className="mr-auto">{channel.displayName}</b>
        <PlayerViewers count={viewerCount} />
        <button
          type="button"
          className="player-button"
          aria-label={`Close ${channel.displayName}'s stream`}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={onClose}
        >
          <XIcon aria-hidden />
        </button>
      </header>
      <StreamScene stream={stream} playing={playing} />
    </>
  )
}

function getFinishedPopouts(stage: HTMLElement): PopoutWindow[] {
  const sidebar = stage.querySelector<HTMLElement>(".player-sidebar")
  const start = sidebar
    ? (sidebar.offsetWidth / stage.offsetWidth) * 100 + SIDEBAR_GAP
    : 0
  return FINISHED_POPOUTS.map((entry) => ({
    ...entry,
    x: Math.max(entry.x, start),
  }))
}

export function PlayerSection() {
  const { ref: visibleRef, visible } = useIntersectionVisible<HTMLDivElement>()
  const [mode, setModeState] = React.useState<LandingPlayerMode>("multi")
  const modeRef = React.useRef(mode)
  const [watch, setWatch] = React.useState(FINISHED_WATCH_STATES.multi)
  const watchRef = React.useRef(watch)
  const layoutRef = React.useRef(watch.layout!)
  const [popouts, setPopoutsState] = React.useState<readonly PopoutWindow[]>([])
  const popoutsRef = React.useRef(popouts)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [menuHighlight, setMenuHighlight] = React.useState<string | null>(null)
  const [highlightedChannel, setHighlightedChannel] = React.useState<
    string | null
  >(null)
  const demoIndexRef = React.useRef(0)

  const update = (next: WatchState) => {
    if (!next.layout) {
      return
    }
    watchRef.current = next
    layoutRef.current = next.layout
    setWatch(next)
  }
  const dispatch = (action: WatchAction) =>
    update(watchReducer(watchRef.current, action))

  const setPopouts = (next: readonly PopoutWindow[]) => {
    popoutsRef.current = next
    setPopoutsState(next)
  }

  const board = useSplitBoard({
    layoutRef,
    onMove: (sourceLogin, targetLogin, edge) =>
      dispatch({ type: "move", sourceLogin, targetLogin, edge }),
    onResize: (path, sizes) => dispatch({ type: "resize", path, sizes }),
  })

  const startMode = (
    next: LandingPlayerMode,
    state: WatchState,
    windows: readonly PopoutWindow[]
  ) => {
    modeRef.current = next
    setModeState(next)
    board.setAnimated(true)
    setMenuOpen(false)
    update(state)
    setPopouts(windows)
  }

  const openChannel = (login: string) => {
    const current = modeRef.current
    if (current === "popout") {
      setPopouts(openPopout(popoutsRef.current, login))
      update(watchReducer(SINGLE_STREAM_STATE, openStream(login, "classic")))
      return
    }
    board.setAnimated(true)
    dispatch(openStream(login, current))
  }

  const placePopout = (
    element: HTMLElement,
    login: string,
    x: number,
    y: number
  ) => {
    const stage = element.offsetParent
    if (!(stage instanceof HTMLElement)) {
      return
    }
    const toPercent = (point: DemoPoint) => ({
      x: (point.x / stage.offsetWidth) * 100,
      y: (point.y / stage.offsetHeight) * 100,
    })
    setPopouts(
      movePopout(
        popoutsRef.current,
        login,
        toPercent({ x, y }),
        toPercent({
          x: stage.offsetWidth - element.offsetWidth,
          y: stage.offsetHeight - element.offsetHeight,
        })
      )
    )
  }

  const runMode = async (demo: DemoRun, next: LandingPlayerMode) => {
    if (demo.instant) {
      startMode(
        next,
        FINISHED_WATCH_STATES[next],
        next === "popout" ? getFinishedPopouts(demo.stage) : []
      )
      return
    }

    const query = (selector: string) =>
      demo.stage.querySelector<HTMLElement>(selector)

    const addChannel = async (login: string) => {
      await demo.moveTo(query(`[data-channel="${login}"]`), { duration: 900 })
      setHighlightedChannel(login)
      try {
        await demo.sleep(250)
        await demo.press()
        openChannel(login)
        await demo.sleep(350)
      } finally {
        setHighlightedChannel(null)
      }
    }

    const dragPopout = async (login: string, x: number, y: number) => {
      const element = query(`[data-popout="${login}"]`)
      if (!element) {
        return
      }
      await demo.moveTo(query(`[data-popout="${login}"] .mock-bar`), {
        anchor: { x: 0.35 },
      })
      await demo.press()
      const start = { x: element.offsetLeft, y: element.offsetTop }
      const target = {
        x: Math.min(
          (demo.stage.offsetWidth * x) / 100,
          demo.stage.offsetWidth - element.offsetWidth
        ),
        y: (demo.stage.offsetHeight * y) / 100,
      }
      const grip = getStagePoint(
        demo.stage,
        element.querySelector<HTMLElement>(".mock-bar")!,
        { x: 0.35 }
      )
      await demo.moveTo(
        { x: grip.x + target.x - start.x, y: grip.y + target.y - start.y },
        {
          duration: 900,
          onMove: (_, progress) =>
            placePopout(
              element,
              login,
              start.x + (target.x - start.x) * progress,
              start.y + (target.y - start.y) * progress
            ),
        }
      )
      await demo.sleep(400)
    }

    const runMulti = async () => {
      await addChannel(SECOND_STREAM)
      await demo.sleep(500)

      const boardElement = board.boardRef.current
      if (!boardElement) {
        return
      }
      const toStage = (x: number, y: number): DemoPoint => {
        const origin = getStagePoint(demo.stage, boardElement, { x: 0, y: 0 })
        return {
          x: origin.x + (boardElement.offsetWidth * x) / 100,
          y: origin.y + (boardElement.offsetHeight * y) / 100,
        }
      }
      const toBoard = (point: DemoPoint): DemoPoint => {
        const origin = toStage(0, 0)
        return { x: point.x - origin.x, y: point.y - origin.y }
      }

      const divider = getSplitGeometry(layoutRef.current).dividers[0]!
      const dividerKey = getDividerKey(divider)
      await demo.moveTo(toStage(divider.position, 50))
      await demo.press()
      board.setActiveDivider(dividerKey)
      try {
        await demo.moveTo(toStage(62, 50), {
          duration: 1000,
          onMove: (point) =>
            board.resize(
              dividerKey,
              (toBoard(point).x / boardElement.offsetWidth) * 100
            ),
        })
      } finally {
        board.setActiveDivider(null)
      }
      await demo.sleep(400)

      await addChannel(THIRD_STREAM)
      await demo.sleep(300)
      await demo.moveTo(query(`[data-stream-header="${THIRD_STREAM}"]`), {
        anchor: { x: 0.35 },
      })
      await demo.press()
      let target: SplitDropTarget | null = null
      let dropped = false
      try {
        await demo.moveTo(toStage(81, 86), {
          duration: 1300,
          onMove: (point) => {
            const { x, y } = toBoard(point)
            target = board.trackDrag(THIRD_STREAM, x, y)
          },
        })
        await demo.sleep(350)
        dropped = true
      } finally {
        board.finishDrag(THIRD_STREAM, dropped ? target : null)
      }
      await demo.sleep(1000)

      await demo.moveTo(query("[data-chat-switcher]"))
      await demo.press()
      setMenuOpen(true)
      try {
        await demo.sleep(300)
        await demo.moveTo(query(`[data-chat-option="${SECOND_STREAM}"]`), {
          duration: 600,
        })
        setMenuHighlight(SECOND_STREAM)
        await demo.press()
        dispatch({ type: "setChat", login: SECOND_STREAM })
      } finally {
        setMenuHighlight(null)
        setMenuOpen(false)
      }
    }

    const runSidebar = async () => {
      await addChannel(SECOND_STREAM)
      await demo.sleep(1000)
      await addChannel(THIRD_STREAM)
      await demo.sleep(1000)
      await demo.moveTo(query(`[data-player-tile="${FIRST_STREAM}"]`))
      await demo.press()
      dispatch({ type: "show", login: FIRST_STREAM })
      await demo.sleep(700)
    }

    const runClassic = async () => {
      await addChannel(SECOND_STREAM)
      await demo.sleep(1500)
      await addChannel(THIRD_STREAM)
      await demo.sleep(700)
    }

    const runPopout = async () => {
      const [first, second] = getFinishedPopouts(demo.stage)
      await addChannel(FIRST_STREAM)
      await demo.sleep(300)
      await dragPopout(FIRST_STREAM, first!.x, first!.y)
      await addChannel(SECOND_STREAM)
      await demo.sleep(300)
      await dragPopout(SECOND_STREAM, second!.x, second!.y)
    }

    startMode(next, SINGLE_STREAM_STATE, [])
    await demo.sleep(1200)
    await {
      multi: runMulti,
      sidebar: runSidebar,
      classic: runClassic,
      popout: runPopout,
    }[next]()
    await demo.sleep(500)
    demo.hideCursor()
  }

  const { stageRef, cursorRef, stop, play } = useDemo<HTMLDivElement>(
    async (demo) => {
      await runMode(demo, DEMO_ORDER[demoIndexRef.current % DEMO_ORDER.length]!)
      await demo.sleep(3500)
      demoIndexRef.current += 1
    }
  )

  const keepPopoutsInside = React.useEffectEvent((stage: HTMLElement) => {
    for (const { login } of popoutsRef.current) {
      const element = stage.querySelector<HTMLElement>(
        `[data-popout="${login}"]`
      )
      if (
        element &&
        element.offsetTop + element.offsetHeight > stage.offsetHeight
      ) {
        placePopout(element, login, element.offsetLeft, element.offsetTop)
      }
    }
  })

  React.useEffect(() => {
    const stage = stageRef.current
    if (!stage) {
      return
    }
    const observer = new ResizeObserver(() => keepPopoutsInside(stage))
    observer.observe(stage)
    return () => observer.disconnect()
  }, [stageRef])

  const multi = mode === "multi"
  const openLogins =
    mode === "popout"
      ? popouts.map((entry) => entry.login)
      : watch.instances.map((instance) => instance.login)
  const focusedLogin = watch.focusedLogin ?? FIRST_STREAM
  const chatLogin = multi ? (watch.chatLogin ?? focusedLogin) : focusedLogin

  const selectChannel = (login: string) => {
    stop()
    if (multi && openLogins.includes(login)) {
      dispatch({ type: "setChat", login })
    } else {
      openChannel(login)
    }
  }

  const closeChannel = (login: string) => {
    stop()
    board.setAnimated(true)
    dispatch({ type: "close", login })
  }

  return (
    <section id="player" className="lp-section lp-section--green">
      <div className="mb-[clamp(2rem,4vw,3.5rem)] grid items-end gap-x-[clamp(2.5rem,6vw,6.5rem)] gap-y-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <h2 className="lp-heading">Watch streams side by side.</h2>
        <p className="lp-copy">
          Peepochat has its own player built in. Put a few streams next to each
          other and resize them until it looks right, or pick one of the other
          ways to watch.
        </p>
      </div>

      <div ref={visibleRef}>
        <div ref={stageRef} className="relative">
          <MockWindow className="player-frame text-[clamp(12.5px,1.05vw,15.5px)]">
            <div aria-hidden>
              <MockAppBar />
            </div>
            <div className="mock-body">
              <PlayerSidebar
                mode={mode}
                logins={openLogins}
                focusedLogin={focusedLogin}
                highlighted={highlightedChannel}
                onSelect={selectChannel}
              />
              <div className="player-main">
                {mode === "popout" ? null : (
                  <SplitBoard
                    layout={
                      multi
                        ? watch.layout!
                        : { type: "pane", channel: focusedLogin }
                    }
                    controls={board}
                    channels={CHANNELS}
                    label="Example player"
                    className="player-board"
                    onInteract={stop}
                    renderPane={(login, onDragStart) => (
                      <StreamPane
                        login={login}
                        headerVisible={multi && openLogins.length > 1}
                        playing={visible}
                        onDragStart={onDragStart}
                        onClose={() => closeChannel(login)}
                      />
                    )}
                  />
                )}
                <PlayerChat
                  login={chatLogin}
                  logins={multi ? openLogins : [chatLogin]}
                  active={visible}
                  menuOpen={menuOpen}
                  menuHighlight={menuHighlight}
                  onMenuOpenChange={(open) => {
                    stop()
                    setMenuOpen(open)
                  }}
                  onMenuDismiss={() => setMenuOpen(false)}
                  onSelect={(login) => {
                    stop()
                    dispatch({ type: "setChat", login })
                    setMenuOpen(false)
                  }}
                  onClose={
                    mode === "sidebar" && openLogins.length > 1
                      ? () => closeChannel(focusedLogin)
                      : undefined
                  }
                />
              </div>
            </div>
          </MockWindow>
          <PlayerPopouts
            windows={popouts}
            playing={visible}
            onRaise={(login) => {
              stop()
              setPopouts(raisePopout(popoutsRef.current, login))
            }}
            onMove={placePopout}
            onClose={(login) => {
              stop()
              setPopouts(
                popoutsRef.current.filter((entry) => entry.login !== login)
              )
            }}
          />
          <MockCursor ref={cursorRef} />
        </div>
      </div>

      <div
        role="group"
        aria-label="Player modes"
        className="mt-[clamp(2.2rem,3.6vw,3.4rem)] grid grid-cols-2 gap-x-[clamp(1.2rem,2vw,2rem)] gap-y-6 lg:grid-cols-4"
      >
        {PLAYER_MODES.map((entry) => (
          <button
            key={entry.mode}
            type="button"
            aria-pressed={mode === entry.mode}
            onClick={() => void play((demo) => runMode(demo, entry.mode))}
            className="player-mode"
          >
            <span className="block text-[clamp(1.6rem,2.3vw,2.2rem)] leading-tight font-bold tracking-[-0.035em]">
              {entry.name}
            </span>
            <span className="mt-1.5 block max-w-xs text-pretty">
              {entry.description}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
