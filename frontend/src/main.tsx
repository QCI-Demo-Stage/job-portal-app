import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import * as React from 'react'
import * as ReactDOM from 'react-dom'
import './index.css'
import App from './App.tsx'

if (import.meta.env.DEV) {
  void import('react-axe').then((axe) => {
    axe.default(React, ReactDOM, 1000)
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
