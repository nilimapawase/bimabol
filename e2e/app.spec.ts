import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const queue: string[] = []
    ;(window as unknown as { __say: (text: string) => void }).__say = (text: string) => {
      queue.push(text)
    }
    class MockRecognition {
      lang = 'mr-IN'
      continuous = false
      interimResults = false
      onstart: (() => void) | null = null
      onend: (() => void) | null = null
      onresult: ((event: unknown) => void) | null = null
      onerror: (() => void) | null = null
      start() {
        const text = queue.shift() ?? ''
        this.onstart?.()
        window.setTimeout(() => {
          if (!text) {
            this.onend?.()
            return
          }
          this.onresult?.({
            resultIndex: 0,
            results: [
              {
                0: { transcript: text, confidence: 0.95 },
                isFinal: true,
                length: 1,
              },
            ],
          })
          this.onend?.()
        }, 40)
      }
      stop() {
        this.onend?.()
      }
      abort() {
        this.onend?.()
      }
    }
    const host = window as unknown as {
      SpeechRecognition: typeof MockRecognition
      webkitSpeechRecognition: typeof MockRecognition
    }
    host.SpeechRecognition = MockRecognition
    host.webkitSpeechRecognition = MockRecognition
    window.print = () => {}
    ;(window as unknown as { speechSynthesis: SpeechSynthesis }).speechSynthesis = {
      speak() {},
      cancel() {},
      pause() {},
      resume() {},
      getVoices: () => [{ lang: 'mr-IN', name: 'Marathi' } as SpeechSynthesisVoice],
      pending: false,
      speaking: false,
      paused: false,
      onvoiceschanged: null,
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent: () => true,
    }
  })
})

async function acceptPrivacy(page: import('@playwright/test').Page) {
  const ok = page.getByRole('button', { name: /समजले/ })
  if (await ok.isVisible().catch(() => false)) await ok.click()
}

async function say(page: import('@playwright/test').Page, text: string) {
  await page.evaluate((line) => {
    ;(window as unknown as { __say: (text: string) => void }).__say(line)
  }, text)
  const mic = page.getByRole('button', { name: 'माइक' })
  if ((await mic.getAttribute('aria-pressed')) === 'true') await mic.click()
  await mic.click()
  await page.waitForTimeout(200)
}

test('routes, voice report, case actions', async ({ page }) => {
  await page.goto('/')
  await acceptPrivacy(page)
  await expect(page.getByRole('heading', { name: 'BimaBol' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'माइक' })).toBeVisible()

  await page.getByRole('link', { name: 'माहिती' }).click()
  await expect(page.getByRole('heading', { name: /माहिती/ })).toBeVisible()
  await page.getByRole('link', { name: 'डेमो' }).click()
  await page.getByRole('button', { name: /सोयाबीन/ }).first().click()
  await expect(page.locator('pre')).toContainText('soybean')

  await page.getByRole('link', { name: 'नुकसान', exact: true }).click()
  await say(page, 'माझे')
  await say(
    page,
    'आज सकाळी गारपीट झाली, माझ्या सोयाबीनचे नुकसान झाले, गाव खेडगाव.',
  )
  await expect(page.getByRole('button', { name: 'हो' })).toBeVisible()
  await page.getByRole('button', { name: 'हो' }).click()
  await expect(page.getByText('नोंद अखंड आहे')).toBeVisible()
  await expect(page.locator('a[href="tel:14447"]').first()).toBeVisible()

  await say(page, 'ZX9812')
  await page.getByRole('button', { name: /जतन/ }).click()
  await expect(page.getByText('ZX9812')).toBeVisible()

  await page.getByRole('button', { name: /विमा प्रत/ }).click()
  await page.getByRole('link', { name: /छाप/ }).click()
  await expect(page.getByText('Self-maintained farmer record')).toBeVisible()
})
