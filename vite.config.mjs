import {defineConfig} from 'vite'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'

const files = {'cv.pdf':'application/pdf','cv.png':'image/png','contact.json':'application/json'}
function localProfile(server) {
  server.middlewares.use(async(req,res,next)=>{
    const part = req.url?.split('?')[0] || ''
    if (!part.startsWith('/profile/')) return next()
    const file = part.slice(9)
    if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)
       || !/^((127\.0\.0\.1)|(localhost))(:\d+)?$/.test(req.headers.host || '')
       || req.headers['sec-fetch-site']==='cross-site' || !Object.hasOwn(files,file)){
      res.writeHead(403).end(); return
    }
    try {
      const buf = await readFile(resolve('.qa-private/site',file))
      res.writeHead(200,{'Content-Type':files[file], 'Cache-Control':'private, no-store',
        'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'})
      res.end(buf)
    } catch {res.writeHead(404).end()}
  })
}
export default defineConfig({
  plugins:[{name:'career-loopback', configureServer:localProfile,configurePreviewServer:localProfile}],
  server:{cors:false,fs:{deny:['.qa-private/**','**/.qa-private/**','**/.env*','**/.git/**','**/*.{crt,pem}']}},
  preview:{cors:false},
  build:{chunkSizeWarningLimit:600}
})
