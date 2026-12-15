import {World} from '../world.js'
import {plumage,claws} from './feathers.js'

// Keep the folded bird and the unfolded wing tips in a single rest buffer,
// with the toes for its first perch at the end. Plain buffers, so the
// finest level can be built by a worker.
export function feathers(id,lod,shape,orientation,look=id){
  const w=new World(272+id),cell=w.cell(0,0)
  w.cell=()=>cell
  const parts=[]
  function part(name,build,hinge=false){
    const start=cell.n
    build(w.root,false)
    const end=cell.n
    let open=null
    if(hinge){
      build(w.root,true)
      if(cell.n-end!==end-start)throw Error('Unmatched wing geometry')
      open=cell.buffer.slice(end,cell.n)
      cell.n=end
    }
    parts.push({start,end,name,open})
  }
  plumage(part,look,lod)
  const offset=cell.n
  part('feet',f=>claws(f,lod,shape,orientation))
  return {rest:cell.buffer.slice(0,cell.n),parts,offset}
}
