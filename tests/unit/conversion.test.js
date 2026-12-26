import { describe, expect, it } from 'vitest'
import { Clip } from '../../src/clips/Clip.js'
import { ConversionQueue } from '../../src/conversion/ConversionQueue.js'
import { assertAllTracksKept } from '../../src/conversion/convertToMp4.js'

const clip = (path) => new Clip({ path, size: 1, read: async () => path })
const destination = {
  async save(name, write) {
    await write({})
    return { name }
  },
}

describe('ConversionQueue', () => {
  it('continues after a failed clip and retries it on the next run', async () => {
    let isBroken = true
    const queue = new ConversionQueue(async (blob) => {
      if (blob === 'bad.MTS' && isBroken) throw new Error('broken')
    })
    const clips = [clip('bad.MTS'), clip('good.MTS')]

    await queue.run(clips, destination)
    expect(clips.map((each) => each.status)).toEqual(['failed', 'done'])
    expect(clips[0].error).toBe('broken')

    isBroken = false
    await queue.run(clips, destination)
    expect(clips[0].status).toBe('done')
  })
})

describe('assertAllTracksKept', () => {
  it('fails when a track is lost', () => {
    const discardedTracks = [{ track: { type: 'audio' }, reason: 'no_encodable_target_codec' }]
    expect(() => assertAllTracksKept({ isValid: true, discardedTracks })).toThrow('audio')
  })
})
