export type HeroWindowId = "emote" | "main" | "user"

export const INITIAL_HERO_STACK: readonly HeroWindowId[] = [
  "emote",
  "main",
  "user",
]

export function raiseHeroWindow(
  stack: readonly HeroWindowId[],
  id: HeroWindowId
): readonly HeroWindowId[] {
  return stack.at(-1) === id
    ? stack
    : [...stack.filter((entry) => entry !== id), id]
}
