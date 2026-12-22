import { Link } from "react-router-dom"

import { GITHUB_ORG_URL } from "@/lib/landing/landing-footer-links"

const NAV_LINKS = [
  { label: "Features", href: "#splits" },
  { label: "FAQ", href: "#questions" },
  { label: "Downloads", href: "#download" },
] as const

const SOCIAL_LINKS = [
  {
    label: "Patreon",
    href: "https://patreon.com/rcwowo",
    iconPath:
      "M22.957 7.21c-.004-3.064-2.391-5.576-5.191-6.482-3.478-1.125-8.064-.962-11.384.604C2.357 3.231 1.093 7.391 1.046 11.54c-.039 3.411.302 12.396 5.369 12.46 3.765.047 4.326-4.804 6.068-7.141 1.24-1.662 2.836-2.132 4.801-2.618 3.376-.836 5.678-3.501 5.673-7.031Z",
  },
  {
    label: "GitHub",
    href: GITHUB_ORG_URL,
    iconPath:
      "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  },
] as const

export function LandingHeader() {
  return (
    <header className="lp-section lp-section--green flex h-(--lp-header) items-center justify-between gap-3 py-0 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-5">
      <Link to="/" aria-label="Peepochat home" className="justify-self-start">
        <span className="lp-logo h-9 max-[23rem]:h-7 sm:h-11" />
      </Link>
      <nav aria-label="Main" className="hidden gap-6 font-medium md:flex">
        {NAV_LINKS.map(({ label, href }) => (
          <a
            key={label}
            href={href}
            className="decoration-2 underline-offset-4 hover:underline"
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-3 justify-self-end">
        <div className="hidden items-center sm:flex">
          {SOCIAL_LINKS.map(({ label, href, iconPath }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="grid size-10 place-items-center rounded-lg hover:bg-(--lp-ink)/10"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-5"
                aria-hidden
              >
                <path d={iconPath} />
              </svg>
            </a>
          ))}
        </div>
        <Link
          to="/app"
          className="rounded-lg border-[1.5px] border-(--lp-ink)/45 px-3 py-1.5 text-[1.05rem] font-medium whitespace-nowrap hover:border-(--lp-ink) hover:bg-(--lp-ink)/8 max-[23rem]:px-2 max-[23rem]:text-base"
        >
          Web version
        </Link>
      </div>
    </header>
  )
}
