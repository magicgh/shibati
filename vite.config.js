import { sessionBundle } from './tools/session-bundle.js'
import { defineConfig } from 'vite'

// Static imports from each district system travel together. Assign shared
// dependencies to the first matching group so later groups only point back
// to earlier ones. Dynamic imports, including the editor, remain on demand.
function streetChunks(){
  const groups=[
    ['residents', ['figure','animals','people','birds','playerImage']],
    ['pantry', ['interiorSupplies','interiorHome','interiorTea','interiorNoodles','hotpotKitchen']],
    ['side-streets', ['lots','facade']],
    ['houci', ['footOfHill']],
    ['market', ['market','activity','remnants']],
    ['district', ['district']],
    ['lighting', ['render/index','render/fallback']]
  ]
  let names
  return (module,{getModuleIds,getModuleInfo})=>{
    if(module.includes('/node_modules/three/'))return 'three'
    if(!names){
      names=new Map()
      const files=Array.from(getModuleIds())
      const mark=(file,chunk)=>{
        if(!file||names.has(file)||!file.includes('/src/')||file.includes('/node_modules/'))return
        names.set(file,chunk)
        for(const target of getModuleInfo(file)?.importedIds??[])mark(target,chunk)
      }
      for(const [chunk,roots] of groups)for(const name of roots)
        mark(files.find(id=>id.endsWith('/src/'+name+'.js')),chunk)
    }
    return names.get(module)
  }
}

export default defineConfig({
  plugins:[sessionBundle()],
  base: './',
  // Discover async compiler and lighting-worker imports before a live edit.
  optimizeDeps:{include:['three-mesh-bvh','esbuild-wasm/esm/browser.js']},
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 850,
    rollupOptions: {
      output: {
        manualChunks:streetChunks(),
      },
    },
  },
})
