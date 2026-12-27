import { ChevronDownIcon, DownloadIcon } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { DesktopDownloadState } from "@/hooks/landing/use-desktop-downloads"
import {
  DESKTOP_PLATFORMS,
  DESKTOP_PLATFORM_INFO,
} from "@/lib/landing/desktop-platform"
import { DESKTOP_RELEASES_URL } from "@/lib/landing/desktop-releases"

const ITEM_CLASS =
  "cursor-pointer justify-between gap-6 rounded-md px-3 py-2.5 text-base font-medium text-white focus:bg-white/10 focus:text-white focus:**:text-inherit"

export function DownloadButton({
  downloads,
}: {
  downloads: DesktopDownloadState
}) {
  const { platform, selectPlatform, getHref } = downloads
  const info = platform ? DESKTOP_PLATFORM_INFO[platform] : null

  return (
    <div className="shrink-0">
      <div className="flex gap-0.5">
        <a
          href={platform ? getHref(platform) : "#download"}
          className="lp-button rounded-l-lg"
        >
          <DownloadIcon className="size-5" aria-hidden />
          {info ? `Download for ${info.name}` : "See all downloads"}
        </a>
        <DropdownMenu>
          <DropdownMenuTrigger
            className="lp-button rounded-r-lg px-3"
            aria-label="Choose another platform"
          >
            <ChevronDownIcon className="size-5" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-72 rounded-lg bg-[#06170f] p-1.5 text-white ring-white/15"
          >
            {DESKTOP_PLATFORMS.map((option) => (
              <DropdownMenuItem
                key={option}
                asChild
                className={ITEM_CLASS}
                onSelect={() => selectPlatform(option)}
              >
                <a href={getHref(option)}>
                  {DESKTOP_PLATFORM_INFO[option].name}
                  <span className="text-sm font-normal opacity-75">
                    {DESKTOP_PLATFORM_INFO[option].build}
                  </span>
                </a>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator className="bg-white/15" />
            <DropdownMenuItem asChild className={ITEM_CLASS}>
              <a
                href={DESKTOP_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                All releases on GitHub
              </a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
