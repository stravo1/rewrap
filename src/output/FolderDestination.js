import { StreamTarget } from 'mediabunny'
import { getFreeName } from './freeName.js'

// Streams each MP4 to disk, so its size does not depend on the memory.
export class FolderDestination {
  static get isSupported() {
    return 'showDirectoryPicker' in globalThis
  }

  static async pick() {
    return new FolderDestination(await showDirectoryPicker({ mode: 'readwrite' }))
  }

  constructor(folder) {
    this.folder = folder
  }

  get label() {
    return this.folder.name
  }

  async save(name, write) {
    const freeName = await getFreeName(name, (each) => this.hasFile(each))
    const file = await this.folder.getFileHandle(freeName, { create: true })
    try {
      const target = new StreamTarget(await file.createWritable(), { chunked: true })
      await write({ target, fastStart: false })
    } catch (error) {
      await this.folder.removeEntry(freeName)
      throw error
    }
    return { name: freeName }
  }

  async hasFile(name) {
    try {
      await this.folder.getFileHandle(name)
      return true
    } catch (error) {
      if (error.name === 'NotFoundError') return false
      throw error
    }
  }
}
