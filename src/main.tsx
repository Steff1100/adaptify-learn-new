import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BlinkProvider, BlinkAuthProvider } from '@blinkdotnew/react'
import { Toaster } from '@/components/ui/sonner'
import { getProjectId } from '@/lib/blink'
import App from './App'
import './index.css'

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BlinkProvider projectId={getProjectId()}>
        <BlinkAuthProvider>
          <Toaster position="top-right" />
          <App />
        </BlinkAuthProvider>
      </BlinkProvider>
    </QueryClientProvider>
  </React.StrictMode>,
)
