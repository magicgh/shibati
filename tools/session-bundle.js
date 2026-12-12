import { build } from 'esbuild'
import { readFile, readdir } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'

// Serve just the walk to the optional browser compiler. The credential UI,
// compiler and verification harness always stay outside the editable source.
export function sessionBundle(){
  let root,dev
  let vendor
  async function project(){
    const files={'index.html':await readFile(join(root,'index.html'),'utf8')}
    async function folder(dir){
      for(const item of await readdir(dir,{withFileTypes:true})){
        if(item.name==='session'||item.isSymbolicLink())continue
        const path=join(dir,item.name)
        if(item.isDirectory())await folder(path)
        else if(/\.(?:js|wgsl|css|svg)$/.test(item.name)){
          files[relative(root,path).split(sep).join('/')]=await readFile(path,'utf8')
        }
      }
    }
    await folder(join(root,'src'))
    return JSON.stringify(files)
  }
  async function modules(){
    const contents=`
      import * as webgpu from 'three/webgpu'
      import * as three from 'three'
      import * as tsl from 'three/tsl'
      import * as bvh from 'three-mesh-bvh'
      import Delaunator from 'delaunator'
      import clipping from 'polygon-clipping'
      globalThis.__shibatiModules={'three':three,'three/webgpu':webgpu,'three/tsl':tsl,'three-mesh-bvh':bvh,
        'delaunator':Delaunator,'polygon-clipping':clipping}
    `
    const result=await build({stdin:{contents,resolveDir:root},write:false,bundle:true,
      platform:'browser',format:'iife',target:'es2022',minify:true,legalComments:'eof'})
    return result.outputFiles[0].text
  }
  const assets={'edit/source.json':project,'edit/runtime.js':()=>vendor??=modules()}
  return {
    name:'shibati-browser-project',
    configResolved(config){root=config.root;dev=config.command==='serve'},
    configureServer(server){
      server.middlewares.use(async(req,res,next)=>{
        const path=req.url?.split('?')[0]?.slice(1)
        if(!Object.hasOwn(assets,path))return next()
        try{
          res.setHeader('Content-Type',path.endsWith('.json')?'application/json':'text/javascript')
          res.setHeader('Cache-Control','no-cache')
          res.end(await assets[path]())
        }catch(error){next(error)}
      })
    },
    async buildStart(){
      if(dev)return
      for(const [fileName,load] of Object.entries(assets)){
        this.emitFile({type:'asset',fileName,source:await load()})
      }
    }
  }
}
