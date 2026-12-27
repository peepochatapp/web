import { PlayIcon, PlusIcon } from "lucide-react"

import {
  LANDING_STREAMS,
  STREAM_LOGINS,
  type LandingPlayerMode,
} from "@/lib/landing/landing-streams"

function PlayingBadge() {
  return (
    <span className="player-tile-badge">
      <PlayIcon fill="currentColor" aria-hidden />
    </span>
  )
}

function getChannelLabel(
  mode: LandingPlayerMode,
  displayName: string,
  watching: boolean
) {
  if (!watching) {
    return `Watch ${displayName}`
  }
  return mode === "multi"
    ? `Show ${displayName}'s chat`
    : `Show ${displayName}'s stream`
}

export function PlayerSidebar({
  mode,
  logins,
  focusedLogin,
  highlighted,
  onSelect,
}: {
  mode: LandingPlayerMode
  logins: readonly string[]
  focusedLogin: string
  highlighted: string | null
  onSelect: (login: string) => void
}) {
  const cluster = logins.slice(0, 2)

  return (
    <div className="mock-sidebar player-sidebar">
      {mode === "sidebar"
        ? logins.map((login) => {
            const { displayName, profileImageUrl } =
              LANDING_STREAMS[login]!.channel
            return (
              <button
                key={login}
                type="button"
                className="mock-tile cursor-pointer"
                data-player-tile={login}
                data-active={login === focusedLogin ? "" : undefined}
                aria-pressed={login === focusedLogin}
                aria-label={`Switch to ${displayName}'s stream`}
                onClick={() => onSelect(login)}
              >
                <img src={profileImageUrl} alt="" draggable={false} />
                <PlayingBadge />
              </button>
            )
          })
        : null}
      {mode === "multi" || mode === "classic" ? (
        <span className="mock-tile" data-active aria-hidden>
          {cluster.map((login) => (
            <img
              key={login}
              src={LANDING_STREAMS[login]!.channel.profileImageUrl}
              alt=""
              className={cluster.length > 1 ? "mock-tile-pair" : undefined}
            />
          ))}
          <PlayingBadge />
        </span>
      ) : null}
      {mode === "popout" ? null : (
        <span className="h-px w-[2.4em] shrink-0 bg-(--mock-line)" />
      )}
      {STREAM_LOGINS.map((login) => {
        const { displayName, profileImageUrl } = LANDING_STREAMS[login]!.channel
        const watching = logins.includes(login)
        const label = getChannelLabel(mode, displayName, watching)
        return (
          <button
            key={login}
            type="button"
            className="mock-tile player-channel"
            data-channel={login}
            data-active={
              mode === "popout" && login === focusedLogin ? "" : undefined
            }
            data-highlighted={highlighted === login ? "" : undefined}
            aria-label={label}
            title={label}
            onClick={() => onSelect(login)}
          >
            <img src={profileImageUrl} alt="" draggable={false} />
            {watching ? null : (
              <span className="player-channel-add">
                <PlusIcon aria-hidden />
              </span>
            )}
            <span className="mock-live" aria-hidden>
              LIVE
            </span>
          </button>
        )
      })}
      <span className="mock-tile mock-tile--add" aria-hidden>
        <PlusIcon />
      </span>
    </div>
  )
}
