import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { createList, item, signUp } from './helpers'

async function scan(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`)).toEqual([])
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no accessibility violations in ${colorScheme} mode`, async ({ browser }) => {
    // Reduced motion, so colors are not measured halfway through a fade.
    const page = await (await browser.newContext({ colorScheme, reducedMotion: 'reduce' })).newPage()
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme)
    await scan(page)
    await page.goto('/nope')
    await scan(page)
    await page.goto('/signup')
    await page.getByRole('button', { name: 'Create account' }).click()
    await scan(page)
    await signUp(page)
    await scan(page)
    await createList(page, 'Launch', ['One', 'Two'])
    await item(page, 'One').click()
    await scan(page)
    await page.getByRole('button', { name: 'Edit Two' }).click()
    await scan(page)
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Delete list' }).click()
    await scan(page)
  })
}

test('keyboard focus is never lost', async ({ page }) => {
  await signUp(page)
  await createList(page, 'Launch', ['One', 'Two'])

  await item(page, 'One').focus()
  await page.keyboard.press('Space')
  await expect(item(page, 'One')).toBeChecked()
  await expect(item(page, 'One')).toBeFocused()

  const edit = page.getByRole('button', { name: 'Edit Two' })
  await edit.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Item text')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(edit).toBeFocused()

  const deleteList = page.getByRole('button', { name: 'Delete list' })
  await deleteList.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  await expect(deleteList).toBeFocused()

  await page.getByRole('button', { name: 'Delete Two' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Launch' })).toBeFocused()
})

test('theme choice is remembered', async ({ page }) => {
  await page.goto('/')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Switch between light and dark mode' }).click()
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await page.goto('/login')
  await expect(html).toHaveAttribute('data-theme', 'dark')
})
