import { Suspense, lazy } from 'react'
import { Home } from './Home'

// The design-token page stays available for checking the system. It is lazy, so visitors never download it.
const TokenPreview = lazy(() => import('./dev/TokenPreview').then((m) => ({ default: m.TokenPreview })))

export default function App() {
  if (window.location.pathname.startsWith('/tokens')) {
    return (
      <Suspense fallback={null}>
        <TokenPreview />
      </Suspense>
    )
  }
  return <Home />
}
