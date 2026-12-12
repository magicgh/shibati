// Executed inside the opaque preview origin. Verify the actual app instead
// of accepting a successful build as evidence that the street can be walked.
export async function verify({walker,graphics,state,draw,proof},expect={}){
  const canvas=graphics.canvas
  if(!canvas.isConnected||!canvas.width||!canvas.height||!walker.valid(walker.x,walker.z))throw Error('start')
  const w=state.world
  if(!w.patches?.length||!w.groups?.length||!w.patches.every(p=>[p.x1,p.x2,p.z1,p.z2,p.y].every(Number.isFinite)))throw Error('floor')
  if(expect.additions&&!state.extra){
    const {parts,moving,faces,lights}=proof()
    if(!w.placement?.seen||(!w.added&&!parts))throw Error('position')
    if(expect.animated&&!moving)throw Error('still')
    if(expect.living&&((w.added+faces)<180||moving<3))throw Error('detail')
    if(expect.light&&expect.animated&&!lights)throw Error('lighting')
  }
  const camera={...walker}
  let moved=false
  try{
    for(const [x,z] of [[0,1],[0,-1],[1,0],[-1,0]]){
      Object.assign(walker,camera)
      walker.crowd=null
      walker.update(.065,x,z)
      const eye=walker.pose()
      if(!Object.values(eye).every(Number.isFinite))throw Error('motion')
      if(walker.valid(eye.x,eye.z)&&Math.hypot(eye.x-camera.x,eye.z-camera.z)>.001)moved=true
    }
  }finally{Object.assign(walker,camera)}
  if(!moved)throw Error('motion')
  const probe=document.createElement('canvas')
  probe.width=64;probe.height=36
  const ctx=probe.getContext('2d',{willReadFrequently:true})
  for(let attempt=0;attempt<4;attempt++){
    await new Promise(requestAnimationFrame)
    draw()
    ctx.drawImage(canvas,0,0,probe.width,probe.height)
    const data=ctx.getImageData(0,0,probe.width,probe.height).data
    let lo=765,hi=0
    for(let k=0;k<data.length;k+=4){
      const value=data[k]+data[k+1]+data[k+2]
      lo=Math.min(lo,value)
      hi=Math.max(hi,value)
    }
    if(hi-lo>9)return {backend:graphics.backend,moved:true,faces:w.faces}
  }
  throw Error('frame')
}
