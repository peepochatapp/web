import { describe, expect, test } from "bun:test"

import type { ChatSplitLayoutNode } from "@/lib/chat/layout/split-layout"
import {
  getDividerSizes,
  getSplitDropTarget,
  getSplitGeometry,
} from "@/lib/landing/split-geometry"

const pane = (channel: string): ChatSplitLayoutNode => ({
  type: "pane",
  channel,
})

const LAYOUT: ChatSplitLayoutNode = {
  type: "split",
  direction: "row",
  children: [
    { node: pane("a"), size: 60 },
    {
      node: {
        type: "split",
        direction: "column",
        children: [
          { node: pane("b"), size: 25 },
          { node: pane("c"), size: 75 },
        ],
      },
      size: 40,
    },
  ],
}

describe("getSplitGeometry", () => {
  test("lays nested panes out in percentages", () => {
    const { panes } = getSplitGeometry(LAYOUT)
    expect(panes).toEqual([
      { channel: "a", rect: { left: 0, top: 0, width: 60, height: 100 } },
      { channel: "b", rect: { left: 60, top: 0, width: 40, height: 25 } },
      { channel: "c", rect: { left: 60, top: 25, width: 40, height: 75 } },
    ])
  })

  test("places a divider between each pair of children", () => {
    const { dividers } = getSplitGeometry(LAYOUT)
    expect(
      dividers.map(({ path, direction, position }) => ({
        path,
        direction,
        position,
      }))
    ).toEqual([
      { path: [], direction: "row", position: 60 },
      { path: [1], direction: "column", position: 25 },
    ])
  })
})

describe("getDividerSizes", () => {
  test("converts a position on the stage into child sizes", () => {
    const { dividers } = getSplitGeometry(LAYOUT)
    expect(getDividerSizes(dividers[0]!, 45)).toEqual([45, 55])
    expect(getDividerSizes(dividers[1]!, 50)).toEqual([50, 50])
  })
})

describe("getSplitDropTarget", () => {
  const { panes } = getSplitGeometry(LAYOUT)

  test("resolves the nearest edge and the half it covers", () => {
    expect(getSplitDropTarget(panes, "b", { x: 55, y: 50 })).toEqual({
      channel: "a",
      edge: "right",
      zone: { left: 30, top: 0, width: 30, height: 100 },
    })
    expect(getSplitDropTarget(panes, "a", { x: 80, y: 98 })).toEqual({
      channel: "c",
      edge: "bottom",
      zone: { left: 60, top: 62.5, width: 40, height: 37.5 },
    })
  })

  test("ignores the dragged pane and points outside the layout", () => {
    expect(getSplitDropTarget(panes, "a", { x: 10, y: 50 })).toBeNull()
    expect(getSplitDropTarget(panes, "a", { x: 120, y: 50 })).toBeNull()
  })
})
