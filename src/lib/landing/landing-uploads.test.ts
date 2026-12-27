import { describe, expect, test } from "bun:test"

import {
  pickUpload,
  pickUploadCount,
  SAMPLE_FILES,
} from "@/lib/landing/landing-uploads"

function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) % 2 ** 31
    return state / 2 ** 31
  }
}

describe("pickUploadCount", () => {
  test("covers one to four files across the random range", () => {
    expect(pickUploadCount(() => 0)).toBe(1)
    expect(pickUploadCount(() => 0.6)).toBe(2)
    expect(pickUploadCount(() => 0.9)).toBe(3)
    expect(pickUploadCount(() => 0.97)).toBe(4)
  })

  test("picks smaller uploads more often", () => {
    const random = createRandom(7)
    const counts = [0, 0, 0, 0, 0]
    for (let index = 0; index < 4000; index += 1) {
      counts[pickUploadCount(random)]! += 1
    }
    expect(counts[1]).toBeGreaterThan(counts[2]!)
    expect(counts[2]).toBeGreaterThan(counts[3]!)
    expect(counts[3]).toBeGreaterThan(counts[4]!)
  })
})

describe("pickUpload", () => {
  test("never repeats a file or starts with the previous one", () => {
    const random = createRandom(42)
    let previous = SAMPLE_FILES[0]!
    for (let index = 0; index < 500; index += 1) {
      const { files } = pickUpload(random, previous)
      expect(new Set(files).size).toBe(files.length)
      expect(files[0]).not.toBe(previous)
      previous = files[0]!
    }
  })

  test("captions a single file with its own text", () => {
    const { files, caption } = pickUpload(() => 0, null)
    expect(files).toEqual([SAMPLE_FILES[0]!])
    expect(caption).toBe(SAMPLE_FILES[0]!.caption)
  })

  test("puts the caption on either side of the files", () => {
    const random = createRandom(3)
    const sides = Array.from(
      { length: 200 },
      () => pickUpload(random, null).captionFirst
    )
    const before = sides.filter(Boolean).length
    expect(before).toBeGreaterThan(60)
    expect(before).toBeLessThan(140)
  })
})
