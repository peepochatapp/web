import type { LandingBadgeName } from "@/lib/landing/landing-badges"
import { LANDING_CHANNELS } from "@/lib/landing/landing-channels"
import { LANDING_EMOTES } from "@/lib/landing/landing-emotes"

export type LandingChatter = {
  name: string
  color: string
  avatarUrl?: string
  badges?: readonly LandingBadgeName[]
}

export type LandingChatTemplate = {
  chatter: LandingChatter
  badges?: readonly LandingBadgeName[]
  text: string
  links?: readonly string[]
  linksFirst?: boolean
}

export type LandingChatMessage = LandingChatTemplate & {
  id: string
  sequence: number
  time: string
}

export const LANDING_CHATTERS = {
  jane: { name: "JaneDoe21", color: "#58ffab", badges: ["subscriber"] },
  dhinkha: {
    name: LANDING_CHANNELS.dhinkha.displayName,
    color: "#f4a261",
    avatarUrl: LANDING_CHANNELS.dhinkha.profileImageUrl,
    badges: ["moderator", "subscriber"],
  },
  toastercat: {
    name: LANDING_CHANNELS.toastercat.displayName,
    color: "#56cfe1",
    avatarUrl: LANDING_CHANNELS.toastercat.profileImageUrl,
    badges: ["vip", "subscriber"],
  },
  xrayc4: {
    name: LANDING_CHANNELS.xrayc4.displayName,
    color: "#a99cff",
    avatarUrl: LANDING_CHANNELS.xrayc4.profileImageUrl,
    badges: ["vip"],
  },
  sadTacos: {
    name: "SadTacos",
    color: "#56cfe1",
    avatarUrl: LANDING_EMOTES.Sadge.url,
    badges: ["subscriber"],
  },
  mikuDayo: {
    name: "MikuDayo01",
    color: "#ffb703",
    avatarUrl: LANDING_EMOTES.MikuStare.url,
    badges: ["subscriber", "premium"],
  },
  tuxedo: {
    name: "SirClapsalot",
    color: "#ff8a6b",
    avatarUrl: LANDING_EMOTES.Jackass.url,
    badges: ["subscriber"],
  },
  realviewer: { name: "Realviewer67", color: "#ff6b9d" },
  catgoes: { name: "catgoesMEOW", color: "#8ab4ff" },
  fortnite: { name: "F0RTNITE_BAWLS", color: "#c77dff", badges: ["turbo"] },
  happyTacos: { name: "HappyTacos", color: "#f4a261", badges: ["subscriber"] },
  rules: { name: "34_rules", color: "#ffd166" },
  joemama: { name: "joemama", color: "#7fd97f" },
  clipd: { name: "clipdNshipd", color: "#ff8a6b", badges: ["subscriber"] },
  chillGuy: { name: "JustAChill_guy", color: "#ff8fab", badges: ["premium"] },
  howDoI: { name: "how_do_i_exist9", color: "#a8dadc" },
  nefer: { name: "queen_nefer", color: "#7fd97f", badges: ["subscriber"] },
  trackpad: { name: "Trackpadgamer0", color: "#ffd166", badges: ["vip"] },
  jenshin: { name: "jenshinimpacccc", color: "#c77dff", badges: ["moderator"] },
  lurker: { name: "lurker1_01", color: "#a8dadc" },
  giftMe: { name: "GiftMe", color: "#ff6b9d" },
  holesome: {
    name: "holesome_chatter",
    color: "#ffb703",
    badges: ["subscriber", "premium"],
  },
  uwu: { name: "uwu2cute", color: "#a99cff", badges: ["premium"] },
} as const satisfies Record<string, LandingChatter>

const C = LANDING_CHATTERS

export const LEFT_CHAT_POOL: readonly LandingChatTemplate[] = [
  { chatter: C.realviewer, text: "this guy thinks he's SOOOO funny Jackass" },
  { chatter: C.catgoes, text: "om bro genuinely who asked" },
  { chatter: C.fortnite, text: "widepeepoHappy awww so wholesome" },
  { chatter: C.happyTacos, text: "im nothing like that depressedtacos guy" },
  { chatter: C.sadTacos, text: "i hate that happytacos guy Sadge" },
  { chatter: C.rules, text: "KEKW KEKW KEKW KEKW KEKW" },
  { chatter: C.joemama, text: "any mods? MikuStare" },
  { chatter: C.clipd, text: "CLIP IT KEKW" },
  { chatter: C.chillGuy, text: "catJAM yo this beat goes hard ngl" },
  {
    chatter: C.howDoI,
    text: "how do I add a second channel? no like really im really dumb how",
  },
  {
    chatter: C.mikuDayo,
    text: "MikuStare I LOVE HATSUNE MIKU!!!!! MikuStare",
  },
]

export const RIGHT_CHAT_POOL: readonly LandingChatTemplate[] = [
  { chatter: C.nefer, text: "NEFER MY QUEENNNN omggggg" },
  { chatter: C.trackpad, text: "om you use a mouse there aint no way" },
  { chatter: C.clipd, text: "yep. clipped and shipped here too KEKW" },
  { chatter: C.realviewer, text: "wait i can see both chats now?! jakeS" },
  { chatter: C.jenshin, text: "om someone clip that" },
  { chatter: C.lurker, text: "yea still here" },
  { chatter: C.giftMe, text: "can i get a gifted sub pls? ewphop" },
  { chatter: C.holesome, text: "widepeepoHappy" },
  { chatter: C.uwu, text: "bro add another split then ig MikuStare" },
]

export function getLandingBadges({
  chatter,
  badges,
}: Pick<LandingChatTemplate, "chatter" | "badges">) {
  return badges ?? chatter.badges ?? []
}

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
})

export function formatChatTime(date: Date) {
  return timeFormatter.format(date)
}

export function rotatePool<T>(pool: readonly T[], offset: number): T[] {
  const start = offset % pool.length
  return [...pool.slice(start), ...pool.slice(0, start)]
}
