import * as a11yAddonAnnotations from "@storybook/addon-a11y/preview"
import { setProjectAnnotations } from "@storybook/nextjs-vite"

import * as projectAnnotations from "./preview"

// Applies Storybook's global config (decorators, globals, a11y) to story tests.
setProjectAnnotations([a11yAddonAnnotations, projectAnnotations])
