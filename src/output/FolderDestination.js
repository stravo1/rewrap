import { StreamTarget } from 'mediabunny'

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
    const freeName = await this.getFreeName(name)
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

  // Camcorder names such as 00000.MTS repeat, so never write over a file.
  async getFreeName(name) {
    const [, stem, extension] = name.match(/^(.*)(\.[^.]+)$/)
    let freeName = name
    for (let count = 2; await this.hasFile(freeName); count++) {
      freeName = `${stem} (${count})${extension}`
    }
    return freeName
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
