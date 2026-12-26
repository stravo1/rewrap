import { BlobSource, Conversion, Input, MPEG_TS, Mp4OutputFormat, Output } from 'mediabunny'

// The video is copied as is. The AC-3 audio of a camcorder becomes AAC.
export async function convertToMp4(blob, { target, fastStart }, onProgress) {
  const input = new Input({ source: new BlobSource(blob), formats: [MPEG_TS] })
  try {
    const output = new Output({ format: new Mp4OutputFormat({ fastStart }), target })
    const conversion = await Conversion.init({
      input,
      output,
      audio: { codec: 'aac' },
      showWarnings: false,
    })
    assertAllTracksKept(conversion)
    conversion.onProgress = onProgress
    await conversion.execute()
  } finally {
    input.dispose()
  }
}

export function assertAllTracksKept({ isValid, discardedTracks }) {
  const lost = discardedTracks.map(({ track, reason }) => `${track.type} (${reason})`)
  if (lost.length) throw new Error(`Unsupported: ${lost.join(', ')}`)
  if (!isValid) throw new Error('Nothing to convert.')
}
