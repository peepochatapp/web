import type * as React from "react"
import {
  BellIcon,
  BellOffIcon,
  MinusIcon,
  PinIcon,
  PlusIcon,
  SettingsIcon,
  SquareIcon,
  XIcon,
} from "lucide-react"

import { LANDING_CHANNELS } from "@/lib/landing/landing-channels"
import { cn } from "@/lib/utils"

export function MockWindow({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mock mock-window mock-window--raised", className)}
      {...props}
    />
  )
}

export function MockWindowControls({
  onClose,
  closeLabel = "Close the example window",
}: {
  onClose?: () => void
  closeLabel?: string
}) {
  return (
    <>
      <span className="mock-icon">
        <MinusIcon aria-hidden />
      </span>
      <span className="mock-icon">
        <SquareIcon className="scale-80" aria-hidden />
      </span>
      {onClose ? (
        <button
          type="button"
          aria-label={closeLabel}
          data-window-close
          onClick={onClose}
          className="mock-icon cursor-pointer hover:bg-[#dc2626] hover:text-white"
        >
          <XIcon aria-hidden />
        </button>
      ) : (
        <span className="mock-icon">
          <XIcon aria-hidden />
        </span>
      )}
    </>
  )
}

export function MockCardBar({ title }: { title: string }) {
  return (
    <div className="mock-bar">
      <span className="mock-icon" data-active>
        <PinIcon fill="currentColor" aria-hidden />
      </span>
      <b className="mr-auto">{title}</b>
      <MockWindowControls />
    </div>
  )
}

export function MockAppBar({
  unread = 0,
  doNotDisturb = false,
  onClose,
}: {
  unread?: number
  doNotDisturb?: boolean
  onClose?: () => void
}) {
  return (
    <div className="mock-bar">
      <span className="mock-mark mr-auto" aria-hidden />
      <span className={cn("mock-icon", doNotDisturb && "text-[#ff8a8a]")}>
        {doNotDisturb ? <BellOffIcon aria-hidden /> : <BellIcon aria-hidden />}
        {unread > 0 ? (
          <span className="mock-count">{unread > 99 ? "99+" : unread}</span>
        ) : null}
      </span>
      <span className="mock-icon">
        <SettingsIcon aria-hidden />
      </span>
      <MockWindowControls onClose={onClose} />
    </div>
  )
}

export function MockSidebar() {
  return (
    <div className="mock-sidebar">
      <span className="mock-tile" data-active>
        <img
          src={LANDING_CHANNELS.rcwlol.profileImageUrl}
          alt=""
          className="mock-tile-pair"
        />
        <img
          src={LANDING_CHANNELS.dhinkha.profileImageUrl}
          alt=""
          className="mock-tile-pair"
        />
      </span>
      <span className="mock-tile" data-unread>
        <img src={LANDING_CHANNELS.toastercat.profileImageUrl} alt="" />
        <span className="mock-live">LIVE</span>
      </span>
      <span className="mock-tile">
        <img src={LANDING_CHANNELS.xrayc4.profileImageUrl} alt="" />
      </span>
      <span className="mock-tile mock-tile--add">
        <PlusIcon aria-hidden />
      </span>
    </div>
  )
}
