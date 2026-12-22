export type LandingBadgeName =
  "moderator" | "vip" | "subscriber" | "premium" | "turbo"

const BADGE_BASE = "/landing/badges"

export const LANDING_BADGES: Record<
  LandingBadgeName,
  { label: string; url: string }
> = {
  moderator: { label: "Moderator", url: `${BADGE_BASE}/moderator.png` },
  vip: { label: "VIP", url: `${BADGE_BASE}/vip.png` },
  subscriber: { label: "Subscriber", url: `${BADGE_BASE}/subscriber.png` },
  premium: { label: "Prime Gaming", url: `${BADGE_BASE}/premium.png` },
  turbo: { label: "Turbo", url: `${BADGE_BASE}/turbo.png` },
}
