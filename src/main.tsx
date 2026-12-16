import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
if (root.dataset.prerendered === 'true') hydrateRoot(root, app)
else createRoot(root).render(app)

import './styles/studio-brand.css'
import './styles/studio-story.css'
import './styles/cable-edition.css'

import './styles/print-tour.css'
import './styles/studio-sessions.css'
