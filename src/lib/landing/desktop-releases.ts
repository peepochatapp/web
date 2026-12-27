import { z } from "zod"

import {
  DESKTOP_PLATFORMS,
  type DesktopPlatform,
} from "@/lib/landing/desktop-platform"

export const DESKTOP_REPO_URL = "https://github.com/peepochatapp/desktop"
export const DESKTOP_RELEASES_URL = `${DESKTOP_REPO_URL}/releases`

const RELEASES_API_URL =
  "https://api.github.com/repos/peepochatapp/desktop/releases"
const ASSET_URL_PREFIX = `${DESKTOP_RELEASES_URL}/download/`
const CACHE_KEY = "peepochat:landing:desktop-downloads"
const CACHE_TTL_MS = 10 * 60 * 1000

const ASSET_SUFFIXES: Record<DesktopPlatform, string> = {
  windows: "-windows-x64-setup.exe",
  macos: "-macos-arm64.dmg",
  linux: "-linux-x86_64.AppImage",
}

export type DesktopDownloads = Partial<Record<DesktopPlatform, string>>

const releaseSchema = z.object({
  draft: z.boolean(),
  assets: z.array(
    z.object({ name: z.string(), browser_download_url: z.string() })
  ),
})

const releasesSchema = z.array(releaseSchema)

type DesktopRelease = z.infer<typeof releaseSchema>

const downloadUrlSchema = z.string().startsWith(ASSET_URL_PREFIX)

const cacheSchema = z.object({
  savedAt: z.number(),
  downloads: z.object({
    windows: downloadUrlSchema.optional(),
    macos: downloadUrlSchema.optional(),
    linux: downloadUrlSchema.optional(),
  }),
})

export function selectDesktopDownloads(
  releases: DesktopRelease[]
): DesktopDownloads {
  const downloads: DesktopDownloads = {}

  for (const platform of DESKTOP_PLATFORMS) {
    for (const release of releases) {
      const asset = release.draft
        ? undefined
        : release.assets.find(
            (entry) =>
              entry.name.endsWith(ASSET_SUFFIXES[platform]) &&
              entry.browser_download_url.startsWith(ASSET_URL_PREFIX)
          )
      if (asset) {
        downloads[platform] = asset.browser_download_url
        break
      }
    }
  }

  return downloads
}

export function readCachedDesktopDownloads(
  getStorage: () => Storage,
  now: number
): DesktopDownloads | null {
  try {
    const cached = cacheSchema.parse(
      JSON.parse(getStorage().getItem(CACHE_KEY) ?? "null")
    )
    const age = now - cached.savedAt
    return age >= 0 && age < CACHE_TTL_MS ? cached.downloads : null
  } catch {
    return null
  }
}

function cacheDesktopDownloads(
  getStorage: () => Storage,
  downloads: DesktopDownloads,
  now: number
) {
  try {
    getStorage().setItem(CACHE_KEY, JSON.stringify({ savedAt: now, downloads }))
  } catch {
    return
  }
}

async function requestReleases(path: string, signal: AbortSignal) {
  const response = await fetch(`${RELEASES_API_URL}${path}`, {
    headers: { Accept: "application/vnd.github+json" },
    signal,
  })
  if (response.status === 404) {
    return null
  }
  if (!response.ok) {
    throw new Error(`GitHub responded with ${response.status}`)
  }
  return (await response.json()) as unknown
}

export async function fetchDesktopDownloads(
  signal: AbortSignal
): Promise<DesktopDownloads> {
  const stable = await requestReleases("/latest", signal)
  const releases = stable
    ? [releaseSchema.parse(stable)]
    : releasesSchema.parse((await requestReleases("?per_page=5", signal)) ?? [])
  const downloads = selectDesktopDownloads(releases)

  if (Object.keys(downloads).length > 0) {
    cacheDesktopDownloads(() => window.sessionStorage, downloads, Date.now())
  }

  return downloads
}
