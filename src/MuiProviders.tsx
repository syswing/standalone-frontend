import React from 'react'
import { ConfirmProvider } from 'material-ui-confirm'
import SnackbarProvider from './components/SnackbarProvider'
import { AudioProvider } from './contexts/AudioContext'

interface MuiProvidersProps {
  children: React.ReactNode
}

const MuiProviders: React.FC<MuiProvidersProps> = ({ children }) => {
  return (
    <ConfirmProvider>
      <AudioProvider>
        <SnackbarProvider>
          {children}
        </SnackbarProvider>
      </AudioProvider>
    </ConfirmProvider>
  )
}

export default MuiProviders
