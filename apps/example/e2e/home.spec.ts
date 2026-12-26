import { expect, test } from '@playwright/test'

test.describe('home code blocks', () => {
  test('are highlighted, as wide as the column, and can be copied', async ({ page }) => {
    await page.addInitScript(() => {
      const copied: string[] = []
      ;(window as unknown as { __copied: string[] }).__copied = copied
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: (text: string) => Promise.resolve(void copied.push(text)) },
        configurable: true,
      })
    })
    await page.goto('/')
    const blocks = page.locator('.codeblock')
    expect(await blocks.count()).toBe(3)
    await expect(blocks.nth(1).locator('.tok-str').first()).toBeVisible()
    await expect(blocks.nth(1).locator('.tok-kw').first()).toBeVisible()
    // Full width: the block fills its parent and the copy button sits at the right edge.
    const block = await blocks.nth(1).boundingBox()
    const parent = await blocks.nth(1).locator('xpath=..').boundingBox()
    expect(Math.abs(block!.width - parent!.width)).toBeLessThan(2)
    const button = await blocks.nth(1).locator('[data-copy]').boundingBox()
    expect(block!.x + block!.width - (button!.x + button!.width)).toBeLessThan(16)
    await blocks.nth(1).locator('[data-copy]').click()
    const copied = await page.evaluate(() => (window as unknown as { __copied: string[] }).__copied)
    expect(copied[0]).toContain("import eclipse from 'astro-eclipse'")
  })

  test('the hero copies the install command and the AI prompt', async ({ page }) => {
    await page.addInitScript(() => {
      const copied: string[] = []
      ;(window as unknown as { __copied: string[] }).__copied = copied
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: (text: string) => Promise.resolve(void copied.push(text)) },
        configurable: true,
      })
    })
    await page.goto('/')
    await page.getByRole('button', { name: 'npm install astro-eclipse' }).click()
    await page.getByRole('button', { name: 'Copy prompt for AI' }).click()
    const copied = await page.evaluate(() => (window as unknown as { __copied: string[] }).__copied)
    expect(copied[0]).toBe('npm install astro-eclipse')
    expect(copied[1]).toContain('/llms.txt')
  })

  test('llms.txt is served as text and lists the effects', async ({ request }) => {
    const response = await request.get('/llms.txt')
    expect(response.ok()).toBe(true)
    const text = await response.text()
    expect(text).toContain('npm install astro-eclipse')
    expect(text).toContain('- `ripple`:')
  })
})

test('search engines get a canonical URL, a social card, structured data and a sitemap', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://astro-eclipse-demo.vercel.app/')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\.png$/)
  const data = await page.locator('script[type="application/ld+json"]').textContent()
  expect(JSON.parse(data!)).toMatchObject({ '@type': 'SoftwareSourceCode', name: 'Astro Eclipse' })
  expect((await request.get('/og.png')).ok()).toBe(true)
  expect(await (await request.get('/robots.txt')).text()).toContain('/sitemap.xml')
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/gallery</loc>')
  await page.goto('/forced')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
})

test('the header switches between system, light and dark, and remembers it', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const header = page.getByRole('group', { name: 'Color theme' })
  await expect(header.getByRole('button', { name: 'System theme' })).toHaveAttribute('aria-pressed', 'true')
  await header.getByRole('button', { name: 'Dark theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(header.getByRole('button', { name: 'Dark theme' })).toHaveAttribute('aria-pressed', 'true')
  await header.getByRole('button', { name: 'Light theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await header.getByRole('button', { name: 'System theme' }).click()
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('a gallery link can pick the effect', async ({ page }) => {
  await page.goto('/gallery?animation=ripple')
  await expect(page.locator('#effect')).toHaveValue('ripple')
  await page.locator('#effect').selectOption('wipe')
  await expect(page).toHaveURL(/animation=wipe/)
})
