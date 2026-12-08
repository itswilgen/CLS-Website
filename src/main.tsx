import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Fonts are self-hosted (docs/ASSETS.md). Display: stand-in until Overlord arrives.
import '@fontsource/saira-extra-condensed/latin-700.css'
import '@fontsource/saira-extra-condensed/latin-800.css'
import '@fontsource-variable/manrope/wght.css'
import 'lenis/dist/lenis.css'
import './styles/theme.css'

import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
