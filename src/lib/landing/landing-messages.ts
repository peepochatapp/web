import type { LandingBadgeName } from "@/lib/landing/landing-badges"
import {
  getLandingBadges,
  LANDING_CHATTERS,
  type LandingChatMessage,
  type LandingChatter,
} from "@/lib/landing/landing-chat"
import type { TwitchChatMessage, TwitchEmote } from "@/lib/twitch/chat/chat"
import { findLandingEmote } from "@/lib/landing/landing-emotes"

type LandingLogEntry = {
  chatter: LandingChatter
  channel: string
  time: string
  text: string
  badges?: readonly LandingBadgeName[]
}

const C = LANDING_CHATTERS

export const SEARCH_LOG: readonly LandingLogEntry[] = [
  {
    chatter: C.dhinkha,
    channel: "rcwowo",
    time: "21:03",
    text: "the boss fight is starting! catJAM",
  },
  {
    chatter: C.realviewer,
    channel: "rcwowo",
    time: "21:05",
    text: "wait that boss has three phases??",
  },
  {
    chatter: C.sadTacos,
    channel: "toastercat_",
    time: "21:08",
    text: "i left for one boss and missed everything Sadge",
  },
  {
    chatter: C.clipd,
    channel: "rcwowo",
    time: "21:09",
    text: "clipped it https://clips.twitch.tv/SleepyBoss",
  },
  {
    chatter: C.lurker,
    channel: "dhinkha",
    time: "21:11",
    text: "this run is going so well",
  },
  {
    chatter: C.dhinkha,
    channel: "toastercat_",
    time: "21:12",
    text: "full run is up https://youtube.com/watch?v=k3Vq",
    badges: ["vip"],
  },
  {
    chatter: C.dhinkha,
    channel: "rcwowo",
    time: "21:14",
    text: "ok that boss was actually hard Sadge",
  },
  {
    chatter: C.xrayc4,
    channel: "rcwowo",
    time: "21:15",
    text: "boss clip of the year KEKW",
  },
  {
    chatter: C.joemama,
    channel: "toastercat_",
    time: "21:17",
    text: "slow mode is off again, behave",
    badges: ["moderator"],
  },
  {
    chatter: C.catgoes,
    channel: "dhinkha",
    time: "21:19",
    text: "is this the last dungeon?",
  },
]

export const SEARCH_CHANNELS = [
  { login: "rcwowo", displayName: "rcwOwO" },
  { login: "dhinkha", displayName: "Dhinkha" },
  { login: "toastercat_", displayName: "toastercat_" },
  { login: "xrayc4", displayName: "XRayC4" },
]

export function toDisplayMessage(
  id: string,
  sequence: number,
  entry: Omit<LandingLogEntry, "channel">
): LandingChatMessage {
  return { id, sequence, ...entry }
}

export function toTwitchMessage(
  id: string,
  entry: Omit<LandingLogEntry, "channel"> & { channel?: string }
): TwitchChatMessage {
  const badges = getLandingBadges(entry)
  const emotes = [...entry.text.matchAll(/\S+/g)].flatMap(
    (match): TwitchEmote[] => {
      const emote = findLandingEmote(match[0])
      return emote
        ? [
            {
              id: emote.name,
              code: emote.name,
              provider: emote.provider,
              imageUrl: emote.url,
              start: match.index,
              end: match.index + emote.name.length,
            },
          ]
        : []
    }
  )

  return {
    id,
    channel: entry.channel ?? "rcwowo",
    roomId: null,
    sourceRoomId: null,
    userId: null,
    userName: entry.chatter.name.toLowerCase(),
    displayName: entry.chatter.name,
    text: entry.text,
    color: entry.chatter.color,
    receivedAt: `2026-01-01T${entry.time}:00.000Z`,
    badges: badges.map((set) => ({ set, version: "1" })),
    badgeInfo: [],
    emotes,
    gifs: [],
    reply: null,
    bits: null,
    deletedAt: null,
    flags: {
      isBroadcaster: false,
      isModerator: badges.includes("moderator"),
      isSubscriber: badges.includes("subscriber"),
      isVip: badges.includes("vip"),
      isFirst: false,
      isAction: false,
    },
  }
}
