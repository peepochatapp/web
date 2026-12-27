import { describe, expect, test } from "bun:test"

import {
  FINISHED_WATCH_STATES,
  FIRST_STREAM,
  LANDING_STREAMS,
  openStream,
  SECOND_STREAM,
  SINGLE_STREAM_STATE,
  THIRD_STREAM,
} from "@/lib/landing/landing-streams"
import { getSplitGeometry } from "@/lib/landing/split-geometry"
import { watchReducer } from "@/lib/player/watch-state"

describe("landing streams", () => {
  test("starts from a single stream with its own chat", () => {
    expect(getSplitGeometry(SINGLE_STREAM_STATE.layout!).panes).toEqual([
      {
        channel: FIRST_STREAM,
        rect: { left: 0, top: 0, width: 100, height: 100 },
      },
    ])
    expect(SINGLE_STREAM_STATE.chatLogin).toBe(FIRST_STREAM)
  })

  test("arranges one big stream next to two stacked ones", () => {
    const panes = getSplitGeometry(FINISHED_WATCH_STATES.multi.layout!).panes
    expect(panes.map((pane) => pane.channel)).toEqual([
      FIRST_STREAM,
      SECOND_STREAM,
      THIRD_STREAM,
    ])
    expect(panes[0]!.rect).toEqual({ left: 0, top: 0, width: 62, height: 100 })
    expect(panes[1]!.rect.left).toBe(62)
    expect(panes[2]!.rect.left).toBe(62)
    expect(panes[2]!.rect.top).toBe(50)
  })

  test("every stream can be opened by its key", () => {
    const logins = Object.keys(LANDING_STREAMS)
    const state = logins
      .map((login) => openStream(login))
      .reduce(watchReducer, SINGLE_STREAM_STATE)
    expect(
      getSplitGeometry(state.layout!)
        .panes.map((pane) => pane.channel)
        .sort()
    ).toEqual([...logins].sort())
  })

  test("sidebar mode keeps every stream open and focuses one", () => {
    const state = FINISHED_WATCH_STATES.sidebar
    expect(state.instances).toHaveLength(3)
    expect(state.focusedLogin).toBe(FIRST_STREAM)
  })

  test("classic mode replaces the stream that was open", () => {
    const state = FINISHED_WATCH_STATES.classic
    expect(state.instances.map((entry) => entry.login)).toEqual([SECOND_STREAM])
    expect(state.focusedLogin).toBe(SECOND_STREAM)
  })
})
