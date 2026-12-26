import { BlobReader, BlobWriter, ZipWriter } from '@zip.js/zip.js'
import { getFreeName } from './freeName.js'

// One ZIP, because iPadOS does not reliably start many downloads at once.
export async function zipOutputs(outputs) {
  // MP4 does not compress, so store the files as they are.
  const zip = new ZipWriter(new BlobWriter('application/zip'), { level: 0 })
  const names = new Set()
  for (const output of outputs) {
    const name = await getFreeName(output.name, (each) => names.has(each))
    names.add(name)
    await zip.add(name, new BlobReader(output.blob))
  }
  return zip.close()
}
