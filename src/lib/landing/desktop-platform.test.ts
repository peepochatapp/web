import { describe, expect, test } from "bun:test"

import { detectDesktopPlatform } from "@/lib/landing/desktop-platform"

const MAC_SAFARI =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15"

function detect(
  userAgent: string,
  hints: { maxTouchPoints?: number; userAgentPlatform?: string } = {}
) {
  return detectDesktopPlatform({ userAgent, maxTouchPoints: 0, ...hints })
}

describe("detectDesktopPlatform", () => {
  test("recognizes desktop user agents", () => {
    expect(
      detect(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Firefox/140.0"
      )
    ).toBe("windows")
    expect(detect(MAC_SAFARI)).toBe("macos")
    expect(
      detect("Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Firefox/140.0")
    ).toBe("linux")
  })

  test("prefers client hints over the user agent", () => {
    expect(detect("", { userAgentPlatform: "Windows" })).toBe("windows")
    expect(detect(MAC_SAFARI, { userAgentPlatform: "Linux" })).toBe("linux")
    expect(
      detect("Mozilla/5.0 (X11; Linux x86_64)", {
        userAgentPlatform: "Android",
      })
    ).toBeNull()
  })

  test("falls back to the user agent for unknown client hints", () => {
    expect(detect(MAC_SAFARI, { userAgentPlatform: "Unknown" })).toBe("macos")
  })

  test("ignores devices that have no desktop build", () => {
    expect(
      detect("Mozilla/5.0 (Linux; Android 16; Pixel 9) Chrome/140.0 Mobile")
    ).toBeNull()
    expect(
      detect("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile")
    ).toBeNull()
    expect(
      detect("Mozilla/5.0 (X11; CrOS x86_64 16000.0.0) Chrome/140.0")
    ).toBeNull()
    expect(detect("")).toBeNull()
  })

  test("does not mistake an iPad for a Mac", () => {
    expect(detect(MAC_SAFARI, { maxTouchPoints: 5 })).toBeNull()
  })
})
