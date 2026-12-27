import { EyeIcon } from "lucide-react"

import { formatViewerCount } from "@/lib/twitch/channel/stream-display"

export function PlayerViewers({ count }: { count: number }) {
  return (
    <span className="player-viewers">
      <EyeIcon aria-hidden />
      {formatViewerCount(count)}
      <span className="sr-only">viewers</span>
    </span>
  )
}
