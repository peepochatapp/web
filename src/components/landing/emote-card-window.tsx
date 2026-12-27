import type * as React from "react"
import { CopyIcon, ExternalLinkIcon, MoonIcon } from "lucide-react"

import { MockEmote } from "@/components/landing/mock-chat"
import { MockCardBar, MockWindow } from "@/components/landing/mock-window"
import {
  LANDING_EMOTE_PROVIDERS,
  type LandingEmote,
} from "@/lib/landing/landing-emotes"

export function EmoteCardWindow({
  emote,
  ...props
}: { emote: LandingEmote } & React.ComponentProps<"div">) {
  const provider = LANDING_EMOTE_PROVIDERS[emote.provider]

  return (
    <MockWindow {...props}>
      <MockCardBar title={`${provider.name} emote`} />
      <div className="grid gap-[0.9em] p-[0.9em]">
        <b className="text-center text-[1.1em] font-semibold">{emote.name}</b>
        <div className="overflow-hidden rounded-[0.65em] border border-(--mock-line)">
          <div className="grid h-[13.4em] place-items-center bg-[#18181b]">
            <MockEmote emote={emote} className="h-[6.4em] w-auto" />
          </div>
          <div className="flex h-[3.1em] items-center gap-[0.9em] border-t border-(--mock-line) bg-(--mock-card) px-[0.8em]">
            <span
              className="mr-auto size-[1.3em] bg-current"
              style={{
                mask: `url("${provider.icon}") center / contain no-repeat`,
              }}
            />
            <span className="relative h-[0.3em] w-[6.7em] rounded-full bg-(--mock-secondary)">
              <span className="absolute inset-y-0 left-0 w-2/3 rounded-full bg-(--mock-primary)" />
              <span className="absolute top-1/2 left-2/3 size-[1em] -translate-1/2 rounded-full bg-white" />
            </span>
            <MoonIcon aria-hidden />
          </div>
        </div>
      </div>
      <div className="border-t border-(--mock-line) p-[0.75em]">
        <div className="mock-user-actions">
          <span>
            <CopyIcon aria-hidden />
            Copy name
          </span>
          <span>
            <ExternalLinkIcon aria-hidden />
            Open on {provider.name}
          </span>
        </div>
      </div>
    </MockWindow>
  )
}
