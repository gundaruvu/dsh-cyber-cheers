import { readFileSync, writeFileSync } from 'node:fs'
const source=n=>readFileSync(new URL('src/'+n,import.meta.url),'utf8')
const shared=['scenes','camp','engine','ui'].map(n=>source(n+'.js')).join('\n')
const css=source('style.css')
writeFileSync(new URL('client.js',import.meta.url),source('client.js').replace('/* shared */',()=>shared).replace("/* css */''",()=>JSON.stringify(css)))
writeFileSync(new URL('预览.html',import.meta.url),source('preview.html').replace('/* shared */',()=>shared).replace('/* css */',()=>css))
