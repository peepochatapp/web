export type DemoPoint = { x: number; y: number }

type DemoAnchor = { x?: number; y?: number }

type DemoMoveOptions = {
  duration?: number
  anchor?: DemoAnchor
  onMove?: (point: DemoPoint, progress: number) => void
}

export type DemoScript = (demo: DemoRun) => Promise<void>

const MAX_FRAME_MS = 64
const PRESS_MS = 140

class DemoStoppedError extends Error {}

export function easeInOut(progress: number) {
  return progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
}

export function getStagePoint(
  stage: HTMLElement,
  element: HTMLElement,
  anchor: DemoAnchor = {}
): DemoPoint {
  let x = element.offsetWidth * (anchor.x ?? 0.5)
  let y = element.offsetHeight * (anchor.y ?? 0.5)
  let current: HTMLElement | null = element

  while (current && current !== stage) {
    const parent: Element | null = current.offsetParent
    x += current.offsetLeft
    y += current.offsetTop
    if (!(parent instanceof HTMLElement)) {
      break
    }
    if (parent !== stage) {
      x += parent.clientLeft - parent.scrollLeft
      y += parent.clientTop - parent.scrollTop
    }
    current = parent
  }

  return { x, y }
}

export class DemoRun {
  private readonly player: DemoPlayer
  private readonly userInitiated: boolean
  private task: {
    remaining: number
    duration: number
    onFrame?: (progress: number) => void
    resolve: () => void
    reject: (reason: DemoStoppedError) => void
  } | null = null
  private frame = 0
  private lastFrameAt = 0
  private stopped = false

  constructor(player: DemoPlayer, userInitiated: boolean) {
    this.player = player
    this.userInitiated = userInitiated
  }

  get instant() {
    return this.player.instant
  }

  get stage() {
    return this.player.stage
  }

  animate(duration: number, onFrame?: (progress: number) => void) {
    if (this.stopped) {
      return Promise.reject(new DemoStoppedError())
    }
    if (this.instant) {
      onFrame?.(1)
      return Promise.resolve()
    }

    return new Promise<void>((resolve, reject) => {
      this.task = { remaining: duration, duration, onFrame, resolve, reject }
      this.resume()
    })
  }

  sleep(duration: number) {
    return this.animate(duration)
  }

  async type(text: string, onText: (value: string) => void, characterMs = 62) {
    for (let length = 1; length <= text.length; length += 1) {
      onText(text.slice(0, length))
      await this.sleep(characterMs)
    }
  }

  async moveTo(
    target: HTMLElement | DemoPoint | null,
    { duration = 750, anchor, onMove }: DemoMoveOptions = {}
  ) {
    if (!target) {
      return
    }

    const to =
      target instanceof HTMLElement
        ? getStagePoint(this.stage, target, anchor)
        : target
    const from = this.player.showCursor()
    await this.animate(duration, (progress) => {
      const eased = easeInOut(progress)
      const point = {
        x: from.x + (to.x - from.x) * eased,
        y: from.y + (to.y - from.y) * eased,
      }
      this.player.placeCursor(point)
      onMove?.(point, eased)
    })
  }

  async press() {
    this.player.setCursorPressed(true)
    await this.sleep(PRESS_MS)
    this.player.setCursorPressed(false)
  }

  hideCursor() {
    this.player.hideCursor()
  }

  resume() {
    if (this.task && this.frame === 0 && this.canAdvance()) {
      this.lastFrameAt = 0
      this.frame = requestAnimationFrame(this.tick)
    }
  }

  stop() {
    this.stopped = true
    cancelAnimationFrame(this.frame)
    this.frame = 0
    const task = this.task
    this.task = null
    task?.reject(new DemoStoppedError())
  }

  private canAdvance() {
    return this.player.canAdvance(this.userInitiated)
  }

  private readonly tick = (now: number) => {
    this.frame = 0
    const task = this.task
    if (!task || !this.canAdvance()) {
      return
    }

    const elapsed =
      this.lastFrameAt === 0
        ? 0
        : Math.min(now - this.lastFrameAt, MAX_FRAME_MS)
    this.lastFrameAt = now
    task.remaining -= elapsed
    task.onFrame?.(Math.min(1, Math.max(0, 1 - task.remaining / task.duration)))

    if (task.remaining <= 0) {
      this.task = null
      task.resolve()
      return
    }

    this.frame = requestAnimationFrame(this.tick)
  }
}

export class DemoPlayer {
  readonly stage: HTMLElement
  readonly instant: boolean
  private readonly cursor: HTMLElement | null
  private cursorPoint: DemoPoint | null = null
  private run: DemoRun | null = null
  private visible = false
  private paused = false

  constructor(
    stage: HTMLElement,
    cursor: HTMLElement | null,
    { instant = false }: { instant?: boolean } = {}
  ) {
    this.stage = stage
    this.cursor = cursor
    this.instant = instant
  }

  loop(script: DemoScript) {
    if (this.instant) {
      return
    }
    const run = this.begin(false)
    void this.settle(async () => {
      while (this.run === run) {
        await script(run)
        await run.sleep(16)
      }
    })
  }

  play(script: DemoScript) {
    const run = this.begin(true)
    return this.settle(() => script(run))
  }

  stop() {
    this.run?.stop()
    this.run = null
    this.hideCursor()
    this.setCursorPressed(false)
  }

  setVisible(visible: boolean) {
    this.visible = visible
    this.run?.resume()
  }

  setPaused(paused: boolean) {
    this.paused = paused
    this.run?.resume()
  }

  canAdvance(userInitiated: boolean) {
    return userInitiated || (this.visible && !this.paused)
  }

  showCursor(): DemoPoint {
    if (!this.cursorPoint) {
      this.placeCursor({
        x: this.stage.offsetWidth * 0.6,
        y: this.stage.offsetHeight * 0.7,
      })
    }
    this.cursor?.setAttribute("data-visible", "")
    return this.cursorPoint ?? { x: 0, y: 0 }
  }

  placeCursor(point: DemoPoint) {
    this.cursorPoint = point
    if (this.cursor) {
      this.cursor.style.transform = `translate3d(${point.x}px, ${point.y}px, var(--mock-cursor-depth))`
    }
  }

  setCursorPressed(pressed: boolean) {
    this.cursor?.toggleAttribute("data-pressed", pressed)
  }

  hideCursor() {
    this.cursor?.removeAttribute("data-visible")
  }

  private begin(userInitiated: boolean) {
    this.stop()
    const run = new DemoRun(this, userInitiated)
    this.run = run
    return run
  }

  private async settle(play: () => Promise<void>) {
    try {
      await play()
      return true
    } catch (error) {
      if (!(error instanceof DemoStoppedError)) {
        throw error
      }
      return false
    }
  }
}
