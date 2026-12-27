import { DownloadIcon } from "lucide-react"
import { Link } from "react-router-dom"

import type { DesktopDownloadState } from "@/hooks/landing/use-desktop-downloads"
import {
  DESKTOP_PLATFORMS,
  DESKTOP_PLATFORM_INFO,
} from "@/lib/landing/desktop-platform"

export function DownloadSection({
  getHref,
}: Pick<DesktopDownloadState, "getHref">) {
  return (
    <section id="download" className="lp-section lp-section--green">
      <h2 className="lp-heading text-[clamp(3.2rem,11vw,10.8rem)] leading-[0.84]">
        Ready to peep the chat?
      </h2>
      <ul className="mt-[clamp(2rem,5vw,4rem)]">
        {DESKTOP_PLATFORMS.map((platform) => {
          const { name, build } = DESKTOP_PLATFORM_INFO[platform]
          return (
            <li key={platform} className="lp-row">
              <a
                href={getHref(platform)}
                className="lp-download"
                aria-label={`Download for ${name}, ${build}`}
              >
                <b className="font-bold">{name}</b>
                <span className="text-[clamp(1.1rem,1.8vw,1.6rem)] tracking-normal">
                  {build}
                </span>
                <DownloadIcon aria-hidden />
              </a>
            </li>
          )
        })}
      </ul>
      <p className="mt-6 text-xl">
        Rather not install anything?{" "}
        <Link to="/app" className="underline decoration-2 underline-offset-4">
          Use the web version
        </Link>
        .
      </p>
    </section>
  )
}
