import { describe, expect, test } from "bun:test"

import {
  movePopout,
  openPopout,
  raisePopout,
} from "@/lib/landing/popout-windows"

describe("popout windows", () => {
  const two = openPopout(openPopout([], "a"), "b")

  test("new windows cascade on top of the others", () => {
    expect(two.map((entry) => entry.login)).toEqual(["a", "b"])
    expect(two[1]!.x).toBeGreaterThan(two[0]!.x)
    expect(two[1]!.y).toBeGreaterThan(two[0]!.y)
  })

  test("opening an open window raises it without moving it", () => {
    expect(openPopout(two, "a")).toEqual([two[1]!, two[0]!])
    expect(raisePopout(two, "b")).toEqual(two)
  })

  test("a reopened window does not cover one that is still open", () => {
    const reopened = openPopout(
      two.filter((entry) => entry.login !== "a"),
      "a"
    )
    expect(reopened[1]!.x).not.toBe(reopened[0]!.x)
    expect(reopened[1]!.y).not.toBe(reopened[0]!.y)
  })

  test("windows stay inside the desktop when moved", () => {
    const limit = { x: 50, y: 30 }
    expect(movePopout(two, "a", { x: 80, y: -5 }, limit)[0]).toEqual({
      login: "a",
      x: 50,
      y: 0,
    })
    expect(movePopout(two, "a", { x: 10, y: 20 }, limit)[1]).toEqual(two[1]!)
  })
})
