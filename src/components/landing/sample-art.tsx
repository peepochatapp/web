import type * as React from "react"

export type SampleArtName = "boss" | "cat" | "road" | "code" | "post"

const ARTWORK: Record<SampleArtName, React.ReactNode> = {
  boss: (
    <>
      <rect width="288" height="162" fill="oklch(0.24 0.07 290)" />
      <circle cx="196" cy="70" r="46" fill="oklch(0.86 0.12 340)" />
      <path
        d="M0 128L42 96l28 20 36-44 30 40 26-18 40 34 30-22 56 30v28H0z"
        fill="oklch(0.36 0.09 290)"
      />
      <path
        d="M168 134c-6-34 4-58 26-70l-8-20 20 13 12-19 4 22 21-7-11 19c20 14 26 34 20 62z"
        fill="oklch(0.16 0.04 290)"
      />
      <circle cx="200" cy="80" r="4.5" fill="oklch(0.7 0.22 25)" />
      <circle cx="218" cy="80" r="4.5" fill="oklch(0.7 0.22 25)" />
      <path d="M0 132h288v30H0z" fill="oklch(0.13 0.03 290)" />
      <path
        d="M78 132v-14a7 7 0 0114 0v14zM80 106a5 5 0 1010 0 5 5 0 00-10 0M92 120l24-18 2 3-24 19z"
        fill="#ffffff"
      />
    </>
  ),
  cat: (
    <>
      <rect width="288" height="162" fill="oklch(0.84 0.1 60)" />
      <rect y="118" width="288" height="44" fill="oklch(0.62 0.11 85)" />
      <path
        d="M76 126c-6-44 18-66 56-68l6-24 20 20h18l20-20 5 27c26 10 36 34 28 65z"
        fill="oklch(0.26 0.03 60)"
      />
      <circle cx="154" cy="74" r="5" fill="oklch(0.88 0.17 110)" />
      <circle cx="183" cy="74" r="5" fill="oklch(0.88 0.17 110)" />
      <path
        d="M162 88q6 6 12 0"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  road: (
    <>
      <rect width="288" height="162" fill="oklch(0.88 0.07 220)" />
      <circle cx="84" cy="58" r="24" fill="oklch(0.8 0.16 60)" />
      <path
        d="M0 92l70-34 54 26 60-44 104 52v70H0z"
        fill="oklch(0.55 0.1 180)"
      />
      <path d="M0 108h288v54H0z" fill="oklch(0.4 0.08 180)" />
      <path d="M132 108h20l54 54H84z" fill="oklch(0.22 0.02 180)" />
      <path d="M141 116h3l2 12h-7zM138 136h9l3 18h-15z" fill="#ffffff" />
    </>
  ),
  code: (
    <>
      <rect width="288" height="162" fill="oklch(0.95 0.012 160)" />
      <rect
        x="24"
        y="26"
        width="58"
        height="58"
        rx="14"
        fill="oklch(0.2 0.03 160)"
      />
      <path
        d="M38 52a15 15 0 0030 0"
        fill="none"
        stroke="#58ffab"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect
        x="100"
        y="34"
        width="120"
        height="9"
        rx="4.5"
        fill="oklch(0.3 0.02 160)"
      />
      <path
        d="M104 58h78M28 108h212M28 126h162"
        stroke="oklch(0.8 0.02 160)"
        strokeWidth="9"
        strokeLinecap="round"
      />
    </>
  ),
  post: (
    <>
      <rect width="288" height="162" fill="oklch(0.27 0.05 235)" />
      <circle cx="50" cy="48" r="20" fill="oklch(0.8 0.13 235)" />
      <rect x="82" y="34" width="96" height="10" rx="5" fill="#ffffff" />
      <rect
        x="82"
        y="52"
        width="60"
        height="8"
        rx="4"
        fill="oklch(0.6 0.05 235)"
      />
      <path
        d="M34 92h212M34 110h188M34 128h122"
        stroke="oklch(0.85 0.02 235)"
        strokeWidth="9"
        strokeLinecap="round"
      />
    </>
  ),
}

export function SampleArt({ name }: { name: SampleArtName }) {
  return (
    <svg viewBox="0 0 288 162" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {ARTWORK[name]}
    </svg>
  )
}
