import { expect, test } from '@playwright/test'
import { fillAuth, signUp } from './helpers'

test('signed-out visitors are sent to login', async ({ page }) => {
  await page.goto('/lists/1')
  await expect(page).toHaveURL('/login')
})

test('shows clear errors', async ({ page, browser }) => {
  const email = await signUp(page)
  const guest = await (await browser.newContext()).newPage()

  await guest.goto('/signup')
  await guest.getByRole('button', { name: 'Create account' }).click()
  await expect(guest.getByText('Enter your email.')).toBeVisible()
  await expect(guest.getByText('Enter your password.')).toBeVisible()
  await expect(guest.getByLabel('Email')).toBeFocused()

  await fillAuth(guest, email)
  await expect(guest.getByText('An account with this email already exists.')).toBeVisible()

  await guest.goto('/login')
  await fillAuth(guest, email, 'not-the-password')
  await expect(guest.getByText('Wrong email or password.')).toBeVisible()
})

test('session survives refresh, and an outage, until log out', async ({ page }) => {
  await signUp(page)
  await page.reload()
  await expect(page.getByText('No lists yet.')).toBeVisible()

  await page.route('**/auth/me', (r) => r.abort())
  await page.reload()
  await expect(page.getByText('You’re still logged in.')).toBeVisible()
  await page.unroute('**/auth/me')
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByText('No lists yet.')).toBeVisible()

  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page).toHaveURL('/login')
  await page.goto('/lists')
  await expect(page).toHaveURL('/login')
})

test('an invalid token goes to login', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('tickd.token', 'bad'))
  await page.goto('/lists')
  await expect(page).toHaveURL('/login')
})
