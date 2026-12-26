// Tests the library against the oldest and newest supported Astro, in a temporary copy of the repo.
import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { output, root, run } from './run.js'

const files = output('git', ['ls-files', '--cached', '--others', '--exclude-standard']).split('\n')

for (const version of ['5.0.0', '6', 'latest']) {
  console.log(`\n=== astro@${version} ===`)
  const dir = mkdtempSync(join(tmpdir(), 'astro-eclipse-versions-'))
  try {
    for (const file of files) {
      mkdirSync(dirname(join(dir, file)), { recursive: true })
      cpSync(join(root, file), join(dir, file))
    }
    const options = { cwd: dir, env: { ...process.env, ASTRO_VERSION: version } }
    run('npm', ['pkg', 'set', `overrides.astro=${version}`], options)
    run('bun', ['install'], options)
    run('bun', ['run', '--filter', 'penumbra-core', 'build'], options)
    run('bun', ['run', '--filter', 'astro-eclipse', 'typecheck'], options)
    run('bun', ['run', 'test'], options)
    run('bun', ['run', 'build:lib'], options)
    run('bun', ['run', 'test:pack'], options)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
