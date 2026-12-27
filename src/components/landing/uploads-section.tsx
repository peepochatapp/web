import * as React from "react"
import {
  FileTextIcon,
  SendHorizontalIcon,
  UploadIcon,
  XIcon,
} from "lucide-react"

import {
  MockComposer,
  MockLine,
  MockPaneHeader,
} from "@/components/landing/mock-chat"
import { MockCursor } from "@/components/landing/mock-cursor"
import { MockWindow } from "@/components/landing/mock-window"
import { SampleArt } from "@/components/landing/sample-art"
import { useChatFeed } from "@/hooks/landing/use-chat-feed"
import { useDemo } from "@/hooks/landing/use-demo"
import type { DemoRun } from "@/lib/landing/demo-player"
import { LANDING_CHANNELS } from "@/lib/landing/landing-channels"
import {
  LANDING_CHATTERS,
  LEFT_CHAT_POOL,
  RIGHT_CHAT_POOL,
} from "@/lib/landing/landing-chat"
import {
  pickUpload,
  SAMPLE_FILES,
  type SampleFile,
} from "@/lib/landing/landing-uploads"
import { cn } from "@/lib/utils"

const MAX_ATTACHMENTS = 5
const DRAG_THRESHOLD_PX = 5
const RESET_FADE_MS = 260

const CHAT = [...RIGHT_CHAT_POOL.slice(2, 8), ...LEFT_CHAT_POOL.slice(1, 7)]

function FileThumbnail({ file }: { file: SampleFile }) {
  return file.art ? (
    <SampleArt name={file.art} />
  ) : (
    <FileTextIcon className="size-[55%]" strokeWidth={1.5} aria-hidden />
  )
}

type Attachment = { id: number; file: SampleFile }

type CarriedFile = { file: SampleFile; x: number; y: number }

function isInside(element: Element | null, x: number, y: number) {
  const rect = element?.getBoundingClientRect()
  return (
    rect !== undefined &&
    x >= rect.left &&
    x <= rect.right &&
    y >= rect.top &&
    y <= rect.bottom
  )
}

export function UploadsSection() {
  const feed = useChatFeed({
    id: "uploads",
    seed: CHAT,
    active: false,
  })
  const [attachments, setAttachments] = React.useState<Attachment[]>([])
  const [draft, setDraft] = React.useState("")
  const [captionFirst, setCaptionFirst] = React.useState(false)
  const [progress, setProgress] = React.useState<number | null>(null)
  const [carried, setCarried] = React.useState<CarriedFile | null>(null)
  const [selected, setSelected] = React.useState<string | null>(null)
  const [dropActive, setDropActive] = React.useState(false)
  const [clearing, setClearing] = React.useState(false)
  const nextIdRef = React.useRef(0)
  const previousFirstRef = React.useRef<SampleFile | null>(null)
  const suppressClickRef = React.useRef(false)
  const paneRef = React.useRef<HTMLElement>(null)
  const sendRef = React.useRef<HTMLButtonElement>(null)

  const attach = (file: SampleFile) => {
    const id = nextIdRef.current
    nextIdRef.current += 1
    setAttachments((current) =>
      current.length < MAX_ATTACHMENTS ? [...current, { id, file }] : current
    )
  }

  const reset = () => {
    feed.reset()
    setClearing(false)
    setAttachments([])
    setDraft("")
    setCaptionFirst(false)
    setProgress(null)
    setCarried(null)
    setSelected(null)
    setDropActive(false)
  }

  const upload = async (
    demo: DemoRun,
    files: readonly SampleFile[],
    text: string,
    textFirst: boolean
  ) => {
    await demo.animate(1300, setProgress)
    await demo.sleep(150)
    setProgress(null)
    setAttachments([])
    setDraft("")
    feed.post({
      chatter: LANDING_CHATTERS.jane,
      text,
      links: files.map((file) => file.url),
      linksFirst: !textFirst,
    })
  }

  const { stageRef, cursorRef, takeOver, play } = useDemo<HTMLDivElement>(
    async (demo) => {
      reset()
      await demo.sleep(1700)

      const { files, caption, captionFirst } = pickUpload(
        Math.random,
        previousFirstRef.current
      )
      previousFirstRef.current = files[0]!
      setCaptionFirst(captionFirst)
      const typeCaption = async () => {
        await demo.moveTo(
          demo.stage.querySelector<HTMLElement>(".mock-composer-input"),
          { duration: 650, anchor: { x: captionFirst ? 0.2 : 0.75 } }
        )
        await demo.press()
        await demo.type(caption, setDraft)
        await demo.sleep(350)
      }
      if (captionFirst) {
        await typeCaption()
      }
      const pace = files.length > 2 ? 0.75 : 1
      for (const file of files) {
        const icon = demo.stage.querySelector<HTMLElement>(
          `[data-file="${file.name}"]`
        )
        await demo.moveTo(icon, {
          duration: 750 * pace,
          anchor: { x: 0.5, y: 0.35 },
        })
        setSelected(file.name)
        await demo.press()
        setDropActive(true)
        await demo.moveTo(paneRef.current, {
          duration: 1100 * pace,
          anchor: { x: 0.5, y: 0.55 },
          onMove: ({ x, y }) => setCarried({ file, x, y }),
        })
        setCarried(null)
        setSelected(null)
        setDropActive(false)
        attach(file)
        await demo.sleep(450 * pace)
      }

      if (!captionFirst) {
        await typeCaption()
      }
      await demo.moveTo(sendRef.current, { duration: 600 })
      await demo.press()
      await upload(demo, files, caption, captionFirst)
      demo.hideCursor()
      await demo.sleep(4200)
      setClearing(true)
      await demo.sleep(RESET_FADE_MS)
    }
  )

  const beginInteraction = () => {
    const interrupted = takeOver()
    if (interrupted) {
      reset()
    }
    return interrupted
  }

  const busy = progress !== null

  const handleSend = () => {
    const interrupted = beginInteraction()
    if (busy && !interrupted) {
      return
    }
    const files =
      attachments.length > 0
        ? attachments.map((attachment) => attachment.file)
        : [SAMPLE_FILES[0]!]
    if (attachments.length === 0) {
      attach(SAMPLE_FILES[0]!)
    } else {
      setAttachments(attachments)
    }
    setDraft(draft)
    setCaptionFirst(captionFirst)
    setProgress(0)
    void play((demo) => upload(demo, files, draft, captionFirst))
  }

  const handleFilePointerDown = (
    file: SampleFile,
    event: React.PointerEvent<HTMLButtonElement>
  ) => {
    const stage = stageRef.current
    if (!stage || event.button !== 0 || event.pointerType === "touch") {
      return
    }
    const button = event.currentTarget
    const origin = { x: event.clientX, y: event.clientY }
    let dragging = false

    const handleMove = (moveEvent: PointerEvent) => {
      if (
        !dragging &&
        Math.hypot(moveEvent.clientX - origin.x, moveEvent.clientY - origin.y) <
          DRAG_THRESHOLD_PX
      ) {
        return
      }
      if (!dragging) {
        dragging = true
        beginInteraction()
      }
      const rect = stage.getBoundingClientRect()
      setCarried({
        file,
        x: moveEvent.clientX - rect.left,
        y: moveEvent.clientY - rect.top,
      })
      setDropActive(
        isInside(paneRef.current, moveEvent.clientX, moveEvent.clientY)
      )
    }
    const finish = (event: PointerEvent) => {
      button.removeEventListener("pointermove", handleMove)
      button.removeEventListener("pointerup", finish)
      button.removeEventListener("pointercancel", finish)
      setCarried(null)
      setDropActive(false)
      if (!dragging) {
        return
      }
      suppressClickRef.current = true
      window.setTimeout(() => {
        suppressClickRef.current = false
      })
      if (
        event.type === "pointerup" &&
        isInside(paneRef.current, event.clientX, event.clientY)
      ) {
        attach(file)
      }
    }

    button.setPointerCapture(event.pointerId)
    button.addEventListener("pointermove", handleMove)
    button.addEventListener("pointerup", finish)
    button.addEventListener("pointercancel", finish)
  }

  const uploadLabel =
    attachments.length === 1
      ? `Uploading ${attachments[0]!.file.name}`
      : `Uploading ${attachments.length} files`

  return (
    <section id="uploads" className="lp-section lp-section--tint">
      <div>
        <h2 className="lp-heading">Share a file easily.</h2>
        <p className="lp-copy mt-6">
          Drag or attach files to your message and upload them to a
          ShareX-compatible server as soon as you hit send.
        </p>
      </div>

      <div
        ref={stageRef}
        className="relative mt-[clamp(2rem,4vw,3.5rem)] md:grid md:grid-cols-12"
      >
        <div className="self-start overflow-hidden rounded-xl bg-white font-sans text-base shadow-[0_1rem_2.4rem_-0.8rem_rgb(3_30_18/0.4)] md:col-[1/7] md:row-start-1 md:min-h-[30rem]">
          <div className="flex justify-between border-b border-[#d9e2dd] bg-[#f0f4f2] px-4 py-3.5">
            <b className="font-semibold">Pictures</b>
            <span className="text-[#4d5f56]">{SAMPLE_FILES.length} items</span>
          </div>
          <div
            role="group"
            aria-label="Sample files to attach"
            className="grid grid-cols-3 gap-2 p-4 pb-16 md:w-[70%] md:grid-cols-2 xl:w-[74%] xl:grid-cols-3"
          >
            {SAMPLE_FILES.map((file) => (
              <button
                key={file.name}
                type="button"
                data-file={file.name}
                aria-label={`Attach ${file.name}`}
                onPointerDown={(event) => handleFilePointerDown(file, event)}
                onClick={() => {
                  if (suppressClickRef.current) {
                    return
                  }
                  const interrupted = beginInteraction()
                  if (!busy || interrupted) {
                    attach(file)
                  }
                }}
                className="grid cursor-grab content-start justify-items-center gap-2 rounded-lg p-2 hover:bg-[#dffbed] data-selected:bg-[#b9f8d8]"
                data-selected={selected === file.name ? "" : undefined}
              >
                <span className="pointer-events-none grid aspect-4/3 w-full place-items-center overflow-hidden rounded-md bg-[#e3ebe7] text-[#2f4a3d] [&>svg]:h-full [&>svg]:w-full [&>svg.lucide]:size-9">
                  <FileThumbnail file={file} />
                </span>
                <span className="text-[0.9rem] leading-tight [overflow-wrap:anywhere]">
                  {file.name.split(/(?=[._])/).map((part) => (
                    <React.Fragment key={part}>
                      {part}
                      <wbr />
                    </React.Fragment>
                  ))}
                </span>
              </button>
            ))}
          </div>
        </div>

        <MockWindow className="z-2 -mt-10 ml-5 h-[24em] text-[clamp(14px,1.25vw,18px)] md:col-[5/13] md:row-start-1 md:mt-22 md:ml-0 md:h-[27em]">
          <div className="mock-body">
            <section ref={paneRef} className="mock-pane">
              <MockPaneHeader
                channel={{ ...LANDING_CHANNELS.rcwlol, live: true }}
              />
              <div
                className={cn(
                  "mock-log transition-opacity duration-250",
                  clearing && "opacity-0"
                )}
              >
                {feed.messages.map((message) => (
                  <MockLine
                    key={message.id}
                    message={message}
                    entering={feed.isNew(message)}
                  />
                ))}
              </div>
              <div
                className="mock-progress"
                data-active={busy ? "" : undefined}
              >
                <div>
                  <UploadIcon aria-hidden />
                  <span className="truncate">{busy ? uploadLabel : ""}</span>
                  <span className="ml-auto tabular-nums">
                    {Math.round((progress ?? 0) * 100)}%
                  </span>
                  <svg className="mock-ring" viewBox="0 0 36 36" aria-hidden>
                    <circle cx="18" cy="18" r="15.9" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.9"
                      pathLength={100}
                      strokeDasharray={`${(progress ?? 0) * 100} 100`}
                    />
                  </svg>
                </div>
              </div>
              <MockComposer
                channel="rcwlol"
                sendButton={
                  <button
                    ref={sendRef}
                    type="button"
                    className="mock-send"
                    aria-label="Send the example message"
                    onClick={handleSend}
                  >
                    <SendHorizontalIcon aria-hidden />
                  </button>
                }
              >
                {attachments.length > 0 || draft ? (
                  <>
                    {captionFirst ? `${draft} ` : null}
                    {attachments.map(({ id, file }) => (
                      <span key={id} className="mock-chip">
                        <span className="mock-chip-thumbnail">
                          <FileThumbnail file={file} />
                        </span>
                        <span className="truncate">{file.name}</span>
                        <XIcon aria-hidden />
                      </span>
                    ))}
                    {captionFirst ? null : ` ${draft}`}
                  </>
                ) : null}
              </MockComposer>
              <div
                className="mock-drop"
                data-active={dropActive ? "" : undefined}
              >
                Drop to attach
              </div>
            </section>
          </div>
        </MockWindow>

        {carried ? (
          <span
            className="pointer-events-none absolute top-0 left-0 z-30 grid aspect-4/3 w-28 place-items-center overflow-hidden rounded-md bg-[#e3ebe7] text-[#2f4a3d] shadow-xl [&>svg]:h-full [&>svg]:w-full [&>svg.lucide]:size-9"
            style={{
              transform: `translate(${carried.x + 6}px, ${carried.y + 6}px) rotate(-4deg)`,
            }}
            aria-hidden
          >
            <FileThumbnail file={carried.file} />
          </span>
        ) : null}
        <MockCursor ref={cursorRef} />
      </div>
    </section>
  )
}
