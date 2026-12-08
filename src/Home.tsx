import { useEffect } from 'react'
import { startSmoothScroll } from './lib/smoothScroll'
import { SkipLink } from './components/SkipLink'
import { SiteHeader } from './components/SiteHeader'
import { LightingCues } from './components/LightingCues'
import { Hero } from './sections/Hero'
import { heroAssets } from './sections/heroAssets'
import { SoundCheck } from './sections/SoundCheck'
import { Bass } from './sections/Bass'
import { LightShow } from './sections/LightShow'
import { BuildYourShow } from './sections/BuildYourShow'
import { Gear } from './sections/Gear'
import { Gallery } from './sections/Gallery'
import { HowItWorks } from './sections/HowItWorks'
import { Faq } from './sections/Faq'
import { Booking } from './sections/Booking'
import { SiteFooter } from './components/SiteFooter'

/** The one-page story. Sections follow docs/STORYBOARD.md. */
export function Home() {
  useEffect(() => startSmoothScroll(), [])

  return (
    <>
      <SoundCheck load={heroAssets} />
      <SkipLink />
      <SiteHeader />
      <LightingCues />
      <main id="main">
        <Hero />
        <Bass />
        <LightShow />
        <BuildYourShow />
        <Gear />
        <Gallery />
        <HowItWorks />
        <Faq />
        <Booking />
      </main>
      <SiteFooter />
    </>
  )
}
