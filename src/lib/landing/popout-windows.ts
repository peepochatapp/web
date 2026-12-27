export type PopoutWindow = {
  login: string
  x: number
  y: number
}

const FIRST_POSITION = { x: 24, y: 14 }
const CASCADE_STEP = { x: 4, y: 7 }

export function openPopout(
  windows: readonly PopoutWindow[],
  login: string
): PopoutWindow[] {
  if (windows.some((entry) => entry.login === login)) {
    return raisePopout(windows, login)
  }
  let position = FIRST_POSITION
  while (
    windows.some((entry) => entry.x === position.x && entry.y === position.y)
  ) {
    position = {
      x: position.x + CASCADE_STEP.x,
      y: position.y + CASCADE_STEP.y,
    }
  }
  return [...windows, { login, ...position }]
}

export function raisePopout(
  windows: readonly PopoutWindow[],
  login: string
): PopoutWindow[] {
  return [
    ...windows.filter((entry) => entry.login !== login),
    ...windows.filter((entry) => entry.login === login),
  ]
}

export function movePopout(
  windows: readonly PopoutWindow[],
  login: string,
  position: { x: number; y: number },
  limit: { x: number; y: number }
): PopoutWindow[] {
  const clamp = (value: number, max: number) =>
    Math.min(Math.max(value, 0), Math.max(max, 0))

  return windows.map((entry) =>
    entry.login === login
      ? {
          login,
          x: clamp(position.x, limit.x),
          y: clamp(position.y, limit.y),
        }
      : entry
  )
}
