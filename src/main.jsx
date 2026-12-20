import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/game.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
if (
  import.meta.env.PROD &&
  !window.Capacitor?.isNativePlatform?.() &&
  'serviceWorker' in navigator
) {
  navigator.serviceWorker
    .register('./sw.js')
    .catch(() => console.warn('Offline cache unavailable'))
}
