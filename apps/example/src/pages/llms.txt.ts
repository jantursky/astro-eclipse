import type { APIRoute } from 'astro'
import { transitions } from '../data/transitions'

const DOCS = 'https://astro-eclipse-docs.vercel.app'

const body = `# Astro Eclipse

> astro-eclipse is an Astro integration that switches themes with an animated View Transition. No flash on load, the choice survives ClientRouter navigation, palettes are plain CSS. Astro 5, 6 or 7, ESM only.

## Add a theme toggle to a project

1. Install with the package manager of the project, for example \`npm install astro-eclipse\`.
2. Add the integration to \`astro.config.mjs\`:

\`\`\`js
import { defineConfig } from 'astro/config'
import eclipse from 'astro-eclipse'

export default defineConfig({
  integrations: [eclipse()],
})
\`\`\`

With no options the themes are \`light\` and \`dark\`, the system preference is the default, the theme is written to \`data-theme\` on \`<html>\` and the choice is stored in \`localStorage\` under \`eclipse-theme\`.

3. The library ships no palette. Put the colors in the global CSS of the project and keep the ones it already has:

\`\`\`css
:root {
  color-scheme: light;
  --bg: #fff;
  --fg: #111;
}

:root[data-theme='dark'] {
  color-scheme: dark;
  --bg: #000;
  --fg: #eee;
}

body {
  background: var(--bg);
  color: var(--fg);
}
\`\`\`

4. Put the button in the header or layout:

\`\`\`astro
---
import { ThemeToggle } from 'astro-eclipse/components'
---

<ThemeToggle transition="circle" />
\`\`\`

5. Remove any theme script or toggle the project had before, so two of them do not fight over the theme.

## Your own control

\`\`\`ts
import { setTheme, toggleTheme } from 'astro-eclipse/client'

// The reveal starts at the click point.
button.addEventListener('click', (event) => toggleTheme({ origin: event }))

setTheme('dark', { transition: 'wipe', direction: 'down', duration: 600 })
setTheme('system')
\`\`\`

In React, Vue, Svelte or Solid islands use \`useTheme()\` from \`astro-eclipse/react\`, \`/vue\`, \`/svelte\` or \`/solid\`.

## Transitions

Pass the name as \`transition\`. An unknown name switches instantly. Reduced motion and a missing View Transitions API also switch instantly.

${transitions.map((entry) => `- \`${entry.id}\`: ${entry.description}`).join('\n')}

## Documentation

- [Getting started](${DOCS}/getting-started)
- [Config reference](${DOCS}/reference/config)
- [Client API](${DOCS}/reference/client-api)
- [ThemeToggle component](${DOCS}/guides/theme-toggle)
- [Full documentation in one file](${DOCS}/llms-full.txt)
`

export const GET: APIRoute = () => new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
