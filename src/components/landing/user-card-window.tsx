import type * as React from "react"
import {
  BanIcon,
  EllipsisIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "lucide-react"

import { MockAvatar, MockMessageText } from "@/components/landing/mock-chat"
import { MockCardBar, MockWindow } from "@/components/landing/mock-window"
import type { LandingProfile } from "@/lib/landing/landing-profiles"

const TIMEOUTS = ["30s", "1m", "10m", "1h", "12h", "1d", "7d"] as const

export function UserCardWindow({
  profile,
  className,
  ...props
}: {
  profile: LandingProfile
} & React.ComponentProps<"div">) {
  const { chatter } = profile

  return (
    <MockWindow className={className} {...props}>
      <MockCardBar title={chatter.name} />
      <div className="mock-user-banner">
        <MockAvatar
          person={chatter}
          className="size-[4.4em] border-2 border-(--mock-background)"
        />
        <div className="min-w-0 pb-[0.2em]">
          <b className="block truncate text-[1.35em] leading-tight font-semibold">
            {chatter.name}
          </b>
          <span className="font-mono text-[0.85em] text-(--mock-muted-foreground)">
            ID {profile.id}
          </span>
        </div>
        <div className="absolute top-[0.8em] right-[0.8em] flex gap-[0.4em]">
          <span className="mock-icon border border-(--mock-line) bg-(--mock-card)">
            <SearchIcon aria-hidden />
          </span>
          <span className="mock-icon border border-(--mock-line) bg-(--mock-card)">
            <EllipsisIcon aria-hidden />
          </span>
        </div>
      </div>
      <div className="grid gap-[0.6em] px-[1.1em] pt-[0.7em] pb-[1em]">
        <div className="mock-user-tile" data-card-bio>
          <small>Bio</small>
          {profile.bio}
        </div>
        <div className="grid grid-cols-2 gap-[0.6em]">
          <div className="mock-user-tile">
            <small>Created</small>
            {profile.created}
          </div>
          <div className="mock-user-tile">
            <small>Following</small>
            {profile.following}
          </div>
        </div>
        <small className="mt-[0.4em] text-[0.9em] font-semibold text-(--mock-muted-foreground)">
          RECENT MESSAGES
        </small>
        {profile.recentMessages.map((text, index) => (
          <div
            key={`${index}-${text}`}
            data-card-message
            className="truncate rounded-[0.6em] bg-[color-mix(in_oklch,var(--mock-muted)_50%,transparent)] px-[0.75em] py-[0.5em]"
          >
            <MockMessageText text={text} />
          </div>
        ))}
      </div>
      <div className="grid gap-[0.45em] border-t border-(--mock-line) p-[0.75em]">
        <div className="mock-user-actions">
          {TIMEOUTS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div className="mock-user-actions">
          <span className="text-[#ff8a8a]">
            <BanIcon aria-hidden />
            Ban
          </span>
          <span>
            <ShieldCheckIcon aria-hidden />
            Pardon
          </span>
        </div>
      </div>
    </MockWindow>
  )
}
