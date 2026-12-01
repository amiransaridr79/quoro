#!/usr/bin/env node
// Fails if any physical-direction Tailwind class is used under src/.
// Use logical classes instead: ms/me, ps/pe, start/end, text-start/end, border-s/e, rounded-s/e.
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"

const ROOT = join(import.meta.dirname, "..", "src")
const EXTENSIONS = /\.(tsx?|jsx?|mdx|css)$/

// Optional variants (e.g. `md:`, `hover:`), optional `-` for negatives, then a physical utility.
const PHYSICAL = new RegExp(
  String.raw`(?<![\w-])(?:[\w-]+:)*-?(?:` +
    [
      String.raw`m[lr]-`,
      String.raw`p[lr]-`,
      String.raw`scroll-[mp][lr]-`,
      String.raw`left-`,
      String.raw`right-`,
      String.raw`text-(?:left|right)\b`,
      String.raw`border-[lr](?:-|\b)`,
      String.raw`rounded-(?:[lr]|tl|tr|bl|br)(?:-|\b)`,
      String.raw`float-(?:left|right)\b`,
      String.raw`clear-(?:left|right)\b`,
    ].join("|") +
    ")",
  "g"
)

/** Recursively lists source files under a directory. */
function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return listFiles(path)
    return EXTENSIONS.test(name) ? [path] : []
  })
}

/** Returns "file:line  match" entries for every physical class in a file. */
function findViolations(file) {
  return readFileSync(file, "utf8")
    .split("\n")
    .flatMap((line, index) =>
      [...line.matchAll(PHYSICAL)].map(
        (match) => `${relative(process.cwd(), file)}:${index + 1}  ${match[0]}`
      )
    )
}

const violations = listFiles(ROOT).flatMap(findViolations)

if (violations.length > 0) {
  console.error("Physical direction classes found (use logical classes):")
  console.error(violations.join("\n"))
  process.exit(1)
}
console.log("check:rtl ✓ no physical direction classes in src/")
