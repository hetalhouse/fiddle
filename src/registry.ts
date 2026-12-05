export type Provider = 'delegate' | 'builtin'

export interface TemplateEntry {
  provider: Provider
  /** delegate: a shell command run in the CWD; `{name}` is substituted with the fiddle name. */
  run?: string
  /** builtin: template directory name under `templates/`. */
  dir?: string
  /** the dev/run command recorded into `.fiddle.json` for `fiddle start`. */
  start: string
  label: string
  /** delegate: the scaffolder rejects capitals (npm naming) — scaffold under the lowercased name, then rename the dir. */
  lowercase?: boolean
}

/** Shorthand for a Vite-scaffolded framework (delegate → the official create-vite template). */
const vite = (template: string, label: string): TemplateEntry => ({
  provider: 'delegate',
  // Pin create-vite to a major (no silent template drift) and auto-confirm the
  // `npm create` package fetch. `--template` keeps framework/variant non-interactive;
  // any remaining prompt — or an auto-started dev server the user Ctrl-C's — is handled
  // resiliently by `create` (a non-zero delegate exit no longer orphans the scaffold).
  run: `npm_config_yes=true npm create vite@9 {name} -- --template ${template}`,
  start: 'npm run dev',
  label
})

/** Shorthand for a fiddle-shipped (builtin) template. */
const builtin = (dir: string, label: string, start = 'npm run dev'): TemplateEntry => ({
  provider: 'builtin',
  dir,
  start,
  label
})

/**
 * The provider registry — the heart of fiddle's "both" model.
 *
 * Frameworks with a canonical scaffolder DELEGATE to it (always current, zero
 * template maintenance); the rest ship a curated BUILTIN template — exactly
 * where the ecosystem has no `create-X` and a good starter has value.
 *
 * Adding a framework is one row.
 */
export const REGISTRY: Record<string, TemplateEntry> = {
  // ── delegate → official Vite templates (always current) ──
  react: vite('react-ts', 'React + Vite (TS)'),
  // Angular's canonical scaffolder is the Angular CLI (not create-vite).
  // Pinned @19: Angular 20+ requires Node 22, ahead of this box's runtime.
  angular: {
    provider: 'delegate',
    run: 'npm create @angular@19 {name} -- --defaults --skip-git --skip-install --style=css --ssr=false',
    start: 'npm start',
    label: 'Angular 19 (CLI, standalone)'
  },
  // Next.js has its own scaffolder (not create-vite). Pinned @16 (Node >=20.9). Tailwind/AGENTS.md
  // off — fiddles are plain-CSS sandboxes with their own CLAUDE.md. `finalizeFiddle` then rewrites
  // next.config.ts for static export so `fiddle publish` can serve it under /f/next/<name>/.
  // Dev runs on 5173 so the injected Playwright config (baseURL :5173) works unchanged.
  next: {
    provider: 'delegate',
    run: 'npm_config_yes=true npx create-next-app@16 {name} --ts --app --eslint --src-dir --import-alias "@/*" --no-tailwind --no-agents-md --no-react-compiler --use-npm --skip-install --disable-git --yes',
    start: 'npm run dev -- --port 5173',
    label: 'Next.js 16 (App Router, static export)',
    lowercase: true // create-next-app refuses "fiddle-0001-HelloNext"
  },
  vue: vite('vue-ts', 'Vue 3 + Vite (TS)'),
  svelte: vite('svelte-ts', 'Svelte + Vite (TS)'),
  solid: vite('solid-ts', 'Solid + Vite (TS)'),
  preact: vite('preact-ts', 'Preact + Vite (TS)'),
  lit: vite('lit-ts', 'Lit + Vite (TS)'),
  qwik: vite('qwik-ts', 'Qwik + Vite (TS)'),
  vanilla: vite('vanilla-ts', 'Vanilla + Vite (TS)'),

  // ── builtin → fiddle's own curated templates (no canonical create-X) ──
  three: builtin('three', 'three.js + Vite'),
  d3: builtin('d3', 'D3 + Vite'),
  rxjs: builtin('rxjs', 'RxJS + Vite'),
  svg: builtin('svg', 'SVG animation + Vite'),
  tween: builtin('tween', 'tween.js + Vite'),
  node: builtin('node', 'Node script', 'node index.mjs')
}
