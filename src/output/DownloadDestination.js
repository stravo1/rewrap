import { BufferTarget } from 'mediabunny'

// For browsers without a folder picker. Each MP4 stays in memory.
export class DownloadDestination {
  async save(name, write) {
    const target = new BufferTarget()
    await write({ target, fastStart: 'in-memory' })
    const blob = new Blob([target.buffer], { type: 'video/mp4' })
    return { name, blob, url: URL.createObjectURL(blob) }
  }
}
