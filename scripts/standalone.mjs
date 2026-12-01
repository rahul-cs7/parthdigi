// Package an offline copy for classroom machines, including the teaching image.
import {readFile, writeFile} from 'node:fs/promises'
import path from 'node:path'
const dist = path.resolve('dist')
let html = await readFile(path.join(dist, 'index.html'), 'utf8')
const sample = await readFile(path.join(dist, 'sample.jpg'))
const credit = await readFile(path.join(dist, 'sample-credit.txt'), 'utf8')
const jsTag = html.match(/<script[^>]+src="([^"]+)"[^>]*><\/script>/)
const cssTag = html.match(/<link[^>]+href="([^"]+\.css)"[^>]*>/)
const script = (await readFile(path.join(dist, jsTag[1]), 'utf8'))
  .replaceAll('"/sample.jpg"', JSON.stringify('data:image/jpeg;base64,' + sample.toString('base64')))
const css = await readFile(path.join(dist, cssTag[1]), 'utf8')
html = html.replace(jsTag[0], () => '<script type="module">' + script.replaceAll('</script', '<\\/script') + '</script>')
html = html.replace(cssTag[0], () => '<style>' + css + '</style>')
const creditHandler = `document.addEventListener('click',e=>{const a=e.target.closest('a');if(a?.getAttribute('href')==='/sample-credit.txt'){e.preventDefault();alert(${JSON.stringify(credit)})}})`
html = html.replace('</body>', () => '<script>' + creditHandler.replaceAll('</script', '<\\/script') + '</script></body>')
await writeFile('Radiograph Lab.html', html)
