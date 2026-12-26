/** Copy text with the async clipboard. It needs a secure context (https or localhost) and a user click. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

const copyTimers = new WeakMap<HTMLElement, number>()

async function copyCode(button: HTMLElement): Promise<void> {
  const text = button.dataset.copyText ?? button.closest('figure')?.querySelector('pre')?.textContent
  if (!text || !(await copyText(text))) return
  const status = button.querySelector('[data-copy-status]')
  button.setAttribute('data-copied', '')
  // A button named by its visible text has no label to swap: the status message says it was copied.
  const labelled = button.hasAttribute('aria-label')
  if (labelled) button.setAttribute('aria-label', 'Copied')
  if (status) status.textContent = 'Copied to clipboard'
  window.clearTimeout(copyTimers.get(button))
  copyTimers.set(
    button,
    window.setTimeout(() => {
      button.removeAttribute('data-copied')
      if (labelled) button.setAttribute('aria-label', 'Copy code')
      if (status) status.textContent = ''
    }, 1800),
  )
}

// One listener for every copy button on every page. A module runs once, also across ClientRouter navigations.
document.addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-copy]') : null
  if (button) void copyCode(button)
})
