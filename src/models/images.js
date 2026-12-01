export async function readImage(url, name) {
  const image = new Image()
  image.src = url
  await image.decode()
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data
  const pixels = new Uint8Array(canvas.width * canvas.height)
  for (let i = 0; i < pixels.length; i++) pixels[i] = Math.round(.299 * rgba[i*4] + .587 * rgba[i*4+1] + .114 * rgba[i*4+2])
  return { pixels, width: canvas.width, height: canvas.height, name }
}
export function paint(canvas, data) {
  if (!canvas || !data) return
  canvas.width = data.width
  canvas.height = data.height
  const ctx = canvas.getContext('2d'), rgba = ctx.createImageData(data.width, data.height)
  data.pixels.forEach((v, i) => {
    rgba.data.fill(v, i*4, i*4+3)
    rgba.data[i*4+3] = 255
  })
  ctx.putImageData(rgba, 0, 0)
}
