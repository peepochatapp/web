import * as React from "react"
import { ShieldCheckIcon, ShieldXIcon } from "lucide-react"

import { MockLine, MockPaneHeader } from "@/components/landing/mock-chat"
import { MockWindow } from "@/components/landing/mock-window"
import { SampleArt, type SampleArtName } from "@/components/landing/sample-art"
import { useDemo } from "@/hooks/landing/use-demo"
import {
  easeInOut,
  getStagePoint,
  type DemoRun,
} from "@/lib/landing/demo-player"
import { LANDING_CHANNELS } from "@/lib/landing/landing-channels"
import {
  LANDING_CHATTERS,
  LEFT_CHAT_POOL,
  type LandingChatter,
  type LandingChatMessage,
} from "@/lib/landing/landing-chat"
import { cn } from "@/lib/utils"

type LinkPreview = {
  art: SampleArtName
  title: string
  source: string
  description: string
}

type LinkedSite = {
  domain: string
  url: string
  chatter: LandingChatter
  text: string
  preview: LinkPreview | null
}

const SITES: readonly LinkedSite[] = [
  {
    domain: "youtube.com",
    url: "youtube.com/watch?v=k3Vq",
    chatter: LANDING_CHATTERS.realviewer,
    text: "found the run",
    preview: {
      art: "boss",
      title: 'Every time chat said "one more run"',
      source: "longplaylarry · YouTube",
      description:
        "Forty minutes of chat being wrong about how many runs were left.",
    },
  },
  {
    domain: "github.com",
    url: "github.com/peepochatapp/desktop",
    chatter: LANDING_CHATTERS.uwu,
    text: "they shipped it",
    preview: {
      art: "code",
      title: "peepochatapp/desktop",
      source: "peepochatapp · GitHub",
      description:
        "The full Peepochat experience rewritten as a native desktop app.",
    },
  },
  {
    domain: "bsky.app",
    url: "bsky.app/profile/tinydev",
    chatter: LANDING_CHATTERS.joemama,
    text: "they fixed the door",
    preview: {
      art: "post",
      title: "tiny dev",
      source: "@tinydev · Bluesky",
      description: "we fixed the door. the door is now the final boss.",
    },
  },
  {
    domain: "free-skinz.example",
    url: "free-skinz.example/claim",
    chatter: LANDING_CHATTERS.giftMe,
    text: "guys free skins",
    preview: null,
  },
]

const HISTORY: LandingChatMessage[] = LEFT_CHAT_POOL.slice(0, 8).map(
  (template, index) => ({
    ...template,
    id: `previews-${index}`,
    sequence: index,
    time: "21:02",
  })
)

const LINK_MESSAGES: LandingChatMessage[] = SITES.map((site, index) => ({
  chatter: site.chatter,
  text: site.text,
  links: [site.url],
  id: `previews-link-${index}`,
  sequence: HISTORY.length + index,
  time: `21:0${index + 3}`,
}))

const MESSAGES = [...HISTORY, ...LINK_MESSAGES]

type PreviewPhase = "loading" | "ready" | "closing"

const TRAVEL_MS = 850
const PULSE_LAG = 0.1
const CLOSE_MS = 200
const NARROW_WIDTH = 560
const CARD_GAP = 8

function getOffsetRect(stage: HTMLElement, element: HTMLElement) {
  const { x, y } = getStagePoint(stage, element, { x: 0, y: 0 })
  return {
    left: x,
    top: y,
    right: x + element.offsetWidth,
    bottom: y + element.offsetHeight,
    middle: y + element.offsetHeight / 2,
  }
}

function getWires(stage: HTMLElement) {
  const window = stage.querySelector<HTMLElement>("[data-preview-window]")
  const links = stage.querySelectorAll<HTMLElement>("[data-link]")
  const nodes = stage.querySelectorAll<HTMLElement>("[data-preview-node]")
  if (!window) {
    return []
  }
  const frame = getOffsetRect(stage, window)

  return SITES.map((_, index) => {
    const link = links[index]
    const node = nodes[index]
    if (!link || !node) {
      return ""
    }
    const to = getOffsetRect(stage, node)

    if (stage.offsetWidth < NARROW_WIDTH) {
      const x = frame.left + 38 - index * 10
      return `M${x} ${frame.bottom}V${to.middle - 8}Q${x} ${to.middle} ${x + 8} ${to.middle}H${to.left - 4}`
    }

    const stageRect = stage.getBoundingClientRect()
    const lastLine = [...link.getClientRects()].at(-1)
    const startX = (lastLine?.right ?? stageRect.left) - stageRect.left + 6
    const startY = lastLine
      ? lastLine.top - stageRect.top + lastLine.height / 2
      : frame.middle
    const end = to.left - 6
    const bend = (frame.right + end) / 2
    return `M${startX} ${startY}H${frame.right}C${bend} ${startY} ${bend} ${to.middle} ${end} ${to.middle}`
  })
}

function PreviewCard({
  preview,
  link,
  stage,
  phase,
}: {
  preview: LinkPreview
  link: HTMLElement
  stage: HTMLElement
  phase: PreviewPhase
}) {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useLayoutEffect(() => {
    const card = ref.current
    if (!card) {
      return
    }
    const place = () => {
      const target = getOffsetRect(stage, link)
      const left = Math.max(
        CARD_GAP,
        Math.min(target.left, stage.offsetWidth - card.offsetWidth - CARD_GAP)
      )
      card.style.left = `${left}px`
      card.style.top = `${Math.max(-24, target.top - card.offsetHeight - CARD_GAP)}px`
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(stage)
    observer.observe(card)
    return () => observer.disconnect()
  }, [link, stage])

  return (
    <div ref={ref} className="preview-card" data-phase={phase}>
      <div className="preview-card-thumbnail">
        <SampleArt name={preview.art} />
      </div>
      <p className="leading-snug font-medium">
        <span>{preview.title}</span>
      </p>
      <p className="text-[0.87em] opacity-75">
        <span>{preview.source}</span>
      </p>
      <p className="mt-0.5 text-[0.87em] opacity-75">
        <span>{preview.description}</span>
      </p>
    </div>
  )
}

function SiteList({
  title,
  trusted,
  selected,
  onSelect,
  className,
}: {
  title: string
  trusted: boolean
  selected: number
  onSelect: (index: number) => void
  className?: string
}) {
  const titleId = React.useId()
  const Icon = trusted ? ShieldCheckIcon : ShieldXIcon

  return (
    <div
      className={cn(
        "rounded-2xl border-[3px] px-[clamp(1rem,2vw,1.75rem)] pt-4 pb-5",
        className
      )}
    >
      <h3
        id={titleId}
        className={cn(
          "text-xl font-semibold",
          trusted ? "text-(--lp-green)" : "text-[#ff9a9a]"
        )}
      >
        {title}
      </h3>
      <ul aria-labelledby={titleId} className="mt-2 grid gap-1.5">
        {SITES.map((site, index) =>
          (site.preview !== null) === trusted ? (
            <li key={site.domain}>
              <button
                type="button"
                data-preview-node
                aria-pressed={selected === index}
                onClick={() => onSelect(index)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 py-1 text-left text-[clamp(1.35rem,2.5vw,2.4rem)] leading-tight font-semibold tracking-[-0.03em] text-[#b9cfc4] transition-colors hover:text-white",
                  trusted
                    ? "aria-pressed:text-(--lp-green)"
                    : "aria-pressed:text-[#ff9a9a]"
                )}
              >
                <Icon
                  className={cn(
                    "size-[1.05em] shrink-0",
                    trusted ? "text-(--lp-green)" : "text-[#ff7d7d]"
                  )}
                  aria-hidden
                />
                {site.domain}
              </button>
            </li>
          ) : null
        )}
      </ul>
    </div>
  )
}

type OpenPreview = {
  index: number
  phase: PreviewPhase
  link: HTMLElement
  stage: HTMLElement
}

export function LinkPreviewsSection() {
  const wiresRef = React.useRef<SVGSVGElement>(null)
  const pulseRef = React.useRef<SVGPathElement>(null)
  const crossRef = React.useRef<SVGGElement>(null)
  const demoIndexRef = React.useRef(1)
  const [selected, setSelected] = React.useState(0)
  const [announce, setAnnounce] = React.useState(false)
  const [wires, setWires] = React.useState<string[]>([])
  const [refused, setRefused] = React.useState(false)
  const [open, setOpen] = React.useState<OpenPreview | null>(null)

  const request = async (demo: DemoRun, index: number) => {
    const { stage } = demo
    const site = SITES[index]!
    const wire =
      wiresRef.current?.querySelectorAll<SVGPathElement>("[data-wire]")[index]
    const link = stage.querySelectorAll<HTMLElement>("[data-link]")[index]
    const pulse = pulseRef.current
    const path = wire?.getAttribute("d")
    if (!wire || !path || !link || !pulse) {
      await demo.sleep(500)
      return
    }

    setSelected(index)
    setRefused(false)
    setOpen((current) => current && { ...current, phase: "closing" })
    await demo.sleep(CLOSE_MS)
    setOpen(null)

    const length = wire.getTotalLength()
    pulse.setAttribute("d", path)
    pulse.toggleAttribute("data-refused", !site.preview)

    const travel = (from: number, to: number) => {
      pulse.style.opacity = demo.instant ? "0" : "1"
      return demo.animate(TRAVEL_MS, (time) => {
        const lead = time * (1 + PULSE_LAG)
        const head = from + (to - from) * easeInOut(Math.min(1, lead))
        const tail =
          from + (to - from) * easeInOut(Math.max(0, lead - PULSE_LAG))
        pulse.style.strokeDasharray = `${Math.max(Math.abs(head - tail), 0.1)} ${length * 2}`
        pulse.style.strokeDashoffset = `${-Math.min(head, tail)}`
      })
    }

    try {
      if (!site.preview) {
        await travel(0, length / 2)
        pulse.style.opacity = "0"
        setRefused(true)
        await demo.sleep(2400)
        if (!demo.instant) {
          setRefused(false)
          await demo.sleep(400)
        }
        return
      }

      setOpen({ index, link, stage, phase: "loading" })
      await travel(0, length)
      await travel(length, 0)
      setOpen({ index, link, stage, phase: "ready" })
    } finally {
      pulse.style.opacity = "0"
    }
    await demo.sleep(3200)
  }

  const { stageRef, play } = useDemo<HTMLDivElement>(async (demo) => {
    await demo.sleep(1200)
    const index = demoIndexRef.current % SITES.length
    demoIndexRef.current += 1
    await request(demo, index)
  })

  React.useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) {
      return
    }
    const measure = () => setWires(getWires(stage))
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    let cancelled = false
    void document.fonts.ready.then(() => {
      if (cancelled) {
        return
      }
      measure()
      const link = stage.querySelector<HTMLElement>("[data-link]")
      if (link) {
        setOpen(
          (current) => current ?? { index: 0, link, stage, phase: "ready" }
        )
      }
    })
    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [stageRef])

  React.useLayoutEffect(() => {
    const cross = crossRef.current
    const wire = wiresRef.current?.querySelector<SVGPathElement>(
      "[data-wire][data-blocked]"
    )
    if (!cross || !wire?.getAttribute("d")) {
      return
    }
    const { x, y } = wire.getPointAtLength(wire.getTotalLength() / 2)
    cross.setAttribute("transform", `translate(${x} ${y})`)
  }, [wires])

  const select = (index: number) => {
    setAnnounce(true)
    void play((demo) => request(demo, index))
  }

  const site = SITES[selected]!
  const openPreview = open ? SITES[open.index]!.preview : null

  return (
    <section id="previews" className="lp-section lp-section--ink">
      <h2 className="lp-heading">Preview every link, safely.</h2>

      <div
        ref={stageRef}
        className="relative mt-[clamp(2.5rem,5vw,4.5rem)] grid items-center gap-10 md:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] md:gap-[clamp(5rem,15vw,15rem)]"
      >
        <svg ref={wiresRef} className="preview-wires" aria-hidden>
          {wires.map((path, index) => (
            <path
              key={SITES[index]!.domain}
              d={path}
              data-wire
              data-blocked={SITES[index]!.preview ? undefined : ""}
              data-selected={index === selected ? "" : undefined}
            />
          ))}
          <path ref={pulseRef} className="preview-pulse" />
          <g ref={crossRef}>
            <path
              d="M-11-11L11 11M11-11L-11 11"
              className="preview-cross"
              data-visible={refused ? "" : undefined}
              stroke="#ff7d7d"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        </svg>

        <MockWindow
          data-preview-window
          className="h-[37em] text-[clamp(13.5px,1.1vw,16.5px)] lg:h-[32em]"
        >
          <div className="mock-body">
            <section className="mock-pane">
              <MockPaneHeader channel={LANDING_CHANNELS.rcwlol} />
              <div className="mock-log [&_.mock-line]:py-[0.6em]">
                {MESSAGES.map((message) => (
                  <MockLine key={message.id} message={message} />
                ))}
              </div>
            </section>
          </div>
        </MockWindow>

        <div className="grid gap-4 pl-12 md:pl-0">
          <SiteList
            title="Sites you trust"
            trusted
            selected={selected}
            onSelect={select}
            className="border-(--lp-green) bg-[#0b2a1c]"
          />
          <SiteList
            title="Not trusted"
            trusted={false}
            selected={selected}
            onSelect={select}
            className="border-transparent"
          />
        </div>

        {open && openPreview ? (
          <PreviewCard
            key={open.index}
            preview={openPreview}
            link={open.link}
            stage={open.stage}
            phase={open.phase}
          />
        ) : null}
      </div>

      <div className="mt-[clamp(2rem,4vw,3.4rem)] grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-5 md:grid-cols-2">
        <p
          className={cn(
            "lp-copy min-h-[4.3em] font-semibold",
            site.preview ? "text-(--lp-green)" : "text-[#ff9a9a]"
          )}
          aria-live={announce ? "polite" : "off"}
        >
          {site.preview
            ? `You trust ${site.domain}, so Peepochat asks it for the title, picture and description.`
            : `You haven't trusted ${site.domain}. Nothing gets sent, and nothing loads.`}
        </p>
        <p className="lp-copy">
          Instead of relying on a third-party proxy for link previews, your
          device directly asks trusted sites for metadata. Giving you previews
          for many different sites without relying on a server, and without
          sharing sensitive info with the ones you don't trust.
        </p>
      </div>
    </section>
  )
}
