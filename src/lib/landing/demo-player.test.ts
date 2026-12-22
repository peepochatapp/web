import { afterEach, beforeEach, describe, expect, test } from "bun:test"

import { DemoPlayer } from "@/lib/landing/demo-player"

const originalRequest = globalThis.requestAnimationFrame
const originalCancel = globalThis.cancelAnimationFrame

let frames = new Map<number, FrameRequestCallback>()
let nextFrame = 1
let now = 1000

async function advance(ms: number) {
  for (let elapsed = 0; elapsed < ms; elapsed += 16) {
    now += 16
    const pending = [...frames.values()]
    frames.clear()
    pending.forEach((callback) => callback(now))
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  }
}

function createPlayer(options?: { instant?: boolean }) {
  const player = new DemoPlayer(
    document.createElement("div"),
    document.createElement("div"),
    options
  )
  player.setVisible(true)
  return player
}

beforeEach(() => {
  frames = new Map()
  nextFrame = 1
  now = 1000
  globalThis.requestAnimationFrame = ((callback: FrameRequestCallback) => {
    frames.set(nextFrame, callback)
    return nextFrame++
  }) as typeof requestAnimationFrame
  globalThis.cancelAnimationFrame = ((id: number) => {
    frames.delete(id)
  }) as typeof cancelAnimationFrame
})

afterEach(() => {
  globalThis.requestAnimationFrame = originalRequest
  globalThis.cancelAnimationFrame = originalCancel
})

describe("DemoPlayer", () => {
  test("loops a script while its stage is visible", async () => {
    const player = createPlayer()
    let runs = 0
    player.loop(async (demo) => {
      await demo.sleep(100)
      runs += 1
    })

    await advance(1000)
    expect(runs).toBeGreaterThan(3)
    player.stop()
  })

  test("freezes while paused or off screen and then resumes", async () => {
    const player = createPlayer()
    let finished = false
    player.loop(async (demo) => {
      await demo.sleep(200)
      finished = true
    })

    await advance(64)
    player.setPaused(true)
    await advance(1000)
    expect(finished).toBe(false)
    expect(frames.size).toBe(0)

    player.setPaused(false)
    player.setVisible(false)
    await advance(1000)
    expect(finished).toBe(false)

    player.setVisible(true)
    await advance(400)
    expect(finished).toBe(true)
    player.stop()
  })

  test("a stopped script never reaches its next step", async () => {
    const player = createPlayer()
    const steps: string[] = []
    player.loop(async (demo) => {
      steps.push("start")
      await demo.sleep(100)
      steps.push("end")
    })

    await advance(32)
    player.stop()
    await advance(1000)
    expect(steps).toEqual(["start"])
    expect(frames.size).toBe(0)
  })

  test("playing a script replaces the loop and ignores the pause", async () => {
    const player = createPlayer()
    player.loop((demo) => demo.sleep(100))
    player.setPaused(true)

    let progress = 0
    const played = player.play((demo) =>
      demo.animate(100, (value) => {
        progress = value
      })
    )
    await advance(400)
    expect(progress).toBe(1)
    expect(await played).toBe(true)
  })

  test("reports when a played script is interrupted", async () => {
    const player = createPlayer()
    const played = player.play((demo) => demo.sleep(500))
    player.stop()
    expect(await played).toBe(false)
  })

  test("skips straight to the result with reduced motion", async () => {
    const player = createPlayer({ instant: true })
    let looped = false
    player.loop(async () => {
      looped = true
    })
    expect(looped).toBe(false)

    const typed: string[] = []
    await player.play(async (demo) => {
      await demo.type("ok", (value) => typed.push(value))
    })
    expect(typed.at(-1)).toBe("ok")
    expect(frames.size).toBe(0)
  })
})
