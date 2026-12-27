import type * as React from "react"

export function MockCursor({
  ref,
}: {
  ref: React.RefObject<HTMLDivElement | null>
}) {
  return (
    <div ref={ref} className="mock-cursor" aria-hidden>
      <svg viewBox="0 0 24 24">
        <path
          d="M3 2l17 9.5-7.6 1.9L9 21z"
          fill="#ffffff"
          stroke="#0a0f0d"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
