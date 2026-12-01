import * as React from "react"

import { DirectionProvider } from "@/components/ui/direction"

import { ThemeProvider } from "./ThemeProvider"

/** App-wide context providers (direction + theme). RTL is the default. */
function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <DirectionProvider direction="rtl">
      <ThemeProvider>{children}</ThemeProvider>
    </DirectionProvider>
  )
}

export { AppProviders }
