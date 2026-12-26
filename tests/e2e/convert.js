// Converts a camcorder-style sample in Chrome. Needs ffmpeg and Google Chrome.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { build, preview } from 'vite'

const folder = mkdtempSync(join(tmpdir(), 'mts-'))
const sample = join(folder, '00000.MTS')
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', ...args])

// AVCHD: interlaced H.264 and AC-3 audio in 192-byte transport packets.
ffmpeg(
  ...['-f', 'lavfi', '-i', 'testsrc2=size=1920x1080:rate=25'],
  ...['-f', 'lavfi', '-i', 'sine=sample_rate=48000', '-t', '4', '-ac', '2'],
  ...['-c:v', 'libx264', '-flags', '+ildct+ilme', '-pix_fmt', 'yuv420p'],
  ...['-c:a', 'ac3', '-f', 'mpegts', '-mpegts_m2ts_mode', '1', sample],
)
execFileSync('zip', ['-q', '-j', join(folder, 'card.zip'), sample])

await build({ logLevel: 'error' })
const server = await preview({ preview: { port: 4174 } })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  const errors = []
  const requests = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('request', (request) => requests.push(request.url()))
  // Without the folder picker, the test can read the MP4 as a download.
  await page.addInitScript(() => delete window.showDirectoryPicker)
  await page.goto(server.resolvedUrls.local[0])
  // The logo must load when the site is served from a subfolder.
  assert.ok(await page.locator('header img').evaluate((image) => image.naturalWidth > 0))
  // A radius class that Espresso does not define gives square corners.
  const dropArea = page.locator('.border-dashed')
  assert.equal(await dropArea.evaluate((node) => getComputedStyle(node).borderRadius), '12px')
  // iPadOS greys out MTS files when the picker has a type filter.
  assert.equal(await page.locator('input[type=file]').getAttribute('accept'), null)
  await page.locator('input[type=file]').setInputFiles(join(folder, 'card.zip'))
  await page.getByRole('button', { name: 'Convert' }).click()
  await page.getByText(/^(Done|Failed)$/).waitFor({ timeout: 120000 })
  assert.equal(await page.getByText(/^(Done|Failed)$/).innerText(), 'Done')

  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download' }).click()
  const result = join(folder, 'result.mp4')
  await (await downloading).saveAs(result)

  const probe = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-of', 'json', '-show_streams', '-show_format', result]),
  )
  assert.deepEqual(probe.streams.map((stream) => stream.codec_name).sort(), ['aac', 'h264'])
  assert.ok(Math.abs(probe.format.duration - 4) < 0.2, `duration ${probe.format.duration}`)
  ffmpeg('-i', result, '-f', 'null', '-')

  // A second clip with the same name, so the ZIP has to number one of them.
  await page.locator('input[type=file]').setInputFiles(sample)
  await page.getByRole('button', { name: 'Convert' }).click()
  const downloadAll = page.getByRole('button', { name: 'Download all' })
  await downloadAll.waitFor({ timeout: 120000 })
  await page.screenshot({ path: join(folder, 'app.png') })
  const zipping = page.waitForEvent('download')
  await downloadAll.click()
  const archive = join(folder, 'rewrap.zip')
  await (await zipping).saveAs(archive)
  const names = execFileSync('unzip', ['-Z1', archive]).toString().trim().split('\n')
  assert.deepEqual(names, ['00000.mp4', '00000 (2).mp4'])

  // The folder path, with the browser's private file system as the folder.
  const folderPage = await browser.newPage()
  folderPage.on('pageerror', (error) => errors.push(error.message))
  await folderPage.addInitScript(() => {
    window.showDirectoryPicker = () => navigator.storage.getDirectory()
  })
  await folderPage.goto(server.resolvedUrls.local[0])
  await folderPage.locator('input[type=file]').setInputFiles(sample)
  await folderPage.getByRole('button', { name: 'Output folder' }).click()
  await folderPage.getByRole('button', { name: 'Convert' }).click()
  await folderPage.getByText('00000.mp4', { exact: true }).waitFor({ timeout: 120000 })
  const savedSize = await folderPage.evaluate(async () => {
    const root = await navigator.storage.getDirectory()
    return (await (await root.getFileHandle('00000.mp4')).getFile()).size
  })
  assert.ok(Math.abs(savedSize - statSync(result).size) < 100000, `saved ${savedSize} bytes`)

  assert.deepEqual(errors, [])
  const origin = new URL(server.resolvedUrls.local[0]).origin
  const outside = requests.filter((url) => !url.startsWith(origin) && !/^(blob|data):/.test(url))
  assert.deepEqual(outside, [])
  console.log(`Passed. Screenshot: ${join(folder, 'app.png')}`)
} finally {
  await browser.close()
  server.httpServer.close()
}
