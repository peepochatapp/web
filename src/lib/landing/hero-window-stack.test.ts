import { describe, expect, test } from "bun:test"

import {
  INITIAL_HERO_STACK,
  raiseHeroWindow,
} from "@/lib/landing/hero-window-stack"

describe("hero window stack", () => {
  test("raising a window keeps the others in order", () => {
    expect(raiseHeroWindow(INITIAL_HERO_STACK, "emote")).toEqual([
      "main",
      "user",
      "emote",
    ])
    expect(raiseHeroWindow(INITIAL_HERO_STACK, "main")).toEqual([
      "emote",
      "user",
      "main",
    ])
  })

  test("raising the front window changes nothing", () => {
    expect(raiseHeroWindow(INITIAL_HERO_STACK, "user")).toBe(INITIAL_HERO_STACK)
  })
})
