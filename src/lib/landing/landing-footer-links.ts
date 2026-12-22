export type LandingFooterLink = {
  href: string
  label: string
}

export const RCW_URL = "https://rcw.lol"
export const GITHUB_ORG_URL = "https://github.com/peepochatapp"

export const LANDING_FOOTER_LINKS: LandingFooterLink[] = [
  { href: "https://bsky.app/profile/rcw.lol", label: "Bluesky" },
  { href: GITHUB_ORG_URL, label: "Source Code" },
  { href: "riley@rcw.lol", label: "Support Email" },
]

export function getLandingFooterHref(href: string, label: string) {
  return label === "Support Email" ? `mailto:${href}` : href
}

export function isLandingFooterLinkExternal(href: string) {
  return href.startsWith("http") || href.startsWith("mailto:")
}
