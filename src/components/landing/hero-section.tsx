import * as React from "react"

import { DownloadButton } from "@/components/landing/download-button"
import { EmoteCardWindow } from "@/components/landing/emote-card-window"
import {
  MockComposer,
  MockLine,
  MockPaneHeader,
} from "@/components/landing/mock-chat"
import {
  MockAppBar,
  MockSidebar,
  MockWindow,
} from "@/components/landing/mock-window"
import { TiltStage } from "@/components/landing/tilt-stage"
import { UserCardWindow } from "@/components/landing/user-card-window"
import { useChatFeed } from "@/hooks/landing/use-chat-feed"
import type { DesktopDownloadState } from "@/hooks/landing/use-desktop-downloads"
import { useIntersectionVisible } from "@/hooks/use-intersection-visible"
import {
  INITIAL_HERO_STACK,
  raiseHeroWindow,
  type HeroWindowId,
} from "@/lib/landing/hero-window-stack"
import { LANDING_CHANNELS } from "@/lib/landing/landing-channels"
import {
  LEFT_CHAT_POOL,
  RIGHT_CHAT_POOL,
  rotatePool,
} from "@/lib/landing/landing-chat"
import { LANDING_EMOTES } from "@/lib/landing/landing-emotes"
import { SAD_TACOS_PROFILE } from "@/lib/landing/landing-profiles"

const LEFT_SEED = [
  ...LEFT_CHAT_POOL.slice(4),
  ...RIGHT_CHAT_POOL.slice(3),
  ...LEFT_CHAT_POOL,
]
const RIGHT_SEED = [
  ...RIGHT_CHAT_POOL.slice(5),
  ...LEFT_CHAT_POOL.slice(6),
  ...RIGHT_CHAT_POOL,
  ...LEFT_CHAT_POOL.slice(2, 6),
]
const LEFT_POOL = rotatePool(LEFT_CHAT_POOL, 2)
const RIGHT_POOL = rotatePool(RIGHT_CHAT_POOL, 4)

function HeroWindows() {
  const planeRef = React.useRef<HTMLDivElement>(null)
  const [stack, setStack] = React.useState(INITIAL_HERO_STACK)
  const { ref: visibleRef, visible } = useIntersectionVisible<HTMLDivElement>()
  const left = useChatFeed({
    id: "hero-left",
    seed: LEFT_SEED,
    pool: LEFT_POOL,
    intervalMs: 2500,
    active: visible,
  })
  const right = useChatFeed({
    id: "hero-right",
    seed: RIGHT_SEED,
    pool: RIGHT_POOL,
    intervalMs: 3300,
    active: visible,
  })

  const stackProps = (id: HeroWindowId) => ({
    "data-front": stack.at(-1) === id || undefined,
    style: { "--stack-level": stack.indexOf(id) - 1 } as React.CSSProperties,
    onClick: () => setStack((current) => raiseHeroWindow(current, id)),
  })

  return (
    <div ref={visibleRef} aria-hidden>
      <TiltStage planeRef={planeRef} restX={3} restY={-4}>
        <MockWindow
          {...stackProps("main")}
          className="hero-window hero-enter hero-enter--window mx-auto h-[36em] w-[94%] text-[12.5px] [--enter-delay:240ms] md:-ml-[1%] md:aspect-[1.95] md:h-auto md:w-[80%] lg:text-[clamp(12.5px,1vw,15px)]"
        >
          <MockAppBar unread={2} />
          <div className="mock-body">
            <MockSidebar />
            <div className="mock-panes">
              <section className="mock-pane">
                <MockPaneHeader
                  channel={{ ...LANDING_CHANNELS.rcwlol, live: true }}
                />
                <div className="mock-log">
                  {left.messages.map((message) => (
                    <MockLine
                      key={message.id}
                      message={message}
                      entering={left.isNew(message)}
                    />
                  ))}
                </div>
                <MockComposer channel="rcwlol" />
              </section>
              <section className="mock-pane max-sm:hidden">
                <MockPaneHeader channel={LANDING_CHANNELS.dhinkha} />
                <div className="mock-log">
                  {right.messages.map((message) => (
                    <MockLine
                      key={message.id}
                      message={message}
                      entering={right.isNew(message)}
                    />
                  ))}
                </div>
                <MockComposer channel="Dhinkha" />
              </section>
            </div>
          </div>
        </MockWindow>
        <EmoteCardWindow
          {...stackProps("emote")}
          emote={LANDING_EMOTES.catJAM}
          className="hero-window hero-card hero-card--emote hero-enter hero-enter--card [--enter-delay:520ms]"
        />
        <UserCardWindow
          {...stackProps("user")}
          profile={SAD_TACOS_PROFILE}
          className="hero-window hero-card hero-card--user hero-enter hero-enter--card [--enter-delay:640ms]"
        />
      </TiltStage>
    </div>
  )
}

export function HeroSection({
  downloads,
}: {
  downloads: DesktopDownloadState
}) {
  return (
    <section className="lp-section lp-section--green z-1 pt-[clamp(1.2rem,2.2vw,2.2rem)] pb-0">
      <h1 className="hero-enter lp-heading text-[clamp(3.1rem,8.4vw,8.4rem)] leading-[0.86]">
        The fast and attractive Twitch chat client.
      </h1>
      <div className="mt-[clamp(1.4rem,2.2vw,2rem)] flex flex-col items-start justify-between gap-x-12 gap-y-6 md:flex-row md:items-center">
        <p className="hero-enter lp-copy text-[1.3rem] leading-[1.35] [--enter-delay:90ms]">
          Peepochat is a customizable Twitch chat client built from the ground
          up to have all the features you could want, without sacrificing on any
          of the looks.
        </p>
        <div className="hero-enter shrink-0 [--enter-delay:180ms]">
          <DownloadButton downloads={downloads} />
        </div>
      </div>
      <svg
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        className="hero-wave"
        aria-hidden
      >
        <path d="M0 108C170 108 290 0 490 0C740 0 860 180 1110 180C1260 180 1330 108 1440 108V181H0Z" />
      </svg>
      <div className="relative -mb-24 pt-[clamp(5.5rem,7.5vw,7.5rem)] lg:-mb-32">
        <HeroWindows />
      </div>
    </section>
  )
}
