import type {
  ChatSplitLayoutNode,
  SplitLayoutDirection,
  SplitLayoutEdge,
} from "@/lib/chat/layout/split-layout"

export type PercentRect = {
  left: number
  top: number
  width: number
  height: number
}

export type SplitPaneGeometry = { channel: string; rect: PercentRect }

export type SplitDividerGeometry = {
  path: number[]
  index: number
  direction: SplitLayoutDirection
  sizes: number[]
  bounds: PercentRect
  position: number
}

export type SplitGeometry = {
  panes: SplitPaneGeometry[]
  dividers: SplitDividerGeometry[]
}

const FULL_RECT: PercentRect = { left: 0, top: 0, width: 100, height: 100 }

export function getSplitGeometry(layout: ChatSplitLayoutNode): SplitGeometry {
  const geometry: SplitGeometry = { panes: [], dividers: [] }

  const visit = (
    node: ChatSplitLayoutNode,
    rect: PercentRect,
    path: number[]
  ) => {
    if (node.type === "pane") {
      geometry.panes.push({ channel: node.channel, rect })
      return
    }

    const horizontal = node.direction === "row"
    const sizes = node.children.map((entry) => entry.size)
    let consumed = 0

    node.children.forEach((entry, index) => {
      const childRect: PercentRect = horizontal
        ? {
            ...rect,
            left: rect.left + (rect.width * consumed) / 100,
            width: (rect.width * entry.size) / 100,
          }
        : {
            ...rect,
            top: rect.top + (rect.height * consumed) / 100,
            height: (rect.height * entry.size) / 100,
          }

      visit(entry.node, childRect, [...path, index])
      consumed += entry.size

      if (index < node.children.length - 1) {
        geometry.dividers.push({
          path,
          index,
          direction: node.direction,
          sizes,
          bounds: rect,
          position: horizontal
            ? childRect.left + childRect.width
            : childRect.top + childRect.height,
        })
      }
    })
  }

  visit(layout, FULL_RECT, [])
  return geometry
}

export function getDividerSizes(
  divider: SplitDividerGeometry,
  position: number
): number[] {
  const { bounds, direction, index } = divider
  const start = direction === "row" ? bounds.left : bounds.top
  const length = direction === "row" ? bounds.width : bounds.height
  const before = divider.sizes
    .slice(0, index)
    .reduce((sum, size) => sum + size, 0)
  const pair = divider.sizes[index]! + divider.sizes[index + 1]!
  const next = ((position - start) / length) * 100 - before
  const sizes = [...divider.sizes]
  sizes[index] = next
  sizes[index + 1] = pair - next
  return sizes
}

export type SplitDropTarget = {
  channel: string
  edge: SplitLayoutEdge
  zone: PercentRect
}

export function getSplitDropTarget(
  panes: SplitPaneGeometry[],
  sourceChannel: string,
  point: { x: number; y: number }
): SplitDropTarget | null {
  const pane = panes.find(
    ({ channel, rect }) =>
      channel !== sourceChannel &&
      point.x >= rect.left &&
      point.x <= rect.left + rect.width &&
      point.y >= rect.top &&
      point.y <= rect.top + rect.height
  )
  if (!pane) {
    return null
  }

  const { rect } = pane
  const x = (point.x - rect.left) / rect.width
  const y = (point.y - rect.top) / rect.height
  const distances: [SplitLayoutEdge, number][] = [
    ["top", y],
    ["right", 1 - x],
    ["bottom", 1 - y],
    ["left", x],
  ]
  const [edge] = distances.reduce((best, entry) =>
    entry[1] < best[1] ? entry : best
  )

  const zone = { ...rect }
  if (edge === "left" || edge === "right") {
    zone.width = rect.width / 2
    zone.left += edge === "right" ? rect.width / 2 : 0
  } else {
    zone.height = rect.height / 2
    zone.top += edge === "bottom" ? rect.height / 2 : 0
  }

  return { channel: pane.channel, edge, zone }
}
