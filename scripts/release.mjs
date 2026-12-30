import {build} from 'vite'
import {readFile,copyFile,mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
const target = '.qa-private/career-web'
const files = ['contact.json','cv.pdf','cv.png']
const content = await Promise.all(files.map(f=>readFile('.qa-private/site/'+f)))
if(!content[1].subarray(0,5).equals(Buffer.from('%PDF-')) || !JSON.parse(content[0]).linkedin) throw Error('Invalid local profile')
process.env.VITE_PROFILE_ENABLED='true'
await build({build:{outDir:target,emptyOutDir:false}})
await mkdir(path.join(target,'profile'),{recursive:true})
for (const f of files) await copyFile('.qa-private/site/'+f,path.join(target,'profile',f))
await writeFile(path.join(target,'_headers'),`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; base-uri 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; object-src 'none'
/profile/*
  X-Robots-Tag: noindex, noarchive, nosnippet
  Cache-Control: no-store
`)
