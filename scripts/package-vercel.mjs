// Prepare an isolated Vercel Build Output API v3 deployment. The staging area
// contains only the public build and a bundled, server-only Node handler.
import {build} from 'esbuild'
import {mkdir,readFile,writeFile,readdir,copyFile} from 'node:fs/promises'
import {join,dirname,resolve} from 'node:path'
import {createRequire} from 'node:module'

const root=process.argv.includes('--vercel')?'.':'.cache/vercel-release/sankh'
const output=join(root,'.vercel/output')
const handler=join(output,'functions/api.func')
const config=JSON.parse(await readFile('vercel.json','utf8'))
const json=(path,object)=>writeFile(path,JSON.stringify(object,null,2))
const files=await readdir('dist',{recursive:true,withFileTypes:true})
const names=files.filter(file=>file.isFile()).map(file=>join(file.parentPath,file.name).replaceAll('\\','/').slice(5))
for(const required of ['index.html','manifest.webmanifest','sw.js']){
  if(!names.includes(required))throw Error('Missing production build file '+required)
}
for(const name of names){
  if(!/^(?:index\.html|sw\.js|manifest\.webmanifest|assets\/[\w.-]+\.(?:js|css|woff2)|(?:[\w-]+\/)*[\w-]+\.(?:png|svg|webp))$/.test(name))throw Error('Unexpected asset '+name)
}
await mkdir(handler,{recursive:true})
for(const name of names){
  const target=join(output,'static',name)
  await mkdir(dirname(target),{recursive:true})
  await copyFile(join('dist',name),target)
}
await build({
  entryPoints:['server/vercel.mjs'],bundle:true,platform:'node',target:'node22',
  format:'cjs',outfile:join(handler,'server.cjs'),minify:true,legalComments:'inline',
})
await writeFile(join(handler,'index.cjs'),"module.exports = require('./server.cjs').default\n")
// Fail the build if the deployed entry point cannot load its dependencies.
const app=createRequire(import.meta.url)(resolve(handler,'index.cjs'))
if(typeof app!=='function')throw Error('The packaged API handler failed to load')
await json(join(handler,'.vc-config.json'),{
  runtime:'nodejs24.x',handler:'index.cjs',launcherType:'Nodejs',shouldAddHelpers:false,
})
const routes=config.headers.map(({source,headers})=>({
  src:source==='/(.*)'?'^/.*$':'^'+source.replaceAll('.','\\.')+'$',
  headers:Object.fromEntries(headers.map(({key,value})=>[key,value])),continue:true,
}))
await json(join(output,'config.json'),{
  version:3,
  routes:[...routes,
    {src:'^/api/([a-z-]+)/?$',dest:'/api?endpoint=$1'},
    {handle:'filesystem'},
    {src:'^/(?!api(?:/|$)|assets/)[^.]*$',dest:'/index.html'},
  ],
})
const allowed=new Set(['config.json','functions/api.func/index.cjs','functions/api.func/server.cjs',
  'functions/api.func/.vc-config.json',...names.map(n=>'static/'+n)])
for(const file of await readdir(output,{recursive:true,withFileTypes:true})){
  const name=join(file.parentPath,file.name).replaceAll('\\','/').slice(output.replaceAll('\\','/').length+1)
  if(!file.isDirectory()&&!allowed.has(name))throw Error('Unexpected release file '+name)
}
console.log('Staged',names.length,'public files and one API function in',root)
