// Camcorder names such as 00000.MTS repeat, so number each name that is taken.
export async function getFreeName(name, isTaken) {
  const [, stem, extension] = name.match(/^(.*)(\.[^.]+)$/)
  let freeName = name
  for (let count = 2; await isTaken(freeName); count++) {
    freeName = `${stem} (${count})${extension}`
  }
  return freeName
}
