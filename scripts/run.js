// Shared by the local check, release and deploy scripts.
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

export const root = resolve(import.meta.dirname, '..')

export const run = (command, args, options = {}) => {
  console.log(`\n$ ${command} ${args.join(' ')}`)
  execFileSync(command, args, { cwd: root, stdio: 'inherit', ...options })
}

export const output = (command, args, options = {}) =>
  execFileSync(command, args, { cwd: root, encoding: 'utf8', ...options }).trim()

export const fail = (message) => {
  console.error(`\n${message}`)
  process.exit(1)
}

/** Releases and deploys ship exactly what is on origin/main. */
export function requireCleanMain() {
  if (output('git', ['status', '--porcelain'])) fail('The working tree is not clean.')
  if (output('git', ['branch', '--show-current']) !== 'main') fail('Switch to main first.')
  run('git', ['fetch', '--quiet', 'origin', 'main'])
  if (output('git', ['rev-parse', 'HEAD']) !== output('git', ['rev-parse', 'origin/main'])) {
    fail('main differs from origin/main. Pull or push first.')
  }
}
