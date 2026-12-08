import { SkipLink } from './components/SkipLink'
import { SiteHeader } from './components/SiteHeader'
import { Hero } from './sections/Hero'
import { Bass } from './sections/Bass'
import { LightShow } from './sections/LightShow'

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
        {/* Batch 2: Build your show, Gear and rentals, Events gallery */}
        {/* Batch 3: How it works, FAQ and towns, Book CLS + footer */}
      </main>
    </>
  )
}
