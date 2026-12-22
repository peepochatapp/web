export const DESKTOP_PLATFORMS = ["windows", "macos", "linux"] as const

export type DesktopPlatform = (typeof DESKTOP_PLATFORMS)[number]

export const DESKTOP_PLATFORM_INFO: Record<
  DesktopPlatform,
  { name: string; build: string }
> = {
  windows: { name: "Windows", build: "x64 installer" },
  macos: { name: "macOS", build: "Apple silicon, .dmg" },
  linux: { name: "Linux", build: "x64 AppImage" },
}

export type PlatformHints = {
  userAgent: string
  maxTouchPoints: number
  userAgentPlatform?: string
}

export function detectDesktopPlatform({
  userAgent,
  maxTouchPoints,
  userAgentPlatform = "",
}: PlatformHints): DesktopPlatform | null {
  switch (userAgentPlatform) {
    case "Windows":
      return "windows"
    case "macOS":
      return "macos"
    case "Linux":
      return "linux"
    case "Android":
    case "iOS":
    case "Chrome OS":
    case "Chromium OS":
      return null
  }

  if (/Android|iPhone|iPad|iPod|CrOS|Mobile/i.test(userAgent)) {
    return null
  }
  if (/Windows NT/i.test(userAgent)) {
    return "windows"
  }
  if (/Macintosh|Mac OS X/i.test(userAgent)) {
    return maxTouchPoints > 1 ? null : "macos"
  }
  if (/Linux|X11/i.test(userAgent)) {
    return "linux"
  }

  return null
}

type NavigatorWithUserAgentData = Navigator & {
  userAgentData?: { platform?: string }
}

export function readPlatformHints(
  source: NavigatorWithUserAgentData
): PlatformHints {
  return {
    userAgent: source.userAgent,
    maxTouchPoints: source.maxTouchPoints ?? 0,
    userAgentPlatform: source.userAgentData?.platform,
  }
}
