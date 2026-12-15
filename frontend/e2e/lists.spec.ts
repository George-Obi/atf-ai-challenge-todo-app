import { expect, test } from '@playwright/test'
import { createList, fillAuth, item, signUp } from './helpers'

test('create, rename and delete a list', async ({ page }) => {
  await signUp(page)
  await createList(page, 'Launch')

  await page.getByRole('button', { name: 'Rename' }).click()
  await page.getByLabel('List name', { exact: true }).fill('Launch week')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Launch week' })).toBeVisible()

  await page.getByRole('button', { name: 'Delete list' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('heading', { name: 'Launch week' })).toBeVisible()

  await page.getByRole('button', { name: 'Delete list' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete list' }).click()
  await expect(page.getByText('No lists yet.')).toBeVisible()
})

test('add, edit, tick, untick and delete items', async ({ page }) => {
  await signUp(page)
  await createList(page, 'Launch', ['One', 'Two', 'Three'])
  const nav = page.getByRole('navigation', { name: 'Your lists' })
  await expect(nav).toContainText('3 open')

  await item(page, 'One').click()
  await expect(nav).toContainText('2 open')
  await expect(page.getByRole('listitem').last()).toContainText('One')

  await page.getByRole('button', { name: 'Edit Three' }).click()
  await page.getByLabel('Item text').fill('Third')
  await page.keyboard.press('Enter')
  await expect(item(page, 'Third')).toBeVisible()

  // Fast clicks must be saved in the order they were made.
  let saves = 0
  page.on('response', (r) => {
    if (r.request().method() === 'PATCH') saves++
  })
  for (let i = 0; i < 3; i++) await item(page, 'Two').click()
  await expect.poll(() => saves).toBe(3)
  await page.reload()
  await expect(item(page, 'Two')).toBeChecked()
  await expect(item(page, 'Third')).toBeVisible()

  await item(page, 'Two').click()
  await expect(item(page, 'Two')).not.toBeChecked()

  await page.getByRole('button', { name: 'Delete One' }).click()
  await expect(item(page, 'One')).toHaveCount(0)
})

test('filter items and clear completed', async ({ page }) => {
  await signUp(page)
  await createList(page, 'Launch', ['One', 'Two', 'Three'])
  await item(page, 'One').click()
  await item(page, 'Two').click()
  const show = (name: string) => page.getByRole('button', { name, exact: true }).click()

  await show('open')
  await expect(page.getByRole('checkbox')).toHaveCount(1)
  await item(page, 'Three').click()
  await expect(page.getByText('Nothing open.')).toBeVisible()

  await show('done')
  await expect(page.getByRole('checkbox')).toHaveCount(3)
  await page.getByLabel('New item').fill('Four')
  await page.keyboard.press('Enter')
  await expect(item(page, 'Four')).toBeVisible()

  await page.getByRole('button', { name: 'Clear completed' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Clear completed' }).click()
  await expect(page.getByRole('checkbox')).toHaveCount(1)
  await page.reload()
  await expect(item(page, 'Four')).toBeVisible()
  await expect(page.getByRole('checkbox')).toHaveCount(1)
})

test('a failed save is undone and explained', async ({ page }) => {
  await signUp(page)
  await createList(page, 'Launch', ['One'])
  await page.route('**/items/*', (r) => r.abort())
  await item(page, 'One').click()
  await expect(page.getByRole('alert')).toContainText('Can’t reach the server')
  await expect(item(page, 'One')).not.toBeChecked()
})

test('same lists on another device, and never for another user', async ({ page, browser }) => {
  const email = await signUp(page)
  await createList(page, 'Private plans', ['One'])
  const url = page.url()

  const phone = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage()
  await phone.goto(url)
  await fillAuth(phone, email)
  await expect(phone).toHaveURL(url)
  await expect(item(phone, 'One')).toBeVisible()
  expect(await phone.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)

  const other = await (await browser.newContext()).newPage()
  await signUp(other)
  await other.goto(url)
  await expect(other.getByText('We couldn’t find that list.')).toBeVisible()
  await expect(other.getByText('Private plans')).toHaveCount(0)
})
