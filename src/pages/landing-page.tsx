import "@fontsource-variable/familjen-grotesk"
import "@/components/landing/landing-page.css"

import { DownloadSection } from "@/components/landing/download-section"
import { HeroSection } from "@/components/landing/hero-section"
import { LandingFooter } from "@/components/landing/landing-footer"
import { LandingHeader } from "@/components/landing/landing-header"
import { LinkPreviewsSection } from "@/components/landing/link-previews-section"
import { MoreFeaturesSection } from "@/components/landing/more-features-section"
import { PingsSection } from "@/components/landing/pings-section"
import { PlayerSection } from "@/components/landing/player-section"
import { QuestionsSection } from "@/components/landing/questions-section"
import { SearchSection } from "@/components/landing/search-section"
import { SplitsSection } from "@/components/landing/splits-section"
import { UploadsSection } from "@/components/landing/uploads-section"
import { useDesktopDownloads } from "@/hooks/landing/use-desktop-downloads"

export function LandingPage() {
  const downloads = useDesktopDownloads()

  return (
    <div
      data-color-scheme="green"
      className="landing-page lp-page dark min-h-svh overflow-x-clip bg-background text-foreground"
    >
      <LandingHeader />
      <main>
        <HeroSection downloads={downloads} />
        <SplitsSection />
        <PingsSection />
        <SearchSection />
        <PlayerSection />
        <UploadsSection />
        <LinkPreviewsSection />
        <MoreFeaturesSection />
        <QuestionsSection />
        <DownloadSection getHref={downloads.getHref} />
      </main>
      <LandingFooter />
    </div>
  )
}
