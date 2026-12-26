import { BlobSource, Conversion, Input, MPEG_TS, Mp4OutputFormat, Output } from 'mediabunny'
import { joinFieldPairs } from './joinFieldPairs.js'

// The video is copied as is. The AC-3 audio of a camcorder becomes AAC.
export async function convertToMp4(blob, { target, fastStart }, onProgress) {
  const input = new Input({ source: new BlobSource(blob), formats: [MPEG_TS] })
  try {
    const output = new Output({ format: new Mp4OutputFormat({ fastStart }), target })
    // Conversion copies video packets itself, so join them where it adds its track.
    const addVideoTrack = output.addVideoTrack.bind(output)
    output.addVideoTrack = (source, metadata) => {
      joinFieldPairs(source)
      addVideoTrack(source, metadata)
    }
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
