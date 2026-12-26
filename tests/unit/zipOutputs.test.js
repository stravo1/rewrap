import { BlobReader, ZipReader } from '@zip.js/zip.js'
import { describe, expect, it } from 'vitest'
import { zipOutputs } from '../../src/output/zipOutputs.js'

describe('zipOutputs', () => {
  it('keeps both files when two names are equal', async () => {
    const output = { name: '00000.mp4', blob: new Blob(['video']) }
    const zip = await zipOutputs([output, output])
    const entries = await new ZipReader(new BlobReader(zip)).getEntries()
    expect(entries.map((entry) => entry.filename)).toEqual(['00000.mp4', '00000 (2).mp4'])
  })
})
