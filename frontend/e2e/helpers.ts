import { expect, type Page } from '@playwright/test'

let n = 0
export const newEmail = () => `user-${Date.now()}-${n++}@example.com`
export const PASSWORD = 'password123'

export async function fillAuth(page: Page, email: string, password = PASSWORD) {
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.locator('button[type=submit]').click()
}

export async function signUp(page: Page) {
  const email = newEmail()
  await page.goto('/signup')
  await fillAuth(page, email)
  await expect(page.getByText('No lists yet.')).toBeVisible()
  return email
}

export async function createList(page: Page, name: string, items: string[] = []) {
  await page.getByLabel('New list name').fill(name)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name })).toBeVisible()
  for (const text of items) {
    await page.getByLabel('New item').fill(text)
    await page.keyboard.press('Enter')
    await expect(item(page, text)).toBeVisible()
  }
}

export const item = (page: Page, text: string) => page.getByRole('checkbox', { name: text, exact: true })
