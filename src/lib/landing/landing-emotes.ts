export type LandingEmoteProvider = "bttv" | "ffz" | "7tv"

export type LandingEmote = {
  name: string
  url: string
  stillUrl?: string
  provider: LandingEmoteProvider
}

export const LANDING_EMOTE_PROVIDERS: Record<
  LandingEmoteProvider,
  { name: string; icon: string }
> = {
  bttv: { name: "BetterTTV", icon: "/icons/bttv.svg" },
  ffz: { name: "FrankerFaceZ", icon: "/icons/ffz.svg" },
  "7tv": { name: "7TV", icon: "/icons/7tv.svg" },
}

const EMOTE_BASE = "/landing/emotes"

export const LANDING_EMOTES = {
  KEKW: {
    name: "KEKW",
    url: `${EMOTE_BASE}/KEKW.webp`,
    provider: "bttv",
  },
  MikuStare: {
    name: "MikuStare",
    url: `${EMOTE_BASE}/MikuStare.webp`,
    provider: "7tv",
  },
  jakeS: {
    name: "jakeS",
    url: `${EMOTE_BASE}/jakeS.webp`,
    stillUrl: `${EMOTE_BASE}/still/jakeS.webp`,
    provider: "ffz",
  },
  Sadge: {
    name: "Sadge",
    url: `${EMOTE_BASE}/Sadge.webp`,
    provider: "bttv",
  },
  catJAM: {
    name: "catJAM",
    url: `${EMOTE_BASE}/catJAM.webp`,
    stillUrl: `${EMOTE_BASE}/still/catJAM.webp`,
    provider: "bttv",
  },
  Jackass: {
    name: "Jackass",
    url: `${EMOTE_BASE}/Jackass.webp`,
    provider: "bttv",
  },
  widepeepoHappy: {
    name: "widepeepoHappy",
    url: `${EMOTE_BASE}/widepeepoHappy.webp`,
    provider: "ffz",
  },
  om: {
    name: "om",
    url: `${EMOTE_BASE}/om.webp`,
    stillUrl: `${EMOTE_BASE}/still/om.webp`,
    provider: "ffz",
  },
  ewphop: {
    name: "ewphop",
    url: `${EMOTE_BASE}/ewphop.webp`,
    stillUrl: `${EMOTE_BASE}/still/ewphop.webp`,
    provider: "7tv",
  },
} as const satisfies Record<string, LandingEmote>

const EMOTES_BY_NAME: ReadonlyMap<string, LandingEmote> = new Map(
  Object.values(LANDING_EMOTES).map((emote) => [emote.name, emote])
)

export function findLandingEmote(name: string) {
  return EMOTES_BY_NAME.get(name) ?? null
}
