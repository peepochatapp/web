const FEATURES = [
  {
    name: "ALL of the emotes",
    description:
      "Support out of the box for third-party emote services like BetterTTV, FrankerFaceZ, and 7TV.",
  },
  {
    name: "Message history",
    description:
      "Open a channel and read what was said before you even showed up.",
  },
  {
    name: "AutoMod",
    description:
      "Held messages show up in chat, next to your timeouts, bans and chat modes.",
  },
  {
    name: "Nicknames",
    description:
      "Give chatters nicknames that only you can see, so that you can easily remember who they are.",
  },
  {
    name: "Reply threads",
    description:
      "See the whole thread, and easily pick which message you're replying to.",
  },
  {
    name: "Stream details",
    description:
      "Info like the stream title, category, viewers and uptime are all visible when you need it, hidden when you don't.",
  },
  {
    name: "Multi-account",
    description:
      "Switch who you're chatting as, without dropping anybody's messages in-between.",
  },
  {
    name: "Backups",
    description:
      "Take your entire setup elsewhere with easy backups. Fully compatible with the web version, too.",
  },
  {
    name: "And more...",
    description:
      "Plenty of smaller things didn't fit on this page. With more to come in the future...",
  },
] as const

export function MoreFeaturesSection() {
  return (
    <section id="more" className="lp-section lp-section--tint">
      <h2 className="lp-heading lp-heading--medium">And the rest of it.</h2>

      <ul className="mt-[clamp(2rem,4vw,3.5rem)] grid gap-x-[clamp(1.5rem,3vw,3rem)] sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ name, description }) => (
          <li
            key={name}
            className="border-t-[3px] border-(--lp-ink) pt-4 pb-[clamp(1.8rem,3.4vw,3.2rem)] sm:max-lg:last:col-span-2"
          >
            <h3 className="text-[clamp(1.6rem,2vw,1.95rem)] leading-tight font-bold tracking-[-0.035em]">
              {name}
            </h3>
            <p className="mt-2 max-w-md text-pretty">{description}</p>
          </li>
        ))}
      </ul>

      <p className="text-base opacity-80">
        Peepochat has no affiliation with any of the services named here,
        including Twitch.
      </p>
    </section>
  )
}
