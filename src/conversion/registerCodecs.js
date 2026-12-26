import { registerAacEncoder } from '@mediabunny/aac-encoder'
import { registerAc3Decoder } from '@mediabunny/ac3'
import { canEncodeAudio } from 'mediabunny'

export async function registerCodecs() {
  registerAc3Decoder()
  if (!(await canEncodeAudio('aac'))) registerAacEncoder()
}
