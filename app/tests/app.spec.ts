import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', (response) => { if (response.status() === 404) errors.push(`404 ${response.url()}`) })
  return errors
}

test('основной цикл, детали, история и сохранение после перезагрузки', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Мои часы английского' })).toBeVisible()
  await expect(page.getByText('45 ч накоплено')).toBeVisible()

  await page.getByRole('button', { name: '+1 ч', exact: true }).click()
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
  await expect(page.getByText('46 ч накоплено')).toBeVisible()
  await expect(page.getByText('Запись сохранена')).toBeVisible()
  await page.reload()
  await expect(page.getByText('46 ч накоплено')).toBeVisible()
  await expect(page.locator('.counter-value strong')).toHaveText('1')

  await page.getByRole('button', { name: '+30 мин', exact: true }).click()
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
  await page.getByRole('button', { name: /Детали: Видео/ }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await dialog.getByLabel('Минуты', { exact: true }).fill('45')
  await dialog.getByRole('button', { name: 'Чтение', exact: true }).click()
  await dialog.getByPlaceholder('Например, Extra English').fill('The Little Prince')
  await dialog.getByRole('button', { name: 'Сохранить', exact: true }).click()
  await expect(page.locator('.details-trigger')).toContainText('Чтение')
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
  await expect(page.getByText('47,25 ч накоплено')).toBeVisible()

  await page.getByRole('button', { name: 'Статистика', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Статистика', exact: true })).toBeVisible()
  await expect(page.getByText('2,25 ч за месяц')).toBeVisible()
  await expect(page.getByText('Чтение · 45 мин')).toBeVisible()
  await expect(page.getByText(/The Little Prince/)).toBeVisible()

  await page.getByRole('button', { name: /Изменить запись/ }).first().click()
  const editDialog = page.getByRole('dialog')
  await editDialog.getByLabel('Минуты', { exact: true }).fill('30')
  await editDialog.getByRole('button', { name: 'Сохранить', exact: true }).click()
  await expect(page.getByText('Чтение · 30 мин')).toBeVisible()
  await expect(page.getByText('2 ч за месяц')).toBeVisible()

  await page.getByRole('button', { name: 'Предыдущий месяц' }).click()
  await expect(page.getByText('0 ч за месяц')).toBeVisible()
  await page.getByRole('button', { name: 'Следующий месяц' }).click()
  await expect(page.getByText('2 ч за месяц')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  expect(errors).toEqual([])
})

test('настройки, звук, отключение цели, экспорт и импорт', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  await page.getByRole('button', { name: '+15 мин', exact: true }).click()
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
  await page.getByRole('button', { name: 'Настройки', exact: true }).click()
  await expect(page.getByLabel('Уже накоплено часов')).toHaveValue('45')
  await page.getByLabel('Прослушать: Тихий колокольчик').click()
  await page.getByLabel('Тихий колокольчик', { exact: true }).check()
  await page.getByLabel('Цель месяца в часах').fill('0')
  await page.getByRole('button', { name: 'Сохранить настройки' }).click()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Скачать копию' }).click()
  const download = await downloadPromise
  const path = await download.path()
  const backup = JSON.parse(await readFile(path!, 'utf8'))
  expect(backup.entries).toHaveLength(1)
  expect(backup.settings.initialMinutes).toBe(2700)
  expect(backup.settings.sound).toBe('chime')

  backup.settings.initialMinutes = 600
  backup.entries = []
  await page.getByLabel('Файл резервной копии').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) })
  await expect(page.getByLabel('Уже накоплено часов')).toHaveValue('10')
  await page.getByRole('button', { name: 'Статистика', exact: true }).click()
  await expect(page.getByText('Цель месяца', { exact: true })).toHaveCount(0)
  await expect(page.getByText('Записей пока нет')).toBeVisible()
  expect(errors).toEqual([])
})

test('визуальные состояния на телефоне и десктопе без ошибок и переполнения', async ({ page }) => {
  const errors = watchErrors(page)
  await page.addInitScript(() => {
    const key = (offset: number) => { const date = new Date(); date.setDate(date.getDate() + offset); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` }
    const entry = (offset: number, minutes: number, type: string, title: string, id: string) => ({ id, date: key(offset), minutes, type, title, createdAt: new Date(Date.now() + offset * 86400000).toISOString() })
    localStorage.setItem('english-hours-data-v1', JSON.stringify({ version: 1, settings: { initialMinutes: 2700, monthlyGoalMinutes: 3600, sound: 'off', vibration: false }, entries: [entry(0, 150, 'video', 'Extra English', 'a'), entry(-1, 90, 'audio', 'Podcast', 'b'), entry(-2, 180, 'video', '', 'c'), entry(-4, 30, 'reading', 'Short story', 'd'), entry(-7, 60, 'speaking', '', 'e'), entry(-12, 45, 'video', '', 'f')] }))
  })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'test-results/home-mobile.png', fullPage: true })
  await page.screenshot({ path: 'test-results/home-viewport.png', fullPage: false })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.getByRole('button', { name: /Детали: Видео/ }).click()
  await page.screenshot({ path: 'test-results/details-mobile.png', fullPage: true })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.getByRole('button', { name: 'Статистика', exact: true }).click()
  await page.screenshot({ path: 'test-results/stats-mobile.png', fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Настройки', exact: true }).click()
  await page.screenshot({ path: 'test-results/settings-mobile.png', fullPage: true })

  await page.setViewportSize({ width: 375, height: 812 })
  await page.getByRole('button', { name: 'Главная', exact: true }).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.screenshot({ path: 'test-results/home-375.png', fullPage: true })
  for (const width of [768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  }
  await page.screenshot({ path: 'test-results/home-desktop.png', fullPage: true })
  const metrics = await page.evaluate(() => ({ resources: performance.getEntriesByType('resource').length, bytes: performance.getEntriesByType('resource').reduce((sum, item) => sum + ((item as PerformanceResourceTiming).encodedBodySize || 0), 0) }))
  console.log(`Performance: ${metrics.resources} resources, ${metrics.bytes} encoded bytes`)
  expect(errors).toEqual([])
})


test('удаление отдельной записи и полный сброс с подтверждением', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  await page.getByRole('button', { name: '+15 мин', exact: true }).click()
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
  await page.getByRole('button', { name: 'Статистика', exact: true }).click()
  await page.getByRole('button', { name: /Изменить запись/ }).click()
  await page.getByRole('button', { name: 'Удалить запись' }).click()
  await page.getByRole('button', { name: 'Подтвердить удаление' }).click()
  await expect(page.getByText('Записей пока нет')).toBeVisible()

  await page.getByRole('button', { name: 'Настройки', exact: true }).click()
  await page.getByRole('button', { name: 'Удалить все записи и настройки' }).click()
  await expect(page.getByRole('alertdialog')).toBeVisible()
  await page.getByRole('button', { name: 'Отмена' }).click()
  await expect(page.getByRole('alertdialog')).toHaveCount(0)
  await page.getByRole('button', { name: 'Удалить все записи и настройки' }).click()
  await page.getByRole('button', { name: 'Удалить всё' }).click()
  await page.getByRole('button', { name: 'Главная', exact: true }).click()
  await expect(page.getByText('0 ч накоплено')).toBeVisible()
  expect(errors).toEqual([])
})
