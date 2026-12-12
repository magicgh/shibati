import { MeshBVH, SAH } from 'three-mesh-bvh'
import { BufferGeometry, BufferAttribute, Ray, DoubleSide } from 'three'
import { M, stride, max, min, clamp, floor, PI } from './math.js'
import { region, surfaceHeight } from './terrain.js'

// The renderer and the acceleration structure share the same quad diagonal.
// Omit cutout sprites, hairlines, light decals and small fasteners. This stops
// a transparent ivy quad from blacking out the wall behind it.
const skip=new Set([M.sign,M.sticker,M.leaf,M.flower,M.ficus,M.ivy,M.creeper,M.hair,M.grate,M.mesh,
  M.wallFlake,M.wallLeak,M.wallBrick,M.wallLime,M.wallSkirt])
function eachTriangle(groups,fn,compact){
  for(const {buffer:v,lod,channels} of groups){
    if(lod===3||compact&&lod!==0)continue
    for(let i=0;i<v.length;i+=stride*4){
      const m=v[i+8]
      if(skip.has(m))continue
      const small=m===M.stone||m===M.detail
      const minArea=compact?.16:lod<0?.72:lod>0?.016:small?.029:.0052
      for(let j=1;j<3;j++){
        const a=i+stride*j,b=a+stride
        const x=v[a]-v[i],y=v[a+1]-v[i+1],z=v[a+2]-v[i+2]
        const u=v[b]-v[i],w=v[b+1]-v[i+1],t=v[b+2]-v[i+2]
        const d=(y*t-z*w)**2+(z*u-x*t)**2+(x*w-y*u)**2
        if(d<minArea*minArea)continue
        fn(v,i,a,b,channels?.[i/stride]??0)
      }
    }
  }
}
function indexWorld(groups,compact){
  let n=0
  eachTriangle(groups,()=>n++,compact)
  if(!n)return null
  const positions=new Float32Array(n*9),pigment=new Uint32Array(n)
  const pack=x=>clamp(Math.round(x*255),0,255)
  n=0
  eachTriangle(groups,(v,i,a,b,switchId)=>{
    let p=n*9
    for(const k of [i,a,b]){
      positions[p++]=v[k];positions[p++]=v[k+1];positions[p++]=v[k+2]
    }
    const m=v[i+8],shade=clamp(v[i+12],.42,1)
    const flags=m===M.light?192+switchId:m===M.night?128+switchId:m===M.glass?42:0
    pigment[n++]=pack(v[i+9]*shade)|(pack(v[i+10]*shade)<<8)|(pack(v[i+11]*shade)<<16)|(flags<<24)
  },compact)
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(positions,3))
  const bvh=new MeshBVH(geometry,{strategy:SAH,maxLeafSize:6,maxDepth:32,verbose:false})
  return {bvh,positions,pigment,index:geometry.index.array}
}

// Convert through the public traversal API. For any missed box the escape
// index advances to the next sibling (or the end of its ancestor's subtree).
// WGSL can then trace without recursion or a large private stack per thread.
export function traceTree(world){
  const data=indexWorld(world.groups,world.compact)
  if(!data)return null
  const {bvh,positions,index,pigment}=data
  let count=0
  bvh.traverse(()=>{count++})
  const nodes=new Float32Array(count*8)
  const tags=new Uint32Array(nodes.buffer)
  const stack=[]
  let id=0
  const end=depth=>{
    while(stack.length>depth)tags[stack.pop()*8+3]=id
  }
  bvh.traverse((depth,leaf,bounds,offset,num)=>{
    end(depth)
    const k=id*8
    stack.push(id++)
    for(let c=0;c<3;c++){
      nodes[k+c]=bounds[c]-.00013
      nodes[k+c+4]=bounds[c+3]+.00013
    }
    if(leaf)tags[k+7]=(offset<<4)|num
  })
  end(0)
  const tris=new Float32Array(pigment.length*12),colour=new Uint32Array(tris.buffer)
  for(let t=0;t<pigment.length;t++){
    const j=3*t,k=12*t,i=index[j]*3,a=index[j+1]*3,b=index[j+2]*3
    for(let f=0;f<3;f++){
      tris[k+f]=positions[i+f]
      tris[k+4+f]=positions[a+f]-positions[i+f]
      tris[k+8+f]=positions[b+f]-positions[i+f]
    }
    colour[k+3]=pigment[index[j]/3]
  }
  return {bvh,pigment,index,nodes,tris}
}

// Also trace an independent grid of diffuse rays over the pedestrian network.
// These probes feed the compatibility path, and off-screen bounce on WebGPU.
// A dark texel is an occluded probe. Alpha zero means no street in this cell.
export function bounceField(world,tree,rect,width=104,height=368,samples=10){
  const {bvh,index,pigment}=tree
  const ray=new Ray()
  const pixels=new Uint8Array(width*height*4)
  let rays=0,hits=0
  const {x0,z0,w,h}=rect
  for(let row=0;row<height;row++)for(let col=0;col<width;col++){
    const x=x0+(col+.5)*w/width,z=z0+(row+.5)*h/height
    const patch=region(world,x,z)
    if(!patch)continue
    const y=surfaceHeight(patch,x,z,true)+.81
    const k=4*(col+row*width),phase=(k*.48613111%1)*2*PI
    ray.origin.set(x,y,z)
    let blocked=0,r=0,g=0,b=0
    for(let i=0;i<samples;i++){
      const v=(i+.53)/samples
      const a=phase+i*2.39996323,d=Math.sqrt(1-v*v)
      ray.direction.set(Math.cos(a)*d,v,Math.sin(a)*d)
      const hit=bvh.raycastFirst(ray,DoubleSide,.014,11.5)
      rays++
      if(hit){
        hits++
        const col=pigment[index[3*hit.faceIndex]/3]
        const transfer=1/(1+.147*hit.distance)
        const weight=transfer*((col>>>24)>100?3:1)
        blocked+=transfer
        r+=(col&255)*weight
        g+=((col>>8)&255)*weight
        b+=((col>>16)&255)*weight
      }
    }
    pixels[k]=min(255,Math.round(2*r/samples))
    pixels[k+1]=min(255,Math.round(2*g/samples))
    pixels[k+2]=min(255,Math.round(2*b/samples))
    pixels[k+3]=1+Math.round(254*blocked/samples)
  }
  return {pixels,width,height,rays,hits}
}
