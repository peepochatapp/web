import type * as React from "react"
import { Accordion } from "radix-ui"
import { Link } from "react-router-dom"

import { DESKTOP_REPO_URL } from "@/lib/landing/desktop-releases"

function ExternalLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline decoration-2 underline-offset-2"
    >
      {children}
    </a>
  )
}

const QUESTIONS: readonly { question: string; answer: React.ReactNode }[] = [
  {
    question: "What happens to the web version?",
    answer: (
      <>
        Don't worry, it's still here, and it's not going anywhere anytime soon.
        But it will be receiving less feature updates as I focus my efforts on
        the desktop and mobile experience. You can still{" "}
        <Link to="/app" className="underline decoration-2 underline-offset-2">
          open the web version
        </Link>{" "}
        if you'd rather not install anything.
      </>
    ),
  },
  {
    question: "Is it another Electron app?",
    answer:
      "No, I hate Electron apps with a burning passion, and I think there's zero excuse for shipping slow apps nowadays. The app is Rust-based and uses gpui to draw its own interface.",
  },
  {
    question: "Is Peepochat open source?",
    answer: (
      <>
        Yes! The app will always remain free and open source. You can read the
        code for yourself, modify it, or help out the project on GitHub, for
        both the{" "}
        <ExternalLink href={DESKTOP_REPO_URL}>desktop app</ExternalLink> and the{" "}
        <ExternalLink href="https://github.com/peepochatapp/web">
          web version
        </ExternalLink>
        .
      </>
    ),
  },
  {
    question: "Why aren't polls, predictions or pinned messages supported?",
    answer:
      "I have been hesitant to support these features since clients that show them use Twitch's internal GraphQL layer, which is against Twitch's terms of service. They're not out of the question, but it runs the risk of getting your account banned or the client taken down, so Peepochat leaves them out for the time being.",
  },
  {
    question: "Where does my data actually go?",
    answer:
      "There is no server or external database of any kind. Everything is stored locally on your machine and in your device's keychain. You have full control over your data and you can export or restore your data from a backup at any point.",
  },
  {
    question: "How can I help support Peepochat?",
    answer: (
      <>
        The best way to support the project is by either{" "}
        <ExternalLink href={DESKTOP_REPO_URL}>
          contributing to the project, leaving a star on GitHub
        </ExternalLink>
        , or becoming an OwO+ member on{" "}
        <ExternalLink href="https://patreon.com/rcwowo">Patreon</ExternalLink>.
        Members get a badge that shows up across all of my supported projects,
        and OwO+ Premier members can pick their own. You even get to keep it if
        you decide to leave later on.
      </>
    ),
  },
]

export function QuestionsSection() {
  return (
    <section
      id="questions"
      className="lp-section lp-section--tint grid gap-x-12 gap-y-6 pt-0 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
    >
      <h2 className="lp-heading lp-heading--small">Questions</h2>
      <Accordion.Root
        type="single"
        collapsible
        defaultValue={QUESTIONS[0]!.question}
      >
        {QUESTIONS.map(({ question, answer }) => (
          <Accordion.Item
            key={question}
            value={question}
            className="border-t-2 border-(--lp-ink)"
          >
            <Accordion.Header>
              <Accordion.Trigger className="lp-question-trigger">
                {question}
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
              <p className="max-w-2xl pb-5 text-pretty">{answer}</p>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </section>
  )
}
