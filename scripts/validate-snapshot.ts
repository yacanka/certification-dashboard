import { lstat, readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { parseSnapshot, SNAPSHOT_FILE } from '../src/snapshot.ts'

const publicDir = new URL('../public/', import.meta.url)

async function publicationFile() {
  const publicEntries = await listDirectory(publicDir)
  if (!publicEntries.length) return null
  if (!(await lstat(publicDir)).isDirectory()) {
    throw new Error('The public path must be a real directory.')
  }
  if (publicEntries.length !== 1 || publicEntries[0] !== 'data') {
    throw new Error('Only the dashboard snapshot is allowed in public/.')
  }

  const dataDir = new URL('data/', publicDir)
  if (!(await lstat(dataDir)).isDirectory()) {
    throw new Error('The public/data path must be a real directory.')
  }
  const files = await listDirectory(dataDir)
  const snapshot = new URL(SNAPSHOT_FILE, publicDir)
  if (!files.length) return null
  if (files.length !== 1 || !(await lstat(snapshot)).isFile()) {
    throw new Error('Only the dashboard snapshot is allowed in public/data/.')
  }
  return fileURLToPath(snapshot)
}

async function listDirectory(directory: URL) {
  try {
    return await readdir(directory)
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') return []
    throw error
  }
}

try {
  const [argument, ...extra] = process.argv.slice(2)
  if (!argument || extra.length) {
    throw new Error('Usage: npm run validate:snapshot -- <certification-dashboard.json>')
  }
  const source = argument === '--publication' ? await publicationFile() : argument
  if (source) {
    const snapshot = parseSnapshot(JSON.parse(await readFile(source, 'utf8')))
    console.log(`Valid dashboard snapshot with ${snapshot.projects.length} project(s).`)
  } else {
    console.log('No dashboard snapshot to publish.')
  }
} catch (error) {
  // JSON parser errors can quote file contents. Keep those out of workflow logs.
  const message =
    error instanceof SyntaxError
      ? 'Invalid dashboard JSON.'
      : error instanceof Error
        ? error.message
        : 'Cannot validate the dashboard snapshot.'
  console.error(message)
  process.exitCode = 1
}
