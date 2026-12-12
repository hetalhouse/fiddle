import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildManifest, shellHtml } from '../src/portfolio.ts'

test('buildManifest sorts by framework and shapes url + thumb', () => {
  const m = buildManifest([
    { framework: 'vue', name: 'fiddle-0001-b', friendly: 'b', hasThumb: false },
    { framework: 'three', name: 'fiddle-0001-a', friendly: 'a', hasThumb: true }
  ])
  assert.equal(m[0].framework, 'three') // sorted ahead of vue
  assert.equal(m[0].url, 'f/three/fiddle-0001-a/') // directory, not index.html — so SPA routers match home
  assert.equal(m[0].thumb, 'thumbs/three__fiddle-0001-a.png')
  assert.equal(m[1].thumb, null) // no thumbnail → null, not a broken path
})

test('shellHtml is self-contained and embeds the fiddles', () => {
  const html = shellHtml(
    buildManifest([{ framework: 'three', name: 'fiddle-0001-a', friendly: 'spin', hasThumb: false }])
  )
  assert.match(html, /<!doctype html>/i)
  assert.match(html, /fiddle-0001-a/) // deep-link target
  assert.match(html, /spin/) // friendly label
  assert.doesNotMatch(html, /<script[^>]+src=/) // no external scripts — deploys to any static host offline
})

test('README metadata flows into the manifest; hostile text cannot break the inline script', () => {
  const m = buildManifest([
    {
      framework: 'three',
      name: 'fiddle-0001-a',
      friendly: 'a',
      hasThumb: false,
      meta: {
        title: 'Planet Tween',
        desc: 'evil </script><img src=x onerror=alert(1)> description',
        date: '01/18/2016',
        tags: ['three.js'],
        fork: 'fiddle-0000-parent',
        pen: 'https://codepen.io/x'
      }
    }
  ])
  assert.equal(m[0].title, 'Planet Tween')
  assert.equal(m[0].fork, 'fiddle-0000-parent')
  const html = shellHtml(m)
  // the ONLY "</script>" in the page is the shell's own closing tag — README text
  // is embedded with `<` escaped, so it can't terminate the script element.
  assert.equal(html.split('</script>').length, 2)
  assert.match(html, /\\u003c\/script/) // the hostile desc arrived, escaped
})

test('empty meta fields are omitted from the manifest (kept lean)', () => {
  const m = buildManifest([
    { framework: 'vue', name: 'fiddle-0001-b', friendly: 'b', hasThumb: false, meta: null }
  ])
  assert.ok(!('title' in m[0]) && !('desc' in m[0]) && !('tags' in m[0]))
})

test('shellHtml uses the Flatly palette with Lato embedded — no external font requests, no leftover phosphor green', () => {
  const html = shellHtml(buildManifest([{ framework: 'three', name: 'fiddle-0001-a', friendly: 'spin', hasThumb: false }]))
  assert.match(html, /--phos:#0f7360/) // Flatly teal accent
  assert.match(html, /--phos-bg:#2c3e50/) // navy header band
  assert.match(html, /font-family:"Lato";font-style:normal;font-weight:400/)
  assert.doesNotMatch(html, /font-family:"Lato";font-style:normal;font-weight:700/) // unused → not embedded (~31 KB saved)
  assert.match(html, /src:url\(data:font\/woff2;base64,[A-Za-z0-9+/=]{1000,}\)/) // embedded, not fetched
  assert.doesNotMatch(html, /fonts\.(googleapis|gstatic)\.com/) // self-contained: no third-party font host
  assert.doesNotMatch(html, /<link[^>]+(stylesheet|preload)/) // …and no extra requests of any kind
  assert.doesNotMatch(html, /33ff33|51,\s*255,\s*51/i) // the old phosphor green is gone, including glows
})

test('latoFaceCss emits the requested weights (both by default) and is cached', async () => {
  const { latoFaceCss } = await import('../src/fonts.ts')
  const both = latoFaceCss()
  assert.equal((both.match(/@font-face/g) ?? []).length, 2)
  assert.equal((latoFaceCss([400]).match(/@font-face/g) ?? []).length, 1)
  assert.equal(latoFaceCss([400, 700]), both) // second call returns the cached string
})

test('source view: file-tree rail, open-file tabs, line-number gutter, deep links — and the inline script still compiles', async () => {
  const { Script } = await import('node:vm')
  const html = shellHtml(buildManifest([{ framework: 'react', name: 'fiddle-0001-a', friendly: 'a', hasThumb: false }]))
  assert.match(html, /id="ftree"/) // the tree rail
  assert.match(html, /id="gut"/) // line-number gutter
  assert.match(html, /id="cfiles"/) // phone "☰ Files" drawer toggle
  assert.match(html, /function buildTree\(/) // tree is built client-side from files[] — no manifest change
  assert.match(html, /seg\.slice\(2\)/) // #framework/name/path/to/file deep links
  assert.doesNotMatch(html, /<script[^>]+src=/) // still self-contained: highlighting is built in, no CDN
  // The page's JS lives in a TS template literal, so one bad backslash/backtick would break the
  // whole gallery at runtime. Compile every inline script to catch that here instead.
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])
  assert.ok(scripts.length >= 1)
  for (const s of scripts) assert.doesNotThrow(() => new Script(s))
  // the syntax-colour tokenizer's backslashes survived the template literal intact
  assert.match(html, /\\\\\./) // `\\.` inside the string-literal alternative
})
