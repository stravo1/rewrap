import { BlobWriter, TextReader, ZipWriter } from '@zip.js/zip.js'
import { describe, expect, it } from 'vitest'
import { collectClips } from '../../src/clips/clipCollector.js'

async function zipFile(name, paths) {
  const writer = new ZipWriter(new BlobWriter())
  for (const path of paths) await writer.add(path, new TextReader(path))
  return new File([await writer.close()], name)
}

describe('collectClips', () => {
  it('finds video in loose files and in zip files', async () => {
    const zip = await zipFile('card.zip', [
      'STREAM/00000.MTS',
      'STREAM/._00000.MTS',
      '__MACOSX/STREAM/._00001.m2ts',
      'notes.txt',
    ])
    const clips = await collectClips([zip, new File(['a'], 'a.m2ts'), new File(['b'], 'b.mov')])

    expect(clips.map((clip) => clip.path)).toEqual(['card.zip/STREAM/00000.MTS', 'a.m2ts'])
    expect(clips[0].outputName).toBe('00000.mp4')
    expect(await (await clips[0].read()).text()).toBe('STREAM/00000.MTS')
  })
})
