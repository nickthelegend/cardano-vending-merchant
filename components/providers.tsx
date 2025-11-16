"use client"

import { ReactNode } from "react"
import { Toaster } from "sonner"
import { MeshProvider } from "@meshsdk/react"

interface ProvidersProps {
  children: ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <MeshProvider>
      {children}
      <Toaster position="top-right" richColors />
    </MeshProvider>
  )
}
