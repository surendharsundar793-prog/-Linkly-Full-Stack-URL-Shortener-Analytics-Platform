// Use the same vector image for the on-screen code and both download formats.
async function toPng(svg) {
  const image = new Image();
  image.src = svg;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  context.drawImage(image, 0, 0);
  const png = canvas.toDataURL('image/png');
  if (!png.startsWith('data:image/png;base64,')) {
    throw new Error('PNG encoding failed');
  }
  return png;
}

export async function downloadQr(element, url, format) {
  const xml = new XMLSerializer().serializeToString(element);
  const svg = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
  const code = new URL(url).pathname.split('/').pop();
  const anchor = document.createElement('a');
  anchor.download = 'linkly-' + code + '.' + format;
  anchor.href = format === 'png' ? await toPng(svg) : svg;
  anchor.click();
}
