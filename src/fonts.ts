// Lato (SIL OFL 1.1 — assets/fonts/LATO-OFL.txt), embedded into the portfolio shell as data URIs so the
// published gallery stays a self-contained page: no font files to host, no third-party font requests,
// no assumptions about where the gallery is mounted. Latin subset, two weights (~46 KB).

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
export const FONTS_DIR = path.resolve(HERE, '../assets/fonts')

const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'

const cache = new Map<string, string>()

/**
 * `@font-face` rules for the requested Lato weights (400 and/or 700; both by default).
 * Empty string if the files are missing — the system sans stack applies.
 */
export function latoFaceCss(weights: number[] = [400, 700]): string {
  const key = weights.join(',')
  const hit = cache.get(key)
  if (hit !== undefined) return hit
  const faces: string[] = []
  for (const weight of weights) {
    const file = path.join(FONTS_DIR, `lato-latin-${weight}.woff2`)
    if (!fs.existsSync(file)) continue
    const b64 = fs.readFileSync(file).toString('base64')
    faces.push(
      `@font-face{font-family:"Lato";font-style:normal;font-weight:${weight};font-display:swap;` +
        `src:url(data:font/woff2;base64,${b64}) format("woff2");unicode-range:${LATIN}}`
    )
  }
  const css = faces.join('\n  ')
  cache.set(key, css)
  return css
}
