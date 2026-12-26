export class Clip {
  status = 'queued'
  progress = 0
  error = ''
  output = null

  constructor({ path, size, read }) {
    this.path = path
    this.size = size
    this.read = read
  }

  // Two cards can hold the same file name, so the size is part of the key.
  get key() {
    return `${this.path}:${this.size}`
  }

  get name() {
    return this.path.split('/').pop()
  }

  get outputName() {
    return this.name.replace(/\.[^.]+$/, '') + '.mp4'
  }

  get isPending() {
    return this.status === 'queued' || this.status === 'failed'
  }
}
