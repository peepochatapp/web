import * as React from "react"

import { useLandingMotion } from "@/hooks/landing/landing-motion"
import {
  formatChatTime,
  type LandingChatMessage,
  type LandingChatTemplate,
} from "@/lib/landing/landing-chat"

const MAX_MESSAGES = 24
const SEED_GAP_MS = 9000

function createMessage(
  feedId: string,
  sequence: number,
  template: LandingChatTemplate,
  date: Date
): LandingChatMessage {
  return {
    ...template,
    id: `${feedId}-${sequence}`,
    sequence,
    time: formatChatTime(date),
  }
}

function createSeed(id: string, seed: readonly LandingChatTemplate[]) {
  const now = Date.now()
  return seed.map((template, index) =>
    createMessage(
      id,
      index,
      template,
      new Date(now - (seed.length - index) * SEED_GAP_MS)
    )
  )
}

export function useChatFeed({
  id,
  seed,
  pool,
  intervalMs = 2600,
  active,
}: {
  id: string
  seed: readonly LandingChatTemplate[]
  pool?: readonly LandingChatTemplate[]
  intervalMs?: number
  active: boolean
}) {
  const { paused, reducedMotion } = useLandingMotion()
  const seedCount = seed.length
  const [messages, setMessages] = React.useState<LandingChatMessage[]>(() =>
    createSeed(id, seed)
  )
  const sequenceRef = React.useRef(seedCount)
  const poolIndexRef = React.useRef(0)

  const post = React.useCallback(
    (template: LandingChatTemplate) => {
      const message = createMessage(
        id,
        sequenceRef.current,
        template,
        new Date()
      )
      sequenceRef.current += 1
      setMessages((current) => [...current, message].slice(-MAX_MESSAGES))
      return message.id
    },
    [id]
  )

  const reset = React.useCallback(() => {
    sequenceRef.current = seedCount
    poolIndexRef.current = 0
    setMessages(createSeed(id, seed))
  }, [id, seed, seedCount])

  const running = active && !paused && !reducedMotion && pool !== undefined

  React.useEffect(() => {
    if (!running || pool.length === 0) {
      return
    }

    const timer = window.setInterval(() => {
      if (document.hidden) {
        return
      }
      post(pool[poolIndexRef.current % pool.length]!)
      poolIndexRef.current += 1
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [intervalMs, pool, post, running])

  const isNew = React.useCallback(
    (message: LandingChatMessage) => message.sequence >= seedCount,
    [seedCount]
  )

  return { messages, post, reset, isNew }
}
