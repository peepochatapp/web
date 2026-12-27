import {
  LANDING_CHANNELS,
  type LandingChannel,
} from "@/lib/landing/landing-channels"
import {
  LANDING_CHATTERS,
  LEFT_CHAT_POOL,
  rotatePool,
  type LandingChatTemplate,
} from "@/lib/landing/landing-chat"
import type { PlayerMode } from "@/lib/peepochat/peepochat-config"
import type { PopoutWindow } from "@/lib/landing/popout-windows"
import {
  EMPTY_WATCH_STATE,
  watchReducer,
  type WatchAction,
  type WatchState,
} from "@/lib/player/watch-state"

const C = LANDING_CHATTERS
const SEED_FILLER_COUNT = 7

export type LandingStream = {
  channel: LandingChannel
  gradient: { base: string; first: string; second: string }
  viewerCount: number
  chat: readonly LandingChatTemplate[]
}

export const FIRST_STREAM = "rcwlol"
export const SECOND_STREAM = "dhinkha"
export const THIRD_STREAM = "toastercat_"

export const STREAM_LOGINS: readonly string[] = [
  FIRST_STREAM,
  SECOND_STREAM,
  THIRD_STREAM,
  "xrayc4",
]

export type LandingPlayerMode = PlayerMode | "popout"

export const LANDING_STREAMS: Readonly<Record<string, LandingStream>> = {
  [FIRST_STREAM]: {
    channel: LANDING_CHANNELS.rcwlol,
    gradient: { base: "#24104f", first: "#a855f7", second: "#ec4899" },
    viewerCount: 1284,
    chat: [
      { chatter: C.realviewer, text: "he has one hit left KEKW" },
      { chatter: C.sadTacos, text: "this boss took me a week Sadge" },
      { chatter: C.catgoes, text: "om he forgot to heal again" },
      { chatter: C.mikuDayo, text: "DODGE MikuStare" },
      { chatter: C.nefer, text: "new sword goes hard" },
      { chatter: C.clipd, text: "clipping this either way" },
      { chatter: C.joemama, text: "just parry it bro Jackass" },
      { chatter: C.holesome, text: "you got this widepeepoHappy" },
      { chatter: C.howDoI, text: "wait there's a second phase?" },
      { chatter: C.rules, text: "KEKW KEKW KEKW" },
    ],
  },
  [SECOND_STREAM]: {
    channel: LANDING_CHANNELS.dhinkha,
    gradient: { base: "#5c1a2e", first: "#ff8a3d", second: "#f43f6e" },
    viewerCount: 842,
    chat: [
      { chatter: C.trackpad, text: "brakes are optional KEKW" },
      { chatter: C.jenshin, text: "this song on this road catJAM" },
      { chatter: C.chillGuy, text: "best sunset in any racing game" },
      { chatter: C.fortnite, text: "p2 with one lap left jakeS" },
      { chatter: C.giftMe, text: "can i drive next? ewphop" },
      { chatter: C.uwu, text: "you missed the shortcut MikuStare" },
      { chatter: C.lurker, text: "been here since the first lap" },
      { chatter: C.happyTacos, text: "that wall came out of nowhere om" },
      { chatter: C.tuxedo, text: "red cars are faster, it's science" },
      { chatter: C.realviewer, text: "FULL SEND" },
    ],
  },
  [THIRD_STREAM]: {
    channel: LANDING_CHANNELS.toastercat,
    gradient: { base: "#0b3a5e", first: "#22d3ee", second: "#3b82f6" },
    viewerCount: 536,
    chat: [
      { chatter: C.holesome, text: "look at him go widepeepoHappy" },
      { chatter: C.catgoes, text: "MEOW" },
      { chatter: C.howDoI, text: "is jump the only button?" },
      { chatter: C.uwu, text: "he's so small MikuStare" },
      { chatter: C.joemama, text: "catJAM catJAM catJAM" },
      { chatter: C.rules, text: "tripped on the first box KEKW" },
      { chatter: C.nefer, text: "no commentary cat run let's go" },
      { chatter: C.clipd, text: "world record pace btw" },
      { chatter: C.sadTacos, text: "my cat could never Sadge" },
    ],
  },
  xrayc4: {
    channel: LANDING_CHANNELS.xrayc4,
    gradient: { base: "#12402f", first: "#facc15", second: "#22c55e" },
    viewerCount: 317,
    chat: [
      { chatter: C.lurker, text: "blue one is worth the most" },
      { chatter: C.trackpad, text: "never dig straight down om" },
      { chatter: C.fortnite, text: "how long has he been down there" },
      { chatter: C.mikuDayo, text: "SHINY MikuStare" },
      { chatter: C.happyTacos, text: "one more rock and then bed" },
      { chatter: C.giftMe, text: "can i have a crystal pls? ewphop" },
      { chatter: C.tuxedo, text: "he said that an hour ago KEKW" },
      { chatter: C.jenshin, text: "pickaxe sounds are so good catJAM" },
      { chatter: C.chillGuy, text: "comfiest stream on the site" },
    ],
  },
}

function getStreamChatSeed(login: string): LandingChatTemplate[] {
  const index = STREAM_LOGINS.indexOf(login)
  return [
    ...rotatePool(LEFT_CHAT_POOL, index * 3).slice(0, SEED_FILLER_COUNT),
    ...LANDING_STREAMS[login]!.chat,
  ]
}

export function openStream(
  login: string,
  mode: PlayerMode = "multi"
): WatchAction {
  return { type: "open", login, mode, multiAudio: "first" }
}

export const STREAM_CHAT_SEEDS: Readonly<
  Record<string, readonly LandingChatTemplate[]>
> = Object.fromEntries(
  STREAM_LOGINS.map((login) => [login, getStreamChatSeed(login)])
)

export const SINGLE_STREAM_STATE = watchReducer(
  EMPTY_WATCH_STATE,
  openStream(FIRST_STREAM)
)

const ARRANGED_STREAMS_STATE = (
  [
    openStream(SECOND_STREAM),
    openStream(THIRD_STREAM),
    {
      type: "move",
      sourceLogin: THIRD_STREAM,
      targetLogin: SECOND_STREAM,
      edge: "bottom",
    },
    { type: "resize", path: [], sizes: [62, 38] },
  ] satisfies WatchAction[]
).reduce<WatchState>(watchReducer, SINGLE_STREAM_STATE)

export const FINISHED_WATCH_STATES: Readonly<
  Record<LandingPlayerMode, WatchState>
> = {
  multi: ARRANGED_STREAMS_STATE,
  sidebar: (
    [
      openStream(SECOND_STREAM, "sidebar"),
      openStream(THIRD_STREAM, "sidebar"),
      { type: "show", login: FIRST_STREAM },
    ] satisfies WatchAction[]
  ).reduce<WatchState>(watchReducer, SINGLE_STREAM_STATE),
  classic: watchReducer(
    SINGLE_STREAM_STATE,
    openStream(SECOND_STREAM, "classic")
  ),
  popout: SINGLE_STREAM_STATE,
}

export const FINISHED_POPOUTS: readonly PopoutWindow[] = [
  { login: FIRST_STREAM, x: 9, y: 16 },
  { login: SECOND_STREAM, x: 54, y: 32 },
]
