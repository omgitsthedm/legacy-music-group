import { test, expect } from '@playwright/test'

test('each studio excerpt opens its own review and the music excerpt stays on the music page', async ({ page }) => {
  const home = [
    ['.studio-entry', "I can't believe Dallas has such a place.", 'Db6zSnZPYQb1UbH16'],
    ['#studio-lounge', 'But the best part is the LOUNGE. A+', 'orQWdnME51QqAPSt8'],
    ['#session-inquiry', 'The recording process was relaxed and productive.', 'YRmtKmyJuTS3xD6z8'],
  ]
  const music = [
    ['.session-lead', 'High Quality, Dope Atmosphere and the engineer was efficient and engaged.', '8S3L5SMP1UhWJXEX7'],
  ]

  for (const [route, excerpts] of [['/', home], ['/music', music], ['/spoken-word', []]]) {
    await page.goto(route)
    await expect(page.locator('main a.studio-review')).toHaveCount(excerpts.length)
    for (const [section, quote, shareId] of excerpts) {
      const link = page.locator(section).getByRole('link', { name: quote })
      const destination = 'https://maps.app.goo.gl/' + shareId
      await expect(link).toHaveAttribute('href', destination)
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link.locator('blockquote')).toHaveText('“' + quote + '”')
      await expect(link.locator('blockquote')).toHaveAttribute('cite', destination)
    }
  }
})
