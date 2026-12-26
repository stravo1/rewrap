// Converts one clip at a time, because each clip can be some gigabytes.
export class ConversionQueue {
  isRunning = false

  constructor(convert) {
    this.convert = convert
  }

  async run(clips, destination) {
    if (this.isRunning) return
    this.isRunning = true
    try {
      let clip
      const tried = new Set()
      while ((clip = clips.find((each) => each.isPending && !tried.has(each)))) {
        tried.add(clip)
        await this.convertClip(clip, destination)
      }
    } finally {
      this.isRunning = false
    }
  }

  async convertClip(clip, destination) {
    Object.assign(clip, { status: 'converting', progress: 0, error: '' })
    try {
      const blob = await clip.read()
      clip.output = await destination.save(clip.outputName, (sink) =>
        this.convert(blob, sink, (progress) => (clip.progress = progress)),
      )
      clip.status = 'done'
    } catch (error) {
      Object.assign(clip, { status: 'failed', error: error.message })
    }
  }
}
