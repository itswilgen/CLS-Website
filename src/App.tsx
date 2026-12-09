import { Suspense, lazy } from 'react'
import { Home } from './Home'

// The design-token page stays available for checking the system. It is lazy, so visitors never download it.
const TokenPreview = lazy(() => import('./dev/TokenPreview').then((m) => ({ default: m.TokenPreview })))

const FixturePreview = lazy(() => import('./dev/FixturePreview').then((m) => ({ default: m.FixturePreview })))

// Speed meter for the phone test (?fps at the end of the address). Lazy: visitors never download it.
const FpsMeter = lazy(() => import('./dev/FpsMeter').then((m) => ({ default: m.FpsMeter })))

// dev server only: the Mixamo converter never ships to visitors
const PeopleConvert = import.meta.env.DEV
  ? lazy(() => import('./dev/PeopleConvert').then((m) => ({ default: m.PeopleConvert })))
  : null
const FixtureShots = import.meta.env.DEV
  ? lazy(() => import('./dev/FixtureShots').then((m) => ({ default: m.FixtureShots })))
  : null
const HeroStill = import.meta.env.DEV ? lazy(() => import('./dev/HeroStill').then((m) => ({ default: m.HeroStill }))) : null
const PhotoPrep = import.meta.env.DEV ? lazy(() => import('./dev/PhotoPrep').then((m) => ({ default: m.PhotoPrep }))) : null
const ShareImage = import.meta.env.DEV ? lazy(() => import('./dev/ShareImage').then((m) => ({ default: m.ShareImage }))) : null

export default function App() {
  if (PeopleConvert && window.location.pathname.startsWith('/people-convert')) {
    return (
      <Suspense fallback={null}>
        <PeopleConvert />
      </Suspense>
    )
  }
  if (FixtureShots && window.location.pathname.startsWith('/fixture-shots')) {
    return (
      <Suspense fallback={null}>
        <FixtureShots />
      </Suspense>
    )
  }
  if (HeroStill && window.location.pathname.startsWith('/hero-still')) {
    return (
      <Suspense fallback={null}>
        <HeroStill />
      </Suspense>
    )
  }
  if (PhotoPrep && window.location.pathname.startsWith('/photo-prep')) {
    return (
      <Suspense fallback={null}>
        <PhotoPrep />
      </Suspense>
    )
  }
  if (ShareImage && window.location.pathname.startsWith('/share-image')) {
    return (
      <Suspense fallback={null}>
        <ShareImage />
      </Suspense>
    )
  }
  if (window.location.pathname.startsWith('/fixture')) {
    return (
      <Suspense fallback={null}>
        <FixturePreview />
      </Suspense>
    )
  }
  if (window.location.pathname.startsWith('/tokens')) {
    return (
      <Suspense fallback={null}>
        <TokenPreview />
      </Suspense>
    )
  }
  if (new URLSearchParams(window.location.search).has('fps')) {
    return (
      <>
        <Home />
        <Suspense fallback={null}>
          <FpsMeter />
        </Suspense>
      </>
    )
  }
  return <Home />
}
