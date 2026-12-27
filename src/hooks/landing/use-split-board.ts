import * as React from "react"

import {
  clampAdjacentSplitSizes,
  type ChatSplitLayoutNode,
  type SplitLayoutEdge,
} from "@/lib/chat/layout/split-layout"
import {
  getDividerSizes,
  getSplitDropTarget,
  getSplitGeometry,
  type SplitDividerGeometry,
  type SplitDropTarget,
} from "@/lib/landing/split-geometry"

const MIN_PANE_SIZE = 18

export type SplitBoardDrag = {
  login: string
  x: number
  y: number
  target: SplitDropTarget | null
}

export function getDividerKey(
  divider: Pick<SplitDividerGeometry, "path" | "index">
) {
  return `${divider.path.join(".")}:${divider.index}`
}

export function useSplitBoard({
  layoutRef,
  onMove,
  onResize,
}: {
  layoutRef: React.RefObject<ChatSplitLayoutNode>
  onMove: (source: string, target: string, edge: SplitLayoutEdge) => void
  onResize: (path: number[], sizes: number[]) => void
}) {
  const boardRef = React.useRef<HTMLDivElement>(null)
  const [animated, setAnimated] = React.useState(true)
  const [activeDivider, setActiveDivider] = React.useState<string | null>(null)
  const [drag, setDrag] = React.useState<SplitBoardDrag | null>(null)

  const resize = (key: string, position: number) => {
    const divider = getSplitGeometry(layoutRef.current).dividers.find(
      (entry) => getDividerKey(entry) === key
    )
    if (!divider) {
      return
    }
    setAnimated(false)
    onResize(
      divider.path,
      clampAdjacentSplitSizes(
        getDividerSizes(divider, position),
        divider.index,
        MIN_PANE_SIZE
      )
    )
  }

  const trackDrag = (login: string, x: number, y: number) => {
    const board = boardRef.current
    if (!board) {
      return null
    }
    const target = getSplitDropTarget(
      getSplitGeometry(layoutRef.current).panes,
      login,
      { x: (x / board.offsetWidth) * 100, y: (y / board.offsetHeight) * 100 }
    )
    setDrag({ login, x, y, target })
    return target
  }

  const finishDrag = (login: string, target: SplitDropTarget | null) => {
    setDrag(null)
    if (target) {
      setAnimated(true)
      onMove(login, target.channel, target.edge)
    }
  }

  return {
    boardRef,
    animated,
    setAnimated,
    activeDivider,
    setActiveDivider,
    drag,
    trackDrag,
    finishDrag,
    resize,
  }
}

export type SplitBoardControls = ReturnType<typeof useSplitBoard>
