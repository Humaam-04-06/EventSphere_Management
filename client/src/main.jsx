import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { applyPerformanceDocumentClasses } from './lib/performance'

applyPerformanceDocumentClasses()

if (typeof document !== 'undefined' && !navigator.connection?.saveData) {
  const monoFontId = 'es-jetbrains-mono-font'
  if (!document.getElementById(monoFontId)) {
    const link = document.createElement('link')
    link.id = monoFontId
    link.rel = 'stylesheet'
    link.href = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap'
    document.head.appendChild(link)
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
