import * as React from "react"

import {
  detectDesktopPlatform,
  readPlatformHints,
  type DesktopPlatform,
} from "@/lib/landing/desktop-platform"
import {
  DESKTOP_RELEASES_URL,
  fetchDesktopDownloads,
  readCachedDesktopDownloads,
  type DesktopDownloads,
} from "@/lib/landing/desktop-releases"

export type DesktopDownloadState = {
  platform: DesktopPlatform | null
  selectPlatform: (platform: DesktopPlatform) => void
  getHref: (platform: DesktopPlatform) => string
}

export function useDesktopDownloads(): DesktopDownloadState {
  const [platform, selectPlatform] = React.useState(() =>
    detectDesktopPlatform(readPlatformHints(navigator))
  )
  const [downloads, setDownloads] = React.useState<DesktopDownloads | null>(
    () => readCachedDesktopDownloads(() => window.sessionStorage, Date.now())
  )

  const pending = downloads === null

  React.useEffect(() => {
    if (!pending) {
      return
    }

    const controller = new AbortController()
    fetchDesktopDownloads(controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) {
          setDownloads(result)
        }
      },
      () => undefined
    )
    return () => controller.abort()
  }, [pending])

  const getHref = React.useCallback(
    (target: DesktopPlatform) => downloads?.[target] ?? DESKTOP_RELEASES_URL,
    [downloads]
  )

  return { platform, selectPlatform, getHref }
}
