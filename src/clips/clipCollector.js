import { BlobReader, BlobWriter, ZipReader } from '@zip.js/zip.js'
import { Clip } from './Clip.js'

const isZip = (name) => /\.zip$/i.test(name)

// macOS adds "._" metadata files to archives. They are not video.
const isVideo = (path) => /\.(mts|m2ts)$/i.test(path) && !/(^|\/)\._/.test(path)

export async function collectClips(files) {
  const clips = []
  for (const file of files) {
    if (isZip(file.name)) clips.push(...(await getZipClips(file)))
    else if (isVideo(file.name)) clips.push(getFileClip(file))
  }
  return clips
}

function getFileClip(file) {
  return new Clip({ path: file.name, size: file.size, read: async () => file })
}

// Each entry is unzipped only when its conversion starts, to limit memory use.
async function getZipClips(file) {
  const entries = await new ZipReader(new BlobReader(file)).getEntries()
  return entries
    .filter((entry) => !entry.directory && isVideo(entry.filename))
    .map(
      (entry) =>
        new Clip({
          path: `${file.name}/${entry.filename}`,
          size: entry.uncompressedSize,
          read: () => entry.getData(new BlobWriter()),
        }),
    )
}
