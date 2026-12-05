import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import PortfolioProvider from './contexts/PortfolioContext.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <BrowserRouter>
        <AuthProvider>
          <PortfolioProvider>
          <App />
        </PortfolioProvider>
        </AuthProvider>
      </BrowserRouter>
  </StrictMode>,
)
