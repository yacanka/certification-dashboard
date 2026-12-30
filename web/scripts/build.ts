import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'
import { validate } from './validate.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
async function render(data: unknown) {
  const snapshot = validate(data)
  const result = await build({
    root,
    configFile: false,
    publicDir: false,
    envDir: false,
    plugins: [vue()],
    logLevel: 'warn',
    resolve: { alias: { '@': resolve(root, 'src') } },
    build: {
      write: false,
      cssCodeSplit: false,
      modulePreload: false,
      assetsInlineLimit: () => true,
      rolldownOptions: {
        input: resolve(root, 'src/main.ts'),
        output: { format: 'iife', codeSplitting: false }
      }
    }
  })
  if (Array.isArray(result) || !('output' in result)) throw new Error('Unexpected build output.')
  const script = result.output.find((file) => file.type === 'chunk')
  const css = result.output.find((file) => file.type === 'asset' && file.fileName.endsWith('.css'))
  if (
    !script ||
    css?.type !== 'asset' ||
    result.output.length !== 2 ||
    script.imports.length ||
    script.dynamicImports.length
  )
    throw new Error('The dashboard must be self-contained.')
  // JSON stays inert even for names containing closing script tags. Escape the outer
  // attribute separately so the macro cannot interpret markup inside the dashboard.
  const payload = JSON.stringify(snapshot).replaceAll('<', '\\u003c')
  const head =
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Certification Dashboard</title>'
  const inner =
    '<!doctype html><html lang="tr"><head>' +
    head +
    '<style>' +
    css.source +
    '</style></head><body><div id="app"></div>' +
    '<script type="application/json" id="snapshot">' +
    payload +
    '</script>' +
    '<script>' +
    script.code.replace(/<\/script/gi, '<\\/script') +
    '</script></body></html>'
  const srcdoc = inner
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
  return (
    '<!doctype html><html lang="tr"><head>' +
    head +
    '</head><body style="margin:0">\n' +
    '<iframe title="Certification Dashboard" sandbox="allow-scripts allow-downloads" style="display:block;width:100%;height:100vh;height:100dvh;border:0" srcdoc="' +
    srcdoc +
    '"></iframe>\n</body></html>'
  )
}

async function main() {
  const [flag, file, ...rest] = process.argv.slice(2)
  if (flag !== '--data' || !file || rest.length)
    throw new Error('Usage: npm run build -- --data <certification-dashboard-web.json>')
  const source = await readFile(file, 'utf8')
  let data: unknown
  try {
    data = JSON.parse(source.replace(/^\uFEFF/, ''))
  } catch {
    throw new Error('Invalid JSON file.')
  }
  const html = await render(data)
  const dir = resolve(root, 'dist')
  await mkdir(dir, { recursive: true })
  const temporary = resolve(dir, randomUUID() + '.tmp')
  await writeFile(temporary, html, { flag: 'wx' })
  await rename(temporary, resolve(dir, 'certification-dashboard.html'))
  console.log(
    'Created dist/certification-dashboard.html (' +
      Buffer.byteLength(html) +
      ' bytes). Internal use only.'
  )
}

main().catch((error) => {
  console.error(error.code ?? error.message)
  process.exitCode = 1
})
