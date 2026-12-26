// Builds the demo and the docs on this machine and uploads them to Vercel, so no build minutes are used.
// Run: bun run deploy [demo] [docs]
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { fail, requireCleanMain, root, run } from './run.js'

const apps = {
  demo: {
    dir: 'apps/example',
    url: 'https://astro-eclipse-demo.vercel.app',
    paths: ['/', '/llms.txt', '/robots.txt', '/sitemap.xml'],
  },
  docs: { dir: 'apps/docs', url: 'https://astro-eclipse-docs.vercel.app', paths: ['/', '/llms.txt', '/robots.txt'] },
}

const chosen = process.argv.slice(2).length > 0 ? process.argv.slice(2) : Object.keys(apps)
if (chosen.some((name) => !apps[name])) fail(`Unknown app. Use: ${Object.keys(apps).join(', ')}`)

requireCleanMain()
run('bun', ['run', 'check'])

for (const name of chosen) {
  const { dir, url, paths } = apps[name]
  // Written by `vercel link`, run once inside the app directory.
  const link = JSON.parse(readFileSync(join(root, dir, '.vercel/project.json'), 'utf8'))
  const options = { env: { ...process.env, VERCEL_ORG_ID: link.orgId, VERCEL_PROJECT_ID: link.projectId } }
  run('vercel', ['pull', '--yes', '--environment=production'], options)
  run('vercel', ['build', '--prod'], options)
  run('vercel', ['deploy', '--prebuilt', '--prod'], options)
  for (const path of paths) {
    const response = await fetch(url + path)
    console.log(`${response.status} ${url}${path}`)
    if (!response.ok) fail(`${url}${path} is not served.`)
  }
}
