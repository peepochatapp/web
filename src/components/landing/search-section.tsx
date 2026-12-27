import * as React from "react"
import { SearchIcon, XIcon } from "lucide-react"

import { MockAvatar, MockLine } from "@/components/landing/mock-chat"
import {
  MockWindow,
  MockWindowControls,
} from "@/components/landing/mock-window"
import { useDemo } from "@/hooks/landing/use-demo"
import { LANDING_CHANNELS } from "@/lib/landing/landing-channels"
import {
  SEARCH_CHANNELS,
  SEARCH_LOG,
  toDisplayMessage,
  toTwitchMessage,
} from "@/lib/landing/landing-messages"
import {
  formatChatSearchFilter,
  isChatSearchQueryActive,
  matchChatSearchEntry,
  parseChatSearchQuery,
  resolveSearchChannelLogins,
  serializeChatSearchQuery,
  splitCommittedSearchQuery,
} from "@/lib/search/chat-search"

const EXAMPLES = [
  { filter: "from:", description: "One person", query: "from:Dhinkha " },
  {
    filter: "in:",
    description: "One channel, or * for all",
    query: "in:* boss",
  },
  {
    filter: "role:",
    description: "Mods, VIPs or subs",
    query: "in:* role:mod ",
  },
  {
    filter: "has:",
    description: "Links, emotes, replies",
    query: "in:* has:link ",
  },
  {
    filter: "!",
    description: "Leave something out",
    query: "boss !from:Dhinkha ",
  },
] as const

const ENTRIES = SEARCH_LOG.map((entry, index) => ({
  channel: entry.channel,
  display: toDisplayMessage(`search-${index}`, index, entry),
  entry: {
    kind: "chat" as const,
    message: toTwitchMessage(`search-${index}`, entry),
  },
}))

const CHANNEL_AVATARS = new Map<string, string>(
  Object.values(LANDING_CHANNELS).map((channel) => [
    channel.displayName.toLowerCase(),
    channel.profileImageUrl,
  ])
)

function writeQuery(
  filters: Parameters<typeof serializeChatSearchQuery>[0],
  remainder: string
) {
  const text = serializeChatSearchQuery(filters, remainder)
  return filters.length > 0 && remainder.trim() === "" ? `${text} ` : text
}

function runSearch(query: string) {
  const parsed = parseChatSearchQuery(query)
  const scope = resolveSearchChannelLogins(parsed, ["rcwlol"], SEARCH_CHANNELS)
  const active = isChatSearchQueryActive(parsed)
  const results = ENTRIES.flatMap((item) => {
    if (!active || !scope.includes(item.channel)) {
      return []
    }
    const match = matchChatSearchEntry(item.entry, parsed)
    return match?.kind === "chat"
      ? [{ ...item, ranges: match.highlightRanges }]
      : []
  })

  return { scope, active, results }
}

export function SearchSection() {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [query, setQuery] = React.useState<string>(EXAMPLES[0].query)
  const [selected, setSelected] = React.useState(0)
  const [announce, setAnnounce] = React.useState(false)
  const demoIndexRef = React.useRef(1)

  const { stageRef, takeOver } = useDemo<HTMLDivElement>(async (demo) => {
    await demo.sleep(3600)
    const next = demoIndexRef.current % EXAMPLES.length
    demoIndexRef.current += 1
    setQuery("")
    setSelected(next)
    await demo.sleep(700)
    await demo.type(EXAMPLES[next]!.query, setQuery, 85)
    await demo.sleep(1200)
  })

  const { filters, remainder: trimmedRemainder } =
    splitCommittedSearchQuery(query)
  const remainder =
    filters.length > 0 && trimmedRemainder !== "" && /\s$/.test(query)
      ? `${trimmedRemainder} `
      : trimmedRemainder
  const { scope, active, results } = runSearch(query)

  const update = (next: string) => {
    takeOver()
    setAnnounce(true)
    setQuery(next)
    setSelected(EXAMPLES.findIndex((example) => example.query === next))
  }

  return (
    <section
      id="search"
      className="lp-section lp-section--ink grid items-start gap-x-[clamp(2.5rem,6vw,6.5rem)] gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
    >
      <div className="lg:col-span-2">
        <h2 className="lp-heading">Find that one message.</h2>
        <p className="lp-copy mt-6">
          Search every chat you have open and narrow it down as you type, then
          jump straight to the moment it was sent.
        </p>
      </div>

      <div ref={stageRef} className="min-w-0">
        <MockWindow className="h-[31em] text-[clamp(13px,1.1vw,16px)]">
          <div className="mock-bar">
            <b className="mr-auto">Search</b>
            <span
              className="text-[0.92em] text-(--mock-muted-foreground)"
              aria-live={announce ? "polite" : "off"}
            >
              {active
                ? `${results.length} ${results.length === 1 ? "result" : "results"}`
                : ""}
            </span>
            <span className="flex px-1" aria-hidden>
              {scope.map((login, index) => (
                <MockAvatar
                  key={login}
                  person={{
                    name: login,
                    avatarUrl: CHANNEL_AVATARS.get(login),
                  }}
                  className={index > 0 ? "-ml-2" : undefined}
                />
              ))}
            </span>
            <span className="contents" aria-hidden>
              <MockWindowControls />
            </span>
          </div>
          <div
            className="flex min-h-[4em] flex-none cursor-text flex-wrap items-center gap-[0.45em] border-b border-(--mock-line) px-[1em] py-[0.7em] text-[1.1em]"
            onClick={() => inputRef.current?.focus()}
          >
            <SearchIcon
              className="text-(--mock-muted-foreground)"
              aria-hidden
            />
            {filters.map((filter, index) => {
              const label = formatChatSearchFilter(filter)
              return (
                <button
                  key={`${index}-${label}`}
                  type="button"
                  aria-label={`Remove ${label}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    update(
                      writeQuery(
                        filters.filter((_, position) => position !== index),
                        remainder
                      )
                    )
                  }}
                  className="flex cursor-pointer items-center gap-[0.3em] rounded-[0.4em] bg-[color-mix(in_oklch,var(--mock-primary)_20%,transparent)] px-[0.5em] py-[0.12em] font-mono text-[0.88em]"
                >
                  {label}
                  <XIcon className="opacity-70" aria-hidden />
                </button>
              )
            })}
            <input
              ref={inputRef}
              value={remainder}
              aria-label="Search the example messages"
              placeholder={
                filters.length === 0 ? "Start typing or use filters..." : ""
              }
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              onFocus={takeOver}
              onChange={(event) =>
                update(writeQuery(filters, event.target.value))
              }
              onKeyDown={(event) => {
                if (
                  event.key === "Backspace" &&
                  remainder === "" &&
                  filters.length > 0
                ) {
                  event.preventDefault()
                  update(writeQuery(filters.slice(0, -1), ""))
                }
              }}
              className="min-w-[7em] flex-1 bg-transparent py-[0.12em] outline-none! placeholder:text-(--mock-muted-foreground)"
            />
          </div>
          <div className="min-h-0 flex-1 overflow-hidden bg-(--mock-chat)">
            {results.map(({ display, channel, ranges }) => (
              <MockLine
                key={display.id}
                message={display}
                ranges={ranges}
                suffix={
                  <span className="ml-[0.6em] text-[0.88em] text-(--mock-muted-foreground)">
                    #{channel}
                  </span>
                }
              />
            ))}
            {active && results.length === 0 ? (
              <p className="grid h-full place-items-center text-(--mock-muted-foreground)">
                No matching messages
              </p>
            ) : null}
          </div>
        </MockWindow>
      </div>

      <ul className="grid gap-1">
        {EXAMPLES.map((example, index) => (
          <li key={example.filter}>
            <button
              type="button"
              aria-pressed={selected === index}
              onClick={() => update(example.query)}
              className="grid w-full cursor-pointer grid-cols-[4.2em_minmax(0,1fr)] items-baseline py-1.5 text-left text-[clamp(1.5rem,2.7vw,2.6rem)] leading-tight font-semibold tracking-[-0.03em] text-[#87a497] transition-colors hover:text-white aria-pressed:text-(--lp-green)"
            >
              {example.filter}
              <span className="text-[1.2rem] leading-snug font-normal tracking-normal">
                {example.description}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
