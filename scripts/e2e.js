// Runs the demo's Playwright tests in every browser that can start on this machine.
import { chromium, firefox, webkit } from 'playwright'

import { fail, run } from './run.js'

const usable = []
const missing = []
for (const [name, browser] of Object.entries({ chromium, firefox, webkit })) {
  try {
    await (await browser.launch()).close()
    usable.push(name)
  } catch {
    missing.push(name)
  }
}
if (!usable.includes('chromium')) fail('Chromium does not start. Run: bunx playwright install')

run('bun', ['run', '--filter', 'example', 'test:e2e', ...usable.map((name) => `--project=${name}`)])
if (missing.length > 0) console.warn(`\nWARNING: not tested in ${missing.join(', ')}: the browser does not start here.`)
