import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import storybook from "eslint-plugin-storybook"

// Atomic design layers, lowest first. A layer may import only from layers below it.
const LAYERS = ["atoms", "molecules", "organisms", "templates"]

/** Import patterns a file in `layer` must not use (higher layers + raw ui above atoms). */
function forbiddenFor(layer) {
  const higher = LAYERS.slice(LAYERS.indexOf(layer) + 1)
  const ui = layer === "atoms" ? [] : ["ui"]
  return [...higher, ...ui].flatMap((name) => [
    `@/components/${name}`,
    `@/components/${name}/*`,
  ])
}

/** Builds a no-restricted-imports rule block for the given files. */
function restrict(files, group, message) {
  return {
    files,
    rules: { "no-restricted-imports": ["error", { patterns: [{ group, message }] }] },
  }
}

const layerRules = LAYERS.map((layer) =>
  restrict(
    [`src/components/${layer}/**/*.{ts,tsx}`],
    forbiddenFor(layer),
    `${layer} may only import from lower atomic layers (atoms <- molecules <- organisms <- templates), never from components/ui unless it is an atom.`
  )
)

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...storybook.configs["flat/recommended"],
  ...layerRules,
  restrict(
    ["src/app/**/*.{ts,tsx}"],
    ["@/components/ui", "@/components/ui/*"],
    "Pages must use atoms/molecules/organisms/templates, not components/ui."
  ),
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "storybook-static/**",
    "next-env.d.ts",
  ]),
])

export default eslintConfig
