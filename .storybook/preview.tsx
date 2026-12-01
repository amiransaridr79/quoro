import * as React from "react"
import type { Decorator, Preview } from "@storybook/nextjs-vite"

import { DirectionProvider } from "../src/components/ui/direction"
import "../src/app/globals.css"

type Direction = "rtl" | "ltr"
type Theme = "light" | "dark"

/** Syncs <html> dir/lang/theme so portals and CSS variants match the toolbar. */
function syncDocument(dir: Direction, theme: Theme) {
  const root = document.documentElement
  root.dir = dir
  root.lang = dir === "rtl" ? "fa" : "en"
  root.classList.toggle("dark", theme === "dark")
}

type StoryShellProps = {
  dir: Direction
  theme: Theme
  children: React.ReactNode
}

/** DirectionProvider + dir/theme-aware container around a story. */
function StoryShell({ dir, theme, children }: StoryShellProps) {
  React.useEffect(() => syncDocument(dir, theme), [dir, theme])

  return (
    <DirectionProvider direction={dir}>
      <div dir={dir} className="bg-background font-sans text-foreground">
        {children}
      </div>
    </DirectionProvider>
  )
}

/** Reads the toolbar globals (RTL + light by default) and wraps every story. */
const withDirectionAndTheme: Decorator = (Story, context) => {
  const dir: Direction = context.globals.direction === "ltr" ? "ltr" : "rtl"
  const theme: Theme = context.globals.theme === "dark" ? "dark" : "light"

  return (
    <StoryShell dir={dir} theme={theme}>
      <Story />
    </StoryShell>
  )
}

const preview: Preview = {
  globalTypes: {
    direction: {
      description: "Text direction",
      toolbar: {
        title: "Direction",
        icon: "transfer",
        items: [
          { value: "rtl", title: "RTL (فارسی)" },
          { value: "ltr", title: "LTR" },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      description: "Color theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { direction: "rtl", theme: "light" },
  decorators: [withDirectionAndTheme],
  parameters: {
    layout: "centered",
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: { test: "error" },
  },
}

export default preview
