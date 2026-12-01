"use client"

import * as React from "react"

import { Slider as BaseSlider } from "@/components/ui/slider"

export type SliderProps = React.ComponentProps<typeof BaseSlider> & {
  /** Accessible name for the thumb(s); required because a slider has no visible label inside. */
  thumbLabel: string
}

/** Design-system slider: the shadcn primitive with a labelled thumb. */
function Slider({ thumbLabel, ...props }: SliderProps) {
  const rootRef = React.useRef<HTMLSpanElement>(null)

  // The primitive doesn't forward thumb props, so name the thumb(s) after render.
  React.useEffect(() => {
    rootRef.current
      ?.querySelectorAll('[role="slider"]')
      .forEach((thumb) => thumb.setAttribute("aria-label", thumbLabel))
  }, [thumbLabel])

  return <BaseSlider ref={rootRef} {...props} />
}

export { Slider }
