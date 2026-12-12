// The only inputs to this dedicated worker are the in-memory project and
// the compiler URL. A model can never install packages or run build plugins.
import {build,initialize} from 'esbuild-wasm/esm/browser.js'

const library=new Set(['three','three/webgpu','three/tsl','three-mesh-bvh','polygon-clipping','delaunator'])
function project(files){
  return {
    name:'walk',
    setup(api){
      api.onResolve({filter:/.*/},({path,importer})=>{
        if(library.has(path))return {path,namespace:'deps'}
        if(importer&&!path.startsWith('.'))throw Error('Only local imports are available')
        const root='https://walk.invalid/'
        const resolved=new URL(path,new URL(importer,root))
        if(resolved.origin!=='https://walk.invalid')throw Error('Invalid import')
        const name=resolved.pathname.slice(1)
        if(!Object.hasOwn(files,name))throw Error('Unknown file '+name)
        return {path:name,namespace:resolved.search==='?raw'?'raw':'walk'}
      })
      api.onLoad({filter:/.*/,namespace:'deps'},({path})=>({
        contents:'module.exports=globalThis.__shibatiModules['+JSON.stringify(path)+']',loader:'js'
      }))
      api.onLoad({filter:/.*/,namespace:'raw'},({path})=>({contents:files[path],loader:'text'}))
      api.onLoad({filter:/.*/,namespace:'walk'},({path})=>{
        let contents=files[path]
        const extension=path.slice(path.lastIndexOf('.')+1)
        const loader=({js:'js',css:'css',svg:'dataurl',wgsl:'text'})[extension]
        if(!loader)throw Error('Unrecognised file type')
        if(loader==='js'){
          contents=contents.replace(/new URL\(\s*['"]\.\/(lights|human)\.worker\.js['"]\s*,\s*import\.meta\.url\s*\)/g,
            (_,id)=>'globalThis.__workers.'+id)
          contents=contents.replace(/new Worker\((globalThis\.__workers\.\w+),\s*\{type:['"]module['"]}\)/g,'new Worker($1)')
        }
        return {contents,loader}
      })
    }
  }
}

self.onmessage=async({data:{files,wasmURL}})=>{
  try{
    await initialize({wasmURL,worker:false})
    const result=await build({
      entryPoints:{main:'src/main.js',lights:'src/lights.worker.js',human:'src/human.worker.js',style:'src/style.css'},
      write:false,bundle:true,outdir:'/bundle',platform:'browser',target:'es2022',format:'iife',
      logLevel:'silent',charset:'utf8',metafile:true,legalComments:'none',
      define:{'import.meta.env':JSON.stringify({DEV:false,BASE_URL:'./'}),'import.meta.hot':'undefined',
        'import.meta.env.DEV':'false','import.meta.env.WALK_PREVIEW':'true'},
      plugins:[project(files)]
    })
    const output=Object.fromEntries(result.outputFiles.map(file=>[file.path.split('/').pop(),file.text]))
    const dependencies=Object.keys(result.metafile.inputs).map(name=>name.replace(/^\w+:/,''))
    self.postMessage({output,dependencies})
  }catch(error){
    const where=error.errors?.[0]?.location
    self.postMessage({failed:true,path:where?.file?.replace(/^\w+:/,'')??'',line:where?.line??0})
  }
}
