import "@fontsource-variable/familjen-grotesk"
import "@/components/landing/landing-page.css"

import * as React from "react"

import { DownloadSection } from "@/components/landing/download-section"
import { HeroSection } from "@/components/landing/hero-section"
import { LandingFooter } from "@/components/landing/landing-footer"
import { LandingHeader } from "@/components/landing/landing-header"
import { LinkPreviewsSection } from "@/components/landing/link-previews-section"
import { MoreFeaturesSection } from "@/components/landing/more-features-section"
import { PingsSection } from "@/components/landing/pings-section"
import { QuestionsSection } from "@/components/landing/questions-section"
import { SearchSection } from "@/components/landing/search-section"
import { SplitsSection } from "@/components/landing/splits-section"
import { UploadsSection } from "@/components/landing/uploads-section"
import { LandingMotionContext } from "@/hooks/landing/landing-motion"
import { useDesktopDownloads } from "@/hooks/landing/use-desktop-downloads"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"

export function LandingPage() {
  const downloads = useDesktopDownloads()
  const reducedMotion = usePrefersReducedMotion()
  const [paused, setPaused] = React.useState(false)
  const motion = React.useMemo(
    () => ({ paused, reducedMotion }),
    [paused, reducedMotion]
  )

  return (
    <LandingMotionContext value={motion}>
      <div
        data-color-scheme="green"
        data-motion-paused={paused ? "" : undefined}
        className="landing-page lp-page dark min-h-svh overflow-x-clip bg-background text-foreground"
      >
        <LandingHeader
          paused={paused}
          onTogglePaused={() => setPaused((current) => !current)}
        />
        <main>
          <HeroSection downloads={downloads} />
          <SplitsSection />
          <PingsSection />
          <SearchSection />
          <UploadsSection />
          <LinkPreviewsSection />
          <MoreFeaturesSection />
          <QuestionsSection />
          <DownloadSection getHref={downloads.getHref} />
        </main>
        <LandingFooter />
      </div>
    </LandingMotionContext>
  )
}
