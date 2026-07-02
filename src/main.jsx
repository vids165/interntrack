import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import InternTrackApp from './InternTrack.jsx'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <InternTrackApp />
  </StrictMode>,
)
