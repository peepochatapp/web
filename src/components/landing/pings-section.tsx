import * as React from "react"
import {
  BellIcon,
  BellOffIcon,
  FolderIcon,
  LayoutGridIcon,
  Volume2Icon,
  WifiIcon,
} from "lucide-react"

import {
  MockAvatar,
  MockComposer,
  MockLine,
  MockPaneHeader,
} from "@/components/landing/mock-chat"
import { MockCursor } from "@/components/landing/mock-cursor"
import { MockAppBar, MockWindow } from "@/components/landing/mock-window"
import { TiltStage } from "@/components/landing/tilt-stage"
import { useChatFeed } from "@/hooks/landing/use-chat-feed"
import { useDemo } from "@/hooks/landing/use-demo"
import { useIntersectionVisible } from "@/hooks/use-intersection-visible"
import {
  compilePingRules,
  findPingMatchRange,
  getPingMatchPattern,
  resolveMessagePingMatch,
} from "@/lib/highlights/highlight-rules"
import { LANDING_CHANNELS } from "@/lib/landing/landing-channels"
import {
  LANDING_CHATTERS,
  type LandingChatMessage,
  type LandingChatTemplate,
  type LandingChatter,
} from "@/lib/landing/landing-chat"
import { toTwitchMessage } from "@/lib/landing/landing-messages"

const C = LANDING_CHATTERS
const ACCOUNT_LOGIN = "janedoe21"
const SHOWN_TOASTS = 3

const PING_RULES = compilePingRules([
  { id: "boss", pattern: "boss", enabled: true, notify: true },
])

const LIVE_CUE = "wait toastercat_ just went live too"

const SEED: readonly LandingChatTemplate[] = [
  { chatter: C.realviewer, text: "is this the last dungeon?" },
  { chatter: C.rules, text: "KEKW KEKW KEKW" },
  {
    chatter: C.dhinkha,
    text: "Hey @JaneDoe21, the boss fight is starting!",
  },
  { chatter: C.xrayc4, text: "somebody clip that please" },
  { chatter: C.lurker, text: LIVE_CUE },
  { chatter: C.catgoes, text: "om bro genuinely who asked" },
  { chatter: C.happyTacos, text: "this run is going so well" },
  { chatter: C.sadTacos, text: "no way that boss has three phases Sadge" },
  { chatter: C.mikuDayo, text: "clip it clip it MikuStare" },
]

const POOL: readonly LandingChatTemplate[] = [
  { chatter: C.chillGuy, text: "catJAM this music though" },
  { chatter: C.tuxedo, text: "tacos after the boss fight, anyone?" },
  { chatter: C.clipd, text: "clipped and shipped KEKW" },
  { chatter: C.toastercat, text: "@JaneDoe21 are you watching this??" },
  { chatter: C.uwu, text: "he's so close MikuStare" },
  { chatter: C.realviewer, text: "THE BOSS IS ONE HIT" },
  { chatter: C.holesome, text: "good luck everyone widepeepoHappy" },
  { chatter: C.lurker, text: LIVE_CUE },
  { chatter: C.giftMe, text: "can i get a gifted sub pls? ewphop" },
  { chatter: C.dhinkha, text: "@JaneDoe21 get back in here" },
]

type Toast = {
  id: string
  person: Pick<LandingChatter, "name" | "avatarUrl">
  title: string
  body: string
}

function findPing(id: string, template: LandingChatTemplate) {
  const message = toTwitchMessage(id, { ...template, time: "21:00" })
  const match = resolveMessagePingMatch(PING_RULES, message, {
    pingOnUsernameMention: true,
    accountLogin: ACCOUNT_LOGIN,
  })
  if (!match) {
    return null
  }
  const range = findPingMatchRange(
    message.text,
    match.ruleId,
    getPingMatchPattern(match.ruleId, match.pattern, ACCOUNT_LOGIN)
  )
  return { ranges: range ? [range] : [] }
}

function countAlerts(templates: readonly LandingChatTemplate[]) {
  return templates.filter(
    (template) => template.text === LIVE_CUE || findPing("count", template)
  ).length
}

const SEED_ALERTS = countAlerts(SEED)
const POOL_ALERTS = countAlerts(POOL)

function countUnread(messages: readonly LandingChatMessage[]) {
  const posted = (messages.at(-1)?.sequence ?? 0) + 1 - SEED.length
  return (
    SEED_ALERTS +
    Math.floor(posted / POOL.length) * POOL_ALERTS +
    countAlerts(POOL.slice(0, posted % POOL.length))
  )
}

function toToast(message: LandingChatMessage): Toast {
  if (message.text === LIVE_CUE) {
    const { displayName, profileImageUrl } = LANDING_CHANNELS.toastercat
    return {
      id: message.id,
      person: { name: displayName, avatarUrl: profileImageUrl },
      title: `${displayName} just went live!`,
      body: "Playing Hollow Knight: Silksong",
    }
  }
  return {
    id: message.id,
    person: message.chatter,
    title: `${message.chatter.name} pinged you in #rcwOwO`,
    body: message.text,
  }
}

export function PingsSection() {
  const labelId = React.useId()
  const [doNotDisturb, setDoNotDisturb] = React.useState(false)
  const [windowOpen, setWindowOpen] = React.useState(true)
  const trayRef = React.useRef<HTMLButtonElement>(null)
  const { ref: visibleRef, visible } = useIntersectionVisible<HTMLDivElement>()
  const feed = useChatFeed({
    id: "pings",
    seed: SEED,
    pool: POOL,
    intervalMs: windowOpen ? 1900 : 1300,
    active: visible,
  })

  const { stageRef, cursorRef, takeOver } = useDemo<HTMLDivElement>(
    async (demo) => {
      const query = (selector: string) =>
        demo.stage.querySelector<HTMLElement>(selector)

      await demo.sleep(2600)
      await demo.moveTo(query("[data-window-close]"), { duration: 900 })
      await demo.press()
      setWindowOpen(false)
      await demo.sleep(900)
      demo.hideCursor()
      await demo.sleep(6200)
      setDoNotDisturb(true)
      await demo.sleep(4600)
      setDoNotDisturb(false)
      await demo.sleep(3600)
      await demo.moveTo(query("[data-tray]"), { duration: 900 })
      await demo.press()
      setWindowOpen(true)
      await demo.sleep(700)
      demo.hideCursor()
      await demo.sleep(1800)
    }
  )

  const rows = feed.messages.map((message) => ({
    message,
    ping: findPing(message.id, message),
  }))
  const toasts = rows
    .filter(({ message, ping }) => ping || message.text === LIVE_CUE)
    .slice(-SHOWN_TOASTS - 1)
    .map(({ message }) => toToast(message))
  const unread = countUnread(feed.messages)

  const closeWindow = () => {
    takeOver()
    setWindowOpen(false)
    trayRef.current?.focus({ preventScroll: true })
  }

  const openWindow = () => {
    takeOver()
    setWindowOpen(true)
  }

  return (
    <section
      id="pings"
      className="lp-section lp-section--green grid items-center gap-x-[clamp(2.5rem,6vw,6.5rem)] gap-y-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]"
    >
      <div>
        <h2 className="lp-heading lp-heading--medium">
          Never miss a message or stream.
        </h2>
        <p className="lp-copy mt-6">
          Peepochat can send you notifications for when someone triggers your
          pings, or when one of your added channels goes live. You can even keep
          it going in the background so only the important things come through.
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={doNotDisturb}
          aria-labelledby={labelId}
          onClick={() => {
            takeOver()
            setDoNotDisturb(!doNotDisturb)
          }}
          className="group mt-10 flex cursor-pointer items-center gap-5 text-left"
        >
          <span className="lp-switch">
            <span>
              {doNotDisturb ? (
                <BellOffIcon aria-hidden />
              ) : (
                <BellIcon aria-hidden />
              )}
            </span>
          </span>
          <span
            id={labelId}
            className="text-[clamp(1.7rem,2.6vw,2.5rem)] leading-none font-semibold tracking-[-0.03em]"
          >
            Do not disturb
          </span>
        </button>
        <p className="mt-4 min-h-[2.9em] max-w-md text-lg text-pretty">
          {doNotDisturb
            ? "On. No distractions, and you can always catch up later."
            : "Off. Pings and live alerts pop up on your desktop."}
        </p>
      </div>

      <div ref={visibleRef}>
        <TiltStage planeRef={stageRef} restX={4} restY={6}>
          <div className="desk mock">
            <span className="desk-mark" aria-hidden />
            <MockWindow
              className="desk-window"
              data-closed={windowOpen ? undefined : ""}
            >
              <MockAppBar
                unread={unread}
                doNotDisturb={doNotDisturb}
                onClose={closeWindow}
              />
              <div className="mock-body" aria-hidden>
                <section className="mock-pane">
                  <MockPaneHeader
                    channel={{ ...LANDING_CHANNELS.rcwOwO, live: true }}
                  />
                  <div className="mock-log">
                    {rows.map(({ message, ping }) => (
                      <MockLine
                        key={message.id}
                        message={message}
                        ranges={ping?.ranges}
                        pinged={ping !== null}
                        entering={feed.isNew(message)}
                      />
                    ))}
                  </div>
                  <MockComposer channel="rcwOwO" />
                </section>
              </div>
            </MockWindow>
            <div className="desk-bar">
              <span className="desk-app" aria-hidden>
                <LayoutGridIcon />
              </span>
              <span className="desk-app" aria-hidden>
                <FolderIcon />
              </span>
              <span
                className="desk-app"
                data-open={windowOpen ? "" : undefined}
                aria-hidden
              >
                <span className="mock-mark" />
              </span>
              <button
                ref={trayRef}
                type="button"
                data-tray
                data-active={windowOpen ? undefined : ""}
                aria-label="Open the example window from the tray"
                onClick={openWindow}
                className="desk-tray ml-auto"
              >
                <img
                  src="/branding/icon-ping.svg"
                  alt=""
                  className="size-[1.6em]"
                  draggable={false}
                />
              </button>
              <WifiIcon aria-hidden />
              <Volume2Icon aria-hidden />
              <span className="tabular-nums" aria-hidden>
                {feed.messages.at(-1)?.time}
              </span>
            </div>
          </div>
          <div
            className="pings-toasts mock"
            aria-hidden
            data-silenced={doNotDisturb ? "" : undefined}
          >
            {toasts.map((toast, index) => {
              const slot = index - (toasts.length - SHOWN_TOASTS)
              return (
                <div
                  key={toast.id}
                  className="mock-toast"
                  data-slot={slot}
                  style={{ "--slot": slot } as React.CSSProperties}
                >
                  <MockAvatar person={toast.person} />
                  <b className="truncate font-semibold">{toast.title}</b>
                  <span className="truncate">{toast.body}</span>
                </div>
              )
            })}
          </div>
          <MockCursor ref={cursorRef} />
        </TiltStage>
      </div>
    </section>
  )
}
