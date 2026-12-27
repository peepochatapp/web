import type * as React from "react"

import type { LandingStream } from "@/lib/landing/landing-streams"

export function StreamScene({
  stream: { channel, gradient },
  playing,
}: {
  stream: LandingStream
  playing: boolean
}) {
  return (
    <div className="stream-scene" aria-hidden>
      <div
        className="stream-scene-video"
        data-paused={playing ? undefined : ""}
        style={
          {
            "--scene-base": gradient.base,
            "--scene-first": gradient.first,
            "--scene-second": gradient.second,
          } as React.CSSProperties
        }
      >
        <span className="stream-scene-live">LIVE</span>
        <img
          src={channel.profileImageUrl}
          alt=""
          className="stream-scene-camera"
          draggable={false}
        />
      </div>
    </div>
  )
}
