import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google'
import './index.css'
import App from './App.jsx'

// NOTE: Replace this with your actual Google Client ID from Google Cloud Console
const GOOGLE_CLIENT_ID = "997040030265-1s4qh6rc52s2255jdcl82l0n1mcjrksr.apps.googleusercontent.com" 

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  </StrictMode>,
)
