// Publishes the versions in the package manifests from this machine: npm, git tag and GitHub release.
// Asks nothing itself; npm asks for the one-time password. Run: bun run release
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { fail, output, requireCleanMain, root, run } from './run.js'

const manifest = (name) => JSON.parse(readFileSync(join(root, 'packages', name, 'package.json'), 'utf8'))

const published = (name, version) => {
  try {
    return output('npm', ['view', `${name}@${version}`, 'version'], { stdio: 'pipe' }) === version
  } catch (error) {
    if (String(error.stderr).includes('E404')) return false
    throw error
  }
}

requireCleanMain()

const { version } = manifest('astro-eclipse')
const changelog = readFileSync(join(root, 'packages/astro-eclipse/CHANGELOG.md'), 'utf8')
const section = changelog.split(/^## /m).find((part) => part.startsWith(`[${version}]`))
if (!section) fail(`CHANGELOG.md has no section for ${version}.`)

run('bun', ['run', 'check'])
run('bun', ['run', 'test:astro'])

// The core goes first: astro-eclipse depends on it.
for (const directory of ['core', 'astro-eclipse']) {
  const { name, version } = manifest(directory)
  if (published(name, version)) console.log(`${name}@${version} is already on npm`)
  else run('npm', ['publish', '--access', 'public', '--ignore-scripts'], { cwd: join(root, 'packages', directory) })
}

if (!output('git', ['tag', '--list', version])) run('git', ['tag', version])
run('git', ['push', 'origin', version])

try {
  output('gh', ['release', 'view', version], { stdio: 'pipe' })
  console.log(`GitHub release ${version} already exists`)
} catch {
  const notes = join(mkdtempSync(join(tmpdir(), 'release-')), 'notes.md')
  const body = section
    .split('\n')
    .slice(1)
    .join('\n')
    .split(/^\[.*\]: /m)[0]
    .trim()
  writeFileSync(notes, `${body}\n\n[npm](https://www.npmjs.com/package/astro-eclipse/v/${version})\n`)
  run('gh', ['release', 'create', version, '--verify-tag', '--title', version, '--notes-file', notes])
}
