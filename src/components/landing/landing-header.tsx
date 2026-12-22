import { PauseIcon, PlayIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { DESKTOP_REPO_URL } from "@/lib/landing/desktop-releases"

const NAV_LINKS = [
  { label: "Features", href: "#splits" },
  { label: "Questions", href: "#questions" },
  { label: "Patreon", href: "https://patreon.com/rcwowo", external: true },
  { label: "GitHub", href: DESKTOP_REPO_URL, external: true },
] as const

export function LandingHeader({
  paused,
  onTogglePaused,
}: {
  paused: boolean
  onTogglePaused: () => void
}) {
  return (
    <header className="lp-section lp-section--green flex h-(--lp-header) items-center gap-3 py-0 sm:gap-5">
      <Link to="/" aria-label="Peepochat home" className="mr-auto">
        <span className="lp-logo h-9 max-[23rem]:h-7 sm:h-11" />
      </Link>
      <nav aria-label="Main" className="hidden gap-6 font-medium md:flex">
        {NAV_LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className="decoration-2 underline-offset-4 hover:underline"
            {...("external" in link
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {link.label}
          </a>
        ))}
      </nav>
      <button
        type="button"
        aria-pressed={paused}
        aria-label="Pause animations"
        title={paused ? "Play animations" : "Pause animations"}
        onClick={onTogglePaused}
        className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-(--lp-ink)/10"
      >
        {paused ? (
          <PlayIcon className="size-5" aria-hidden />
        ) : (
          <PauseIcon className="size-5" aria-hidden />
        )}
      </button>
      <Link
        to="/app"
        className="rounded-lg border-[1.5px] border-(--lp-ink)/45 px-3 py-1.5 text-[1.05rem] font-medium whitespace-nowrap hover:border-(--lp-ink) hover:bg-(--lp-ink)/8 max-[23rem]:px-2 max-[23rem]:text-base"
      >
        Web version
      </Link>
    </header>
  )
}
