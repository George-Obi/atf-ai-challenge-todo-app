import { expect, test } from '@playwright/test'
import { item } from './helpers'

test.use({ timezoneId: 'America/Los_Angeles', viewport: { width: 390, height: 844 } })

test('schedule, filter, edit and clear deadlines in Lagos time', async ({ page }) => {
  const old = { id: 1, list_id: 1, text: 'Past task', is_done: false, due_date: '2000-01-01T10:00:00Z', is_overdue: true }
  const later = { id: 2, list_id: 1, text: 'Later task', is_done: false, due_date: '2099-01-04T10:00:00Z', is_overdue: false }
  let scheduled = { id: 3, list_id: 1, text: 'Midnight task', is_done: false, due_date: null as string | null, is_overdue: false }

  await page.addInitScript(() => localStorage.setItem('tickd.token', 'test-token'))
  await page.route('**/auth/me', (route) => route.fulfill({ json: { id: 1, email: 'tester@example.com' } }))
  await page.route('**/lists/', (route) => route.fulfill({ json: [{ id: 1, name: 'Launch' }] }))
  await page.route(/\/lists\/1\/items(?:\?.*)?$/, async (route) => {
    if (route.request().method() === 'POST') {
      expect(route.request().postDataJSON()).toEqual({ text: 'Midnight task', due_date: '2099-01-03T00:15:00+01:00' })
      scheduled = { ...scheduled, due_date: '2099-01-02T23:15:00Z' }
      await route.fulfill({ status: 201, json: scheduled })
      return
    }
    const date = new URL(route.request().url()).searchParams.get('due_date')
    await route.fulfill({ json: date ? (date === '2099-01-03' ? [scheduled] : []) : [old, later] })
  })
  await page.route('**/lists/1/items/upcoming', (route) => route.fulfill({ json: [scheduled, later] }))
  await page.route('**/items/1', (route) => {
    expect(route.request().postDataJSON()).toEqual({ is_done: true })
    return route.fulfill({ json: { ...old, is_done: true, is_overdue: false } })
  })
  await page.route('**/items/3', (route) => {
    const patch = route.request().postDataJSON()
    if (patch.text === 'Renamed task') {
      expect(patch).toEqual({ text: 'Renamed task', due_date: '2099-01-03T12:30:00+01:00' })
      scheduled = { ...scheduled, text: patch.text, due_date: '2099-01-03T11:30:00Z' }
    } else {
      expect(patch).toEqual({ text: 'No deadline', due_date: null })
      scheduled = { ...scheduled, text: patch.text, due_date: null }
    }
    return route.fulfill({ json: scheduled })
  })

  await page.goto('/lists/1')
  await expect(page.getByRole('heading', { name: 'Launch' })).toBeVisible()
  const due = page.getByLabel('Due date and time (WAT, optional)', { exact: true })
  const date = page.getByLabel('Filter by due date (WAT)', { exact: true })
  await page.getByLabel('New item').fill('Midnight task')
  await due.fill('2099-01-03T00:15')
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await expect(page.getByText('3 Jan 2099, 00:15 WAT')).toBeVisible()
  await expect(due).toHaveValue('')

  await page.getByRole('button', { name: 'upcoming', exact: true }).click()
  await expect(page.getByRole('checkbox').first()).toHaveAccessibleName('Midnight task')
  await expect(item(page, 'Later task')).toBeVisible()
  await expect(item(page, 'Past task')).toHaveCount(0)

  await date.fill('2099-01-03')
  await expect(page.getByRole('checkbox')).toHaveCount(1)
  await expect(item(page, 'Midnight task')).toBeVisible()
  await date.fill('2099-01-02')
  await expect(page.getByText('No items due on this date.')).toBeVisible()
  await page.getByRole('button', { name: 'Clear date' }).click()
  await expect(page.getByRole('checkbox')).toHaveCount(3)

  await page.getByRole('button', { name: 'overdue', exact: true }).click()
  await expect(item(page, 'Past task')).toBeVisible()
  await expect(page.getByText('Overdue', { exact: true }).and(page.locator('span'))).toBeVisible()
  await item(page, 'Past task').click()
  await expect(page.getByText('No overdue items.')).toBeVisible()
  await page.getByRole('button', { name: 'all', exact: true }).click()

  await page.getByRole('button', { name: 'Edit Midnight task' }).click()
  const edit = page.getByRole('listitem').filter({ has: page.getByLabel('Item text') })
  const editDue = edit.getByLabel('Due date and time (WAT, optional)')
  await expect(editDue).toHaveValue('2099-01-03T00:15')
  await editDue.fill('2099-01-03T12:30')
  await edit.getByLabel('Item text').fill('Renamed task')
  await edit.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('3 Jan 2099, 12:30 WAT')).toBeVisible()
  await page.getByRole('button', { name: 'Edit Renamed task' }).click()
  await editDue.fill('')
  await edit.getByLabel('Item text').fill('No deadline')
  await edit.getByRole('button', { name: 'Save' }).click()
  await expect(item(page, 'No deadline')).toBeVisible()
  await expect(page.getByText('3 Jan 2099, 12:30 WAT')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
})
