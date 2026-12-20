import { createHash } from 'node:crypto'
export default {
  base: './',
  esbuild: {drop: ['debugger'],pure: ['console.log','console.debug','console.warn']},
  plugins: [
    {
      name: 'offline',
      enforce: 'post',
      generateBundle(_, bundle) {
        const files = ['./', ...Object.keys(bundle)]
        // Asset filenames include content hashes. Include the HTML source for entry-only changes.
        const version = createHash('sha256')
          .update(JSON.stringify(files))
          .update(String(bundle['index.html']?.source))
          .digest('hex')
          .slice(0, 12)
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: `
const prefix='shadow-thief:'+self.registration.scope+':'
const id=prefix+'${version}'
self.oninstall=e=>e.waitUntil(caches.open(id).then(cache=>cache.addAll(${JSON.stringify(files)})).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==id).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{
  if(e.request.method==='GET')e.respondWith(caches.open(id).then(cache=>cache.match(e.request,{ignoreVary:true})).then(hit=>hit||fetch(e.request)))
}`,
        })
      },
    },
  ],
}
