import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { nextNumber, resolveFiddle, frameworkDir, getEntry, inferStart, finalizeFiddle, readMeta, configureNext, isNext, nextBasePath } from '../src/core.ts'
import { resolveHome } from '../src/config.ts'

/** Point the collection home at a fresh temp dir for the next call. */
function isolate(): string {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'fiddle-test-'))
  process.env.FIDDLE_HOME = d
  return d
}

test('resolveHome honors FIDDLE_HOME', () => {
  const d = isolate()
  assert.equal(resolveHome(), d)
})

test('nextNumber: an empty framework starts at 0001', () => {
  isolate()
  assert.equal(nextNumber(frameworkDir('vue')), '0001')
})

test('nextNumber: increments from the max existing (padded)', () => {
  isolate()
  const fw = frameworkDir('three')
  fs.mkdirSync(path.join(fw, 'fiddle-0001-a'))
  fs.mkdirSync(path.join(fw, 'fiddle-0003-b'))
  assert.equal(nextNumber(fw), '0004')
})

test('resolveFiddle: by number (1 / 01 / 0001) and by friendly name', () => {
  isolate()
  const fw = frameworkDir('three')
  fs.mkdirSync(path.join(fw, 'fiddle-0002-spinner'))
  for (const n of ['2', '02', '0002', 'spinner']) {
    assert.equal(path.basename(resolveFiddle('three', n)), 'fiddle-0002-spinner')
  }
})

test('resolveFiddle: throws on an unknown name', () => {
  isolate()
  frameworkDir('three')
  assert.throws(() => resolveFiddle('three', 'nope'))
})

test('getEntry: known builtin + delegate, unknown throws', () => {
  assert.equal(getEntry('three').provider, 'builtin')
  assert.equal(getEntry('react').provider, 'delegate')
  assert.throws(() => getEntry('cobol'))
})

test('inferStart: reads existing fiddles for adopt', () => {
  const home = isolate()
  const mk = (name: string, files: Record<string, string>): string => {
    const d = path.join(home, 'x', name)
    fs.mkdirSync(d, { recursive: true })
    for (const [f, body] of Object.entries(files)) fs.writeFileSync(path.join(d, f), body)
    return d
  }
  assert.equal(inferStart(mk('dev', { 'package.json': JSON.stringify({ scripts: { dev: 'vite' } }) })), 'npm run dev')
  assert.equal(inferStart(mk('start', { 'package.json': JSON.stringify({ scripts: { start: 'x' } }) })), 'npm start')
  assert.equal(inferStart(mk('static', { 'index.html': '<html></html>' })), 'npx --yes serve -l 5173')
  assert.equal(inferStart(mk('node', { 'index.mjs': '' })), 'node index.mjs')
  assert.equal(inferStart(mk('noentry', { 'notes.txt': '' })), '') // bash/C-style: nothing runnable
})

test('finalizeFiddle: registers a scaffolded dir (the step a non-zero delegate used to skip)', () => {
  isolate()
  const dir = path.join(frameworkDir('react'), 'fiddle-0001-Demo')
  fs.mkdirSync(dir, { recursive: true })
  // a bare create-vite-style scaffold: just a package.json, no .fiddle.json/CLAUDE.md
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'demo', scripts: { dev: 'vite' } }))

  finalizeFiddle(dir, 'react', 'fiddle-0001-Demo', 'npm run dev', true)

  // .fiddle.json written with the recorded start command → `fiddle start` now works
  assert.equal(readMeta(dir).start, 'npm run dev')
  // injectDefaults ran: CLAUDE.md + Playwright wiring are present (were missing on the orphaned 0024)
  assert.ok(fs.existsSync(path.join(dir, 'CLAUDE.md')))
  assert.ok(fs.existsSync(path.join(dir, 'playwright.config.ts')))
})

test('react delegate is pinned + non-interactive-friendly (no @latest drift)', () => {
  const run = getEntry('react').run ?? ''
  assert.match(run, /create vite@\d/) // pinned to a major, not @latest
  assert.match(run, /--template react-ts/) // framework/variant stays non-interactive
  assert.doesNotMatch(run, /@latest/)
})

test('next delegate is pinned, non-interactive, and runs dev on 5173', () => {
  const e = getEntry('next')
  assert.equal(e.provider, 'delegate')
  assert.match(e.run ?? '', /create-next-app@16/) // pinned major
  assert.match(e.run ?? '', /--yes/) // no prompts
  assert.match(e.run ?? '', /--skip-install/)
  assert.match(e.start, /--port 5173/) // matches the injected Playwright baseURL
})

test('configureNext: static export + basePath from FIDDLE_BASE_PATH; nextBasePath honors the gallery mount', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'fiddle-next-'))
  fs.writeFileSync(path.join(d, 'next.config.mjs'), 'export default {}')
  assert.equal(isNext(d), true)
  configureNext(d)
  assert.equal(fs.existsSync(path.join(d, 'next.config.mjs')), false) // replaced, not duplicated
  const cfg = fs.readFileSync(path.join(d, 'next.config.ts'), 'utf8')
  assert.match(cfg, /output: 'export'/)
  assert.match(cfg, /process\.env\.FIDDLE_BASE_PATH/)
  assert.equal(nextBasePath('next', 'fiddle-0001-a', '/fiddles/'), '/fiddles/f/next/fiddle-0001-a')
  assert.equal(nextBasePath('next', 'fiddle-0001-a'), '/f/next/fiddle-0001-a')
})

test('upgradeInsecureHtml: HTTPS gallery stops blocking http:// CDN scripts (the blank ExtJS fiddles)', async () => {
  const { upgradeInsecureHtml, UPGRADE_INSECURE_META } = await import('../src/core.ts')
  // lands right after <head>, before any script that would be blocked
  const a = upgradeInsecureHtml('<html><head><script src="http://cdnjs.cloudflare.com/x.js"></script></head><body></body></html>')
  assert.ok(a.indexOf(UPGRADE_INSECURE_META) < a.indexOf('<script'))
  assert.match(a, /<head>\s*<meta http-equiv="Content-Security-Policy" content="upgrade-insecure-requests">/)
  // <head> with attributes, mixed case
  assert.ok(upgradeInsecureHtml('<HTML><HEAD lang="en"><title>t</title></HEAD></HTML>').includes('<HEAD lang="en">' + UPGRADE_INSECURE_META))
  // must not mistake <header> for <head>
  const hdr = upgradeInsecureHtml('<!DOCTYPE html><body><header>h</header></body>')
  assert.ok(hdr.startsWith('<!DOCTYPE html>' + UPGRADE_INSECURE_META)) // after the doctype, never before (quirks mode)
  // no doctype, no head: prepend
  assert.ok(upgradeInsecureHtml('<p>x</p>').startsWith(UPGRADE_INSECURE_META))
  // idempotent
  const once = upgradeInsecureHtml('<html><head></head></html>')
  assert.equal(upgradeInsecureHtml(once), once)
})

test('staticAssetsOk: a missing local script demotes the fiddle, but IE-only comment shims and CDN scripts do not', async () => {
  const { staticAssetsOk } = await import('../src/core.ts')
  const mk = (html: string, files: string[] = []) => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'fiddle-static-'))
    fs.writeFileSync(path.join(d, 'index.html'), html)
    for (const f of files) {
      fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true })
      fs.writeFileSync(path.join(d, f), '')
    }
    return d
  }
  assert.equal(staticAssetsOk(mk('<script src="app.js"></script>', ['app.js'])), true)
  assert.equal(staticAssetsOk(mk('<script src="app.js"></script>')), false) // a never-committed build artifact
  assert.equal(staticAssetsOk(mk('<script src="https://cdnjs.cloudflare.com/x.js"></script><script src="//cdn.x/y.js"></script>')), true)
  // the three.js fiddles: html5shiv/respond live in an IE conditional comment and never load on a modern browser
  const ie = '<!--[if lt IE 9]><script src="resources/js/html5shiv.js"></script><script src="resources/js/respond.min.js"></script><![endif]--><script src="app.js"></script>'
  assert.equal(staticAssetsOk(mk(ie, ['app.js'])), true)
  assert.equal(staticAssetsOk(mk(ie)), false) // …but the real script is still checked
  assert.equal(staticAssetsOk(mk('<!-- <script src="old.js"></script> -->\n<script src="app.js"></script>', ['app.js'])), true) // commented-out code
})
