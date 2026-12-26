// Interlaced camcorder video can hold each frame as two field packets. The first has no
// duration. Apple decoders need both fields in one MP4 sample, or the picture turns green.
export function joinFieldPairs(source) {
  const add = source.add.bind(source)
  const close = source.close.bind(source)
  let first = null

  source.add = async (packet, meta) => {
    if (first && first.packet.timestamp === packet.timestamp) {
      const frame = first.packet.clone({
        data: joinData(first.packet.data, packet.data),
        duration: packet.duration,
      })
      first = null
      return add(frame, meta)
    }
    if (first) await add(first.packet, first.meta)
    first = packet.duration === 0 ? { packet, meta } : null
    if (!first) await add(packet, meta)
  }
  source.close = () => {
    if (first) add(first.packet, first.meta)
    close()
  }
}

// A sample can hold one access unit delimiter, at its start, so drop the second one.
function joinData(top, bottom) {
  const hasDelimiter = bottom[3] === 1 && (bottom[4] & 0x1f) === 9
  const rest = hasDelimiter ? bottom.subarray(6) : bottom
  const data = new Uint8Array(top.length + rest.length)
  data.set(top)
  data.set(rest, top.length)
  return data
}
