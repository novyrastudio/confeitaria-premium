import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const buildDir = resolve('standalone-build')
const htmlPath = resolve(buildDir, 'site-app.html')
const jsPath = resolve(buildDir, 'standalone.js')
const cssPath = resolve(buildDir, 'standalone.css')

let html = readFileSync(htmlPath, 'utf8')
const js = readFileSync(jsPath, 'utf8').replace(/<\/script/gi, '<\\/script')
const css = readFileSync(cssPath, 'utf8').replace(/<\/style/gi, '<\\/style')
const favicon = readFileSync(resolve('public/favicon.svg'), 'utf8')
const faviconData = `data:image/svg+xml,${encodeURIComponent(favicon)}`

let javascriptInlined = false
let stylesheetInlined = false
html = html.replace(/<script\b[^>]*src="[^"]+\.js"[^>]*><\/script>/, () => {
  javascriptInlined = true
  return `<script type="module">${js}</script>`
})
html = html.replace(/<link\b[^>]*href="[^"]+\.css"[^>]*>/, () => {
  stylesheetInlined = true
  return `<style>${css}</style>`
})
html = html.replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="${faviconData}" />`)
html = html.replace(/<link rel="modulepreload"[^>]*>/g, '')

if (!javascriptInlined || !stylesheetInlined) {
  throw new Error('Não foi possível incorporar o JavaScript e o CSS ao index autônomo.')
}

writeFileSync(resolve('index.html'), html)
const deployEntry = resolve('dist/site-app.html')
if (existsSync(deployEntry)) renameSync(deployEntry, resolve('dist/index.html'))
const deployAdminEntry = resolve('dist/admin/admin-app.html')
if (existsSync(deployAdminEntry)) renameSync(deployAdminEntry, resolve('dist/admin/index.html'))
console.log('index.html autônomo atualizado: pode ser aberto por duplo clique.')
