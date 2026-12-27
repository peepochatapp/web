import * as React from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  EllipsisIcon,
  MessagesSquareIcon,
  XIcon,
} from "lucide-react"

import {
  MockAvatar,
  MockComposer,
  MockLine,
} from "@/components/landing/mock-chat"
import { PlayerViewers } from "@/components/landing/player-viewers"
import { useChatFeed } from "@/hooks/landing/use-chat-feed"
import { toChannelPerson } from "@/lib/landing/landing-channels"
import {
  LANDING_STREAMS,
  STREAM_CHAT_SEEDS,
  type LandingStream,
} from "@/lib/landing/landing-streams"

function PlayerChatLog({
  login,
  stream,
  active,
}: {
  login: string
  stream: LandingStream
  active: boolean
}) {
  const { messages, isNew } = useChatFeed({
    id: `player-${login}`,
    seed: STREAM_CHAT_SEEDS[login]!,
    pool: stream.chat,
    intervalMs: 2300,
    active,
  })

  return (
    <div className="mock-log">
      <div>
        {messages.map((message) => (
          <MockLine
            key={message.id}
            message={message}
            entering={isNew(message)}
          />
        ))}
      </div>
    </div>
  )
}

export function PlayerChat({
  login,
  logins,
  active,
  menuOpen,
  menuHighlight,
  onMenuOpenChange,
  onMenuDismiss,
  onSelect,
  onClose,
}: {
  login: string
  logins: readonly string[]
  active: boolean
  menuOpen: boolean
  menuHighlight: string | null
  onMenuOpenChange: (open: boolean) => void
  onMenuDismiss: () => void
  onSelect: (login: string) => void
  onClose?: () => void
}) {
  const menuId = React.useId()
  const sectionRef = React.useRef<HTMLElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const stream = LANDING_STREAMS[login]!
  const canSwitch = logins.length > 1
  const dismissMenu = React.useEffectEvent(onMenuDismiss)

  React.useEffect(() => {
    if (!menuOpen) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (
        !menuRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        dismissMenu()
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return
      }
      if (sectionRef.current?.contains(document.activeElement)) {
        triggerRef.current?.focus({ preventScroll: true })
      }
      dismissMenu()
    }

    document.addEventListener("pointerdown", handlePointerDown, true)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [menuOpen])

  return (
    <section
      ref={sectionRef}
      className="player-chat"
      onBlur={(event) => {
        if (
          menuOpen &&
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          onMenuDismiss()
        }
      }}
    >
      <header className="mock-pane-header">
        <MockAvatar person={toChannelPerson(stream.channel)} />
        <b>{stream.channel.displayName}</b>
        <span className="mock-live">LIVE</span>
        <span className="ml-auto" />
        {canSwitch ? (
          <button
            ref={triggerRef}
            type="button"
            className="player-button"
            data-chat-switcher
            aria-label="Switch chat"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => onMenuOpenChange(!menuOpen)}
          >
            <MessagesSquareIcon aria-hidden />
            <ChevronDownIcon className="scale-80" aria-hidden />
          </button>
        ) : null}
        <EllipsisIcon aria-hidden />
        {onClose ? (
          <button
            type="button"
            className="player-button"
            aria-label={`Close ${stream.channel.displayName}'s stream`}
            onClick={onClose}
          >
            <XIcon aria-hidden />
          </button>
        ) : null}
      </header>

      <div
        ref={menuRef}
        id={menuId}
        role="group"
        aria-label="Show chat for"
        className="player-menu"
        data-closed={menuOpen && canSwitch ? undefined : ""}
      >
        <p className="px-[0.5em] py-[0.3em] text-[0.88em] text-(--mock-muted-foreground)">
          Show chat for
        </p>
        {logins.map((entry) => {
          const { channel, viewerCount } = LANDING_STREAMS[entry]!
          return (
            <button
              key={entry}
              type="button"
              data-chat-option={entry}
              data-active={menuHighlight === entry ? "" : undefined}
              aria-pressed={entry === login}
              onClick={() => {
                onSelect(entry)
                triggerRef.current?.focus({ preventScroll: true })
              }}
            >
              <MockAvatar person={toChannelPerson(channel)} />
              <span className="min-w-0 flex-1 truncate">
                {channel.displayName}
              </span>
              <PlayerViewers count={viewerCount} />
              <CheckIcon
                className={entry === login ? undefined : "invisible"}
                aria-hidden
              />
            </button>
          )
        })}
      </div>

      <PlayerChatLog
        key={login}
        login={login}
        stream={stream}
        active={active}
      />
      <MockComposer channel={stream.channel.displayName} />
    </section>
  )
}
