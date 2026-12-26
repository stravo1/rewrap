import { describe, expect, it } from 'vitest'
import { FolderDestination } from '../../src/output/FolderDestination.js'

function fakeFolder(names) {
  const files = new Set(names)
  return {
    files,
    async getFileHandle(name, { create } = {}) {
      if (!files.has(name) && !create)
        throw Object.assign(new Error(), { name: 'NotFoundError' })
      files.add(name)
      return { createWritable: async () => new WritableStream() }
    },
    removeEntry: async (name) => files.delete(name),
  }
}

describe('FolderDestination', () => {
  it('never writes over a file', async () => {
    const folder = fakeFolder(['00000.mp4'])
    const output = await new FolderDestination(folder).save('00000.mp4', async () => {})
    expect(output.name).toBe('00000 (2).mp4')
  })

  it('removes the partial file after a failure', async () => {
    const folder = fakeFolder([])
    const save = new FolderDestination(folder).save('a.mp4', async () => {
      throw new Error('broken')
    })
    await expect(save).rejects.toThrow('broken')
    expect([...folder.files]).toEqual([])
  })
})
