import { useState, useEffect, useRef, useMemo } from 'react'
import { clahe, matchHistogram, metrics } from '../models/enhancement'
import { readImage, paint } from '../models/images'

// A triangular reference distribution spanning levels 0–255 emphasizes midtones.
const referencePreset = {
  name: 'Midtone reference (synthetic)',
  pixels: Uint8Array.from(Array.from({length: 256}, (_, level) =>
    Array(Math.min(level + 1, 256 - level)).fill(level)).flat())
}

export function useLab() {
  const [source, setSource] = useState(null), [reference, setReference] = useState(referencePreset)
  const [method, setMethod] = useState('CLAHE'), [clip, setClip] = useState(2), [grid, setGrid] = useState(8)
  const [error, setError] = useState(''), [sample, setSample] = useState(true)
  const requests = useRef({source:0,reference:0})
  async function load(file, role = 'source') {
    const id = ++requests.current[role]
    const url = file ? URL.createObjectURL(file) : '/sample.jpg'
    try {
      const data = await readImage(url, file?.name || 'Chest PA sample')
      if (id !== requests.current[role]) return
      if (role === 'source') { setSource(data); setSample(!file) } else setReference(data)
      setError('')
    } catch { if (id === requests.current[role]) setError('Could not open the image. Choose a valid PNG or JPEG file.') }
    finally { if (file) URL.revokeObjectURL(url) }
  }
  useEffect(() => { load(null) }, [])
  const output = useMemo(() => {
    if (!source || (method !== 'CLAHE' && !reference)) return null
    const pixels = method === 'CLAHE' ? clahe(source.pixels, source.width, source.height, grid, clip) : matchHistogram(source.pixels, reference.pixels)
    return {...source, pixels}
  }, [source, reference, method, grid, clip])
  const originalStats = useMemo(() => source && metrics(source.pixels), [source])
  const outputStats = useMemo(() => output && metrics(output.pixels), [output])
  function save() {
    if (!output) return
    const c = document.createElement('canvas')
    paint(c, output)
    const a = document.createElement('a')
    a.href = c.toDataURL('image/png')
    a.download = source.name.replace(/\.[^.]+$/, '') + '-' + method.replaceAll(' ', '-') + '.png'
    a.click()
  }
  function saveMeasurements() {
    if (!output) return
    const rows = [
      ['Source', 'Width', 'Height', 'Method', 'Clip limit', 'Tile grid', 'Reference', 'Image', 'Mean intensity', 'RMS contrast', 'Entropy (bits)'],
      ...[['Original', originalStats], ['Enhanced', outputStats]].map(([label, stats]) => [
        source.name, source.width, source.height, method, method === 'CLAHE' ? clip : '',
        method === 'CLAHE' ? grid + 'x' + grid : '', method === 'CLAHE' ? '' : reference.name,
        label, stats.mean, stats.contrast, stats.entropy
      ])
    ]
    const escapeCell = value => {
      const text = String(value).replace(/^[=+@-]/, match => "'" + match)
      return '"' + text.replaceAll('"', '""') + '"'
    }
    const csv = rows.map(row => row.map(escapeCell).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}))
    const link = document.createElement('a')
    link.href = url
    link.download = 'radiograph-measurements.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return {saveMeasurements, source, reference, output, originalStats, outputStats, method, setMethod, clip, setClip, grid, setGrid, error, load, sample, save, resetReference: () => { requests.current.reference++; setReference(referencePreset) }}
}
