import { EncodedPacket } from 'mediabunny'
import { describe, expect, it } from 'vitest'
import { joinFieldPairs } from '../../src/conversion/joinFieldPairs.js'

const delimiter = [0, 0, 0, 1, 9, 0x30]
const packet = (bytes, timestamp, duration) =>
  new EncodedPacket(new Uint8Array(bytes), 'delta', timestamp, duration)

async function getSamples(packets) {
  const samples = []
  const source = { add: async (each) => samples.push(each), close() {} }
  joinFieldPairs(source)
  for (const each of packets) await source.add(each)
  source.close()
  return samples
}

describe('joinFieldPairs', () => {
  it('puts two fields in one sample with one delimiter', async () => {
    const samples = await getSamples([
      packet([...delimiter, 1], 0, 0),
      packet([...delimiter, 2], 0, 0.04),
    ])
    expect(samples.map((each) => [...each.data])).toEqual([[...delimiter, 1, 2]])
    expect(samples[0].duration).toBe(0.04)
  })

  it('keeps whole frames and a last single field', async () => {
    const samples = await getSamples([packet([1], 0, 0.04), packet([2], 0.04, 0)])
    expect(samples.map((each) => [...each.data])).toEqual([[1], [2]])
  })
})
