import {build} from 'vite'
import {build as bundle} from 'esbuild'
import {mkdir, readFile, writeFile, readdir, copyFile} from 'node:fs/promises'
import {join,extname} from 'node:path'

process.env.VITE_SANKH_SITE='1'
const output='.cache/hosted-client'
await build({build:{outDir:output,emptyOutDir:true}})
const types={
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png',
  '.webmanifest':'application/manifest+json',
}
const assets={}
for(const name of await readdir(output,{recursive:true,withFileTypes:true})){
  if(!name.isFile())continue
  const file=join(name.parentPath,name.name).replaceAll('\\','/')
  const type=types[extname(file)]
  if(!type)throw Error('Unexpected public file type '+file)
  assets[file.slice(output.length)]=[type,(await readFile(file)).toString('base64')]
}
if(!assets['/index.html'])throw Error('Missing index')
const compiled=await bundle({
  stdin:{contents:'import {site} from "./server/site.mjs";export default site('+JSON.stringify(assets)+')',resolveDir:process.cwd()},
  platform:'browser',format:'esm',bundle:true,write:false,minify:true,target:'es2022',
})
await mkdir('dist/server',{recursive:true})
await mkdir('dist/.openai',{recursive:true})
await writeFile('dist/server/index.js',compiled.outputFiles[0].contents)
await copyFile('.openai/hosting.json','dist/.openai/hosting.json')
console.log('Packed',Object.keys(assets).length,'assets into SANKH Worker.')
