export function histogram(pixels) {
  const bins = new Uint32Array(256)
  for (const value of pixels) bins[value]++
  return bins
}

export function metrics(pixels) {
  const bins = histogram(pixels)
  let mean = 0, second = 0, entropy = 0
  bins.forEach((count, value) => {
    const p = count / pixels.length
    mean += p * value
    second += p * value * value
    if (p) entropy -= p * Math.log2(p)
  })
  return { bins, mean, contrast: Math.sqrt(Math.max(0, second - mean * mean)), entropy }
}

function cumulative(bins) {
  let sum = 0
  return Float64Array.from(bins, n => sum += n)
}

export function matchHistogram(pixels, reference) {
  const source = cumulative(histogram(pixels)), target = cumulative(histogram(reference))
  let j = 0
  const lut = source.map(count => {
    while (j < 255 && target[j] / reference.length < count / pixels.length) j++
    return j
  })
  return pixels.map(v => lut[v])
}

export function clahe(pixels, width, height, grid, limit) {
  const nx = Math.min(grid, width), ny = Math.min(grid, height)
  const tw = Math.ceil(width / nx), th = Math.ceil(height / ny)
  const area = tw * th, cap = Math.max(1, Math.floor(limit * area / 256))
  const maps = []
  for (let ty = 0; ty < ny; ty++) {
    for (let tx = 0; tx < nx; tx++) {
      const bins = new Uint32Array(256)
      for (let dy = 0; dy < th; dy++) {
        const row = Math.min(height - 1, ty * th + dy) * width
        for (let dx = 0; dx < tw; dx++) bins[pixels[row + Math.min(width - 1, tx * tw + dx)]]++
      }
      let extra = 0
      for (let k = 0; k < 256; k++) {
        if (bins[k] > cap) { extra += bins[k] - cap; bins[k] = cap }
      }
      const share = Math.floor(extra / 256), remainder = extra % 256
      for (let k = 0; k < 256; k++) bins[k] += share
      for (let k = 0; k < remainder; k++) bins[Math.floor(k * 256 / remainder)]++
      maps.push(cumulative(bins).map(n => 255 * n / area))
    }
  }
  const clamp = (v, max) => Math.min(max - 1, Math.max(0, v))
  return pixels.map((value, index) => {
    const gx = (index % width + 0.5) / tw - 0.5, gy = (Math.floor(index / width) + 0.5) / th - 0.5
    const x = Math.floor(gx), y = Math.floor(gy), fx = gx - x, fy = gy - y
    const at = (dx, dy) => maps[clamp(y + dy, ny) * nx + clamp(x + dx, nx)][value]
    return Math.round((1 - fy) * ((1 - fx) * at(0, 0) + fx * at(1, 0)) + fy * ((1 - fx) * at(0, 1) + fx * at(1, 1)))
  })
}
