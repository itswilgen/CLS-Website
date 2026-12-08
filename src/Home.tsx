import { SkipLink } from './components/SkipLink'
import { SiteHeader } from './components/SiteHeader'
import { Hero } from './sections/Hero'
import { Bass } from './sections/Bass'
import { LightShow } from './sections/LightShow'
import { BuildYourShow } from './sections/BuildYourShow'
import { Gear } from './sections/Gear'
import { Gallery } from './sections/Gallery'

/** The one-page story. Sections follow docs/STORYBOARD.md. */
export function Home() {
  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main id="main">
        <Hero />
        <Bass />
        <LightShow />
        <BuildYourShow />
        <Gear />
        <Gallery />
        {/* Batch 3: How it works, FAQ and towns, Book CLS + footer */}
      </main>
    </>
  )
}
