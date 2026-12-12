// Nothing in the editing worker is executed. Compiled factories are evaluated
// only inside the opaque, network-disabled sandbox.
import {initialize,transform} from 'esbuild-wasm/esm/browser.js'
import {factory} from './moduleKit.js'
import {sceneFile} from './scope.js'

let ready
self.onmessage=async({data:{id,files,wasmURL}})=>{
  let path
  try{
    await (ready??=initialize({wasmURL,worker:false}))
    const output={}
    for(path of Object.keys(files)){
      if(!sceneFile(path))throw Error('path')
      output[path]=await factory(path,files[path],transform)
    }
    self.postMessage({id,output})
  }catch(error){
    const where=error.errors?.[0]?.location
    self.postMessage({id,failed:true,path:where?.file??path,line:where?.line??0})
  }
}
