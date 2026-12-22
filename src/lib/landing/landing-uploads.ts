import type { SampleArtName } from "@/components/landing/sample-art"

export type SampleFile = {
  name: string
  url: string
  caption: string
  art?: SampleArtName
}

export const SAMPLE_FILES: readonly SampleFile[] = [
  {
    name: "boss_fight.png",
    url: "https://img.example.com/k3Vq.png",
    caption: "the final boss",
    art: "boss",
  },
  {
    name: "loaf.png",
    url: "https://img.example.com/w81c.png",
    caption: "look at him",
    art: "cat",
  },
  {
    name: "route.png",
    url: "https://img.example.com/p0Zn.png",
    caption: "tonight's route",
    art: "road",
  },
  {
    name: "patch_notes.txt",
    url: "https://img.example.com/n7Qd.txt",
    caption: "patch notes are out",
  },
  {
    name: "setlist.txt",
    url: "https://img.example.com/b2Rk.txt",
    caption: "what's playing later",
  },
]

const COUNT_WEIGHTS = [0.55, 0.28, 0.12, 0.05] as const
const SHARED_CAPTION = "ok here's everything"

export function pickUploadCount(random: () => number) {
  let remaining = random()
  for (const [index, weight] of COUNT_WEIGHTS.entries()) {
    remaining -= weight
    if (remaining < 0) {
      return index + 1
    }
  }
  return 1
}

export function pickUpload(
  random: () => number,
  previousFirst: SampleFile | null
) {
  const count = pickUploadCount(random)
  const available = [...SAMPLE_FILES]
  const files: SampleFile[] = []

  while (files.length < count) {
    const options =
      files.length === 0
        ? available.filter((file) => file !== previousFirst)
        : available
    const file = options[Math.floor(random() * options.length)]!
    files.push(file)
    available.splice(available.indexOf(file), 1)
  }

  return {
    files,
    caption: files.length === 1 ? files[0]!.caption : SHARED_CAPTION,
    captionFirst: random() < 0.5,
  }
}
