import {
  LANDING_CHATTERS,
  type LandingChatter,
} from "@/lib/landing/landing-chat"

export type LandingProfile = {
  chatter: LandingChatter
  id: string
  bio: string
  created: string
  following: string
  recentMessages: readonly string[]
}

export const SAD_TACOS_PROFILE: LandingProfile = {
  chatter: LANDING_CHATTERS.sadTacos,
  id: "48210967",
  bio: "not to be confused with that other guy",
  created: "Mar 4, 2019",
  following: "Aug 12, 2023",
  recentMessages: ["i miss the old tacos", "i hate that happytacos guy Sadge"],
}
