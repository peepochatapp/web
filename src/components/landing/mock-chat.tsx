import * as React from "react"
import {
  EllipsisIcon,
  PaperclipIcon,
  SendHorizontalIcon,
  SmileIcon,
  XIcon,
} from "lucide-react"

import { useLandingMotion } from "@/hooks/landing/landing-motion"
import type { PingMatchRange } from "@/lib/highlights/highlight-rules"
import { LANDING_BADGES } from "@/lib/landing/landing-badges"
import type { LandingChannel } from "@/lib/landing/landing-channels"
import {
  getLandingBadges,
  type LandingChatMessage,
  type LandingChatter,
} from "@/lib/landing/landing-chat"
import {
  findLandingEmote,
  type LandingEmote,
} from "@/lib/landing/landing-emotes"
import { cn } from "@/lib/utils"

export function MockEmote({
  emote,
  className = "mock-emote",
}: {
  emote: LandingEmote
  className?: string
}) {
  const { paused, reducedMotion } = useLandingMotion()
  const still = paused || reducedMotion

  return (
    <img
      src={still ? (emote.stillUrl ?? emote.url) : emote.url}
      alt={emote.name}
      title={emote.name}
      className={className}
      draggable={false}
    />
  )
}

function renderPlainText(
  text: string,
  offset: number,
  ranges: readonly PingMatchRange[]
) {
  const nodes: React.ReactNode[] = []
  let cursor = 0

  for (const range of ranges) {
    const start = Math.max(range.start - offset, cursor)
    const end = Math.min(range.end - offset, text.length)
    if (start >= end) {
      continue
    }
    nodes.push(text.slice(cursor, start))
    nodes.push(<mark key={offset + start}>{text.slice(start, end)}</mark>)
    cursor = end
  }

  nodes.push(text.slice(cursor))
  return nodes
}

export function MockMessageText({
  text,
  ranges = [],
}: {
  text: string
  ranges?: readonly PingMatchRange[]
}) {
  const nodes: React.ReactNode[] = []
  const words = /\S+/g
  let plainStart = 0

  const flush = (end: number) => {
    if (end > plainStart) {
      nodes.push(
        <React.Fragment key={plainStart}>
          {renderPlainText(text.slice(plainStart, end), plainStart, ranges)}
        </React.Fragment>
      )
    }
  }

  for (const match of text.matchAll(words)) {
    const word = match[0]
    const emote = findLandingEmote(word)
    const link = !emote && /^(https?:\/\/)?[\w-]+(\.[\w-]+)+\/\S*$/.test(word)
    if (!emote && !link) {
      continue
    }

    flush(match.index)
    nodes.push(
      emote ? (
        <MockEmote key={match.index} emote={emote} />
      ) : (
        <span key={match.index} className="mock-link">
          {word}
        </span>
      )
    )
    plainStart = match.index + word.length
  }

  flush(text.length)
  return nodes
}

export function MockAvatar({
  person,
  className,
}: {
  person: Pick<LandingChatter, "name" | "avatarUrl">
  className?: string
}) {
  return person.avatarUrl ? (
    <img
      src={person.avatarUrl}
      alt=""
      className={cn("mock-avatar", className)}
      draggable={false}
    />
  ) : (
    <span className={cn("mock-avatar", className)} aria-hidden>
      {person.name.slice(0, 1).toUpperCase()}
    </span>
  )
}

export function MockLine({
  message,
  ranges,
  pinged = false,
  entering = false,
  suffix,
}: {
  message: LandingChatMessage
  ranges?: readonly PingMatchRange[]
  pinged?: boolean
  entering?: boolean
  suffix?: React.ReactNode
}) {
  const links = message.links?.map((link, index) => (
    <React.Fragment key={link}>
      {index > 0 || !message.linksFirst ? " " : null}
      <span className="mock-link" data-link>
        {link}
      </span>
    </React.Fragment>
  ))

  return (
    <div
      className="mock-line"
      data-message={message.id}
      data-pinged={pinged ? "" : undefined}
      data-entering={entering ? "" : undefined}
    >
      <span className="mock-time">{message.time}</span>
      {getLandingBadges(message).map((name) => (
        <img
          key={name}
          src={LANDING_BADGES[name].url}
          alt={LANDING_BADGES[name].label}
          title={LANDING_BADGES[name].label}
          className="mock-badge"
          draggable={false}
        />
      ))}
      <span
        className="font-semibold"
        style={{ color: message.chatter.color }}
        data-chatter
      >
        {message.chatter.name}
      </span>
      {": "}
      {message.linksFirst ? links : null}
      {message.linksFirst && links ? " " : null}
      <MockMessageText text={message.text} ranges={ranges} />
      {message.linksFirst ? null : links}
      {suffix}
    </div>
  )
}

export function MockComposer({
  channel,
  children,
  sendButton,
  className,
}: {
  channel: string
  children?: React.ReactNode
  sendButton?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("mock-composer", className)}>
      <div className="mock-composer-field">
        <span
          className="mock-composer-input"
          data-placeholder={`Message #${channel.toLowerCase()}`}
        >
          {children}
        </span>
        <span className="mock-icon">
          <PaperclipIcon aria-hidden />
        </span>
        <span className="mock-icon">
          <SmileIcon aria-hidden />
        </span>
      </div>
      {sendButton ?? (
        <span className="mock-send">
          <SendHorizontalIcon aria-hidden />
        </span>
      )}
    </div>
  )
}

export function MockPaneHeader({
  channel,
  ...props
}: { channel: LandingChannel } & React.ComponentProps<"header">) {
  return (
    <header className="mock-pane-header" {...props}>
      <MockAvatar
        person={{
          name: channel.displayName,
          avatarUrl: channel.profileImageUrl,
        }}
      />
      <b>{channel.displayName}</b>
      {channel.live ? <span className="mock-live">LIVE</span> : null}
      <EllipsisIcon className="ml-auto" aria-hidden />
      <XIcon aria-hidden />
    </header>
  )
}
