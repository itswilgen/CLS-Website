import { TokenPreview } from './dev/TokenPreview'

/**
 * Phase 0: the token preview is the whole app, for approval.
 * Phase 1 replaces this with the page sections and moves the preview to /tokens.
 */
export default function App() {
  return <TokenPreview />
}
