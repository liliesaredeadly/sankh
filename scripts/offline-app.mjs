import {createHash} from 'node:crypto'
import {readFile, writeFile, readdir} from 'node:fs/promises'
import {join} from 'node:path'

// Generate the worker from the final build, including Vite's lazy Live Shloka
// chunk and calendar worker. No visit to the corresponding screen is required.
export function offlineApp(){
  return {
    name:'sankh-offline',
    apply:'build',
    async writeBundle({dir}){
      const files=(await readdir(dir,{recursive:true})).map(file=>file.replaceAll('\\','/'))
        .filter(file=>file==='index.html'||file==='manifest.webmanifest'||
          /^(?:assets\/[^/]+\.(?:js|css|woff2)|(?:[^/]+\/)*[^/]+\.(?:png|svg|webp))$/.test(file))
        .sort()
      if(!files.includes('index.html')||!files.includes('manifest.webmanifest'))throw Error('SANKH app shell is incomplete')
      const worker=await readFile(new URL('./service-worker.js',import.meta.url),'utf8')
      const digest=createHash('sha256').update(worker)
      for(const file of files)digest.update(file).update(await readFile(join(dir,file)))
      const version=digest.digest('hex').slice(0,20)
      const entry=join(dir,'index.html')
      const html=await readFile(entry,'utf8')
      await writeFile(entry,html.replace('</head>',`<meta name="sankh-release" content="${version}">\n  </head>`))
      const paths=files.map(file=>'/'+file)
      await writeFile(join(dir,'sw.js'),`const cacheName="sankh-shell-${version}"\nconst paths=${JSON.stringify(paths)}\n`+worker)
    },
  }
}
