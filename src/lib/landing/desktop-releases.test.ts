import { afterEach, describe, expect, mock, test } from "bun:test"

import {
  fetchDesktopDownloads,
  readCachedDesktopDownloads,
  selectDesktopDownloads,
} from "@/lib/landing/desktop-releases"

const BASE = "https://github.com/peepochatapp/desktop/releases/download"

function asset(tag: string, suffix: string) {
  const name = `Peepochat-${tag}-${suffix}`
  return { name, browser_download_url: `${BASE}/v${tag}/${name}` }
}

function release(tag: string, suffixes: string[], draft = false) {
  return { draft, assets: suffixes.map((suffix) => asset(tag, suffix)) }
}

const ALL = [
  "linux-x86_64.AppImage",
  "macos-arm64.dmg",
  "macos-arm64.zip",
  "windows-x64-setup.exe",
]

const originalFetch = globalThis.fetch

function mockFetch(respond: (url: string) => Response) {
  const calls: string[] = []
  globalThis.fetch = mock(async (input: RequestInfo | URL) => {
    calls.push(String(input))
    return respond(String(input))
  }) as unknown as typeof fetch
  return calls
}

afterEach(() => {
  globalThis.fetch = originalFetch
})

describe("selectDesktopDownloads", () => {
  test("picks the installer for each platform from the newest release", () => {
    expect(
      selectDesktopDownloads([release("2.0.0", ALL), release("1.0.0", ALL)])
    ).toEqual({
      windows: `${BASE}/v2.0.0/Peepochat-2.0.0-windows-x64-setup.exe`,
      macos: `${BASE}/v2.0.0/Peepochat-2.0.0-macos-arm64.dmg`,
      linux: `${BASE}/v2.0.0/Peepochat-2.0.0-linux-x86_64.AppImage`,
    })
  })

  test("uses an older release when a build is missing and skips drafts", () => {
    const downloads = selectDesktopDownloads([
      release("3.0.0", ALL, true),
      release("2.0.0", ["windows-x64-setup.exe"]),
      release("1.0.0", ALL),
    ])
    expect(downloads.windows).toContain("/v2.0.0/")
    expect(downloads.macos).toContain("/v1.0.0/")
  })

  test("rejects assets hosted outside the desktop repo", () => {
    expect(
      selectDesktopDownloads([
        {
          draft: false,
          assets: [
            {
              name: "Peepochat-1-windows-x64-setup.exe",
              browser_download_url: "https://example.com/setup.exe",
            },
          ],
        },
      ])
    ).toEqual({})
  })
})

describe("fetchDesktopDownloads", () => {
  test("prefers the latest stable release and caches it", async () => {
    const calls = mockFetch(() => Response.json(release("1.0.0", ALL)))
    const downloads = await fetchDesktopDownloads(new AbortController().signal)

    expect(calls).toHaveLength(1)
    expect(downloads.linux).toContain("/v1.0.0/")
    expect(
      readCachedDesktopDownloads(() => window.sessionStorage, Date.now())
    ).toEqual(downloads)
    expect(
      readCachedDesktopDownloads(
        () => window.sessionStorage,
        Date.now() + 60 * 60 * 1000
      )
    ).toBeNull()
  })

  test("falls back to prereleases when there is no stable release", async () => {
    const calls = mockFetch((url) =>
      url.endsWith("/latest")
        ? new Response("{}", { status: 404 })
        : Response.json([release("0.1.0-nightly.1", ALL)])
    )
    const downloads = await fetchDesktopDownloads(new AbortController().signal)

    expect(calls).toHaveLength(2)
    expect(downloads.macos).toContain("nightly.1-macos-arm64.dmg")
  })

  test("rejects when GitHub is rate limiting", async () => {
    mockFetch(() => new Response("{}", { status: 403 }))
    expect(fetchDesktopDownloads(new AbortController().signal)).rejects.toThrow(
      "403"
    )
  })
})

describe("readCachedDesktopDownloads", () => {
  test("returns nothing when the browser blocks storage", () => {
    expect(
      readCachedDesktopDownloads(() => {
        throw new DOMException("Access is denied", "SecurityError")
      }, 0)
    ).toBeNull()
  })

  test("ignores corrupt or untrusted entries", () => {
    const key = "peepochat:landing:desktop-downloads"
    window.sessionStorage.setItem(key, "{")
    expect(
      readCachedDesktopDownloads(() => window.sessionStorage, 0)
    ).toBeNull()

    window.sessionStorage.setItem(
      key,
      JSON.stringify({
        savedAt: 0,
        downloads: { windows: "https://example.com/setup.exe" },
      })
    )
    expect(
      readCachedDesktopDownloads(() => window.sessionStorage, 1)
    ).toBeNull()
  })
})
