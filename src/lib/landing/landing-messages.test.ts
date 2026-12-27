import { describe, expect, test } from "bun:test"

import { LANDING_CHATTERS } from "@/lib/landing/landing-chat"
import { SEARCH_LOG, toTwitchMessage } from "@/lib/landing/landing-messages"
import {
  matchChatSearchEntry,
  parseChatSearchQuery,
} from "@/lib/search/chat-search"

const ENTRY = { text: "hello", time: "21:00" }

describe("toTwitchMessage", () => {
  test("uses the chatter's badges unless the message has its own", () => {
    const chatter = LANDING_CHATTERS.dhinkha
    const usual = toTwitchMessage("a", { ...ENTRY, chatter })
    const elsewhere = toTwitchMessage("b", {
      ...ENTRY,
      chatter,
      badges: ["vip"],
    })

    expect(usual.flags.isModerator).toBe(true)
    expect(elsewhere.flags.isModerator).toBe(false)
    expect(elsewhere.flags.isVip).toBe(true)
    expect(elsewhere.badges.map((badge) => badge.set)).toEqual(["vip"])
  })

  test("role searches only find messages showing that badge", () => {
    const query = parseChatSearchQuery("in:* role:mod ")
    const results = SEARCH_LOG.map((entry, index) =>
      toTwitchMessage(`${index}`, entry)
    ).filter((message) =>
      matchChatSearchEntry({ kind: "chat", message }, query)
    )

    expect(results.length).toBeGreaterThan(1)
    for (const message of results) {
      expect(message.badges.map((badge) => badge.set)).toContain("moderator")
    }
  })
})
