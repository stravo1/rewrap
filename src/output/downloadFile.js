// Button opens `href` in a new tab, so start the download here.
export function downloadFile(url, name) {
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
}
