import { DataUtils } from 'three'
import { stride, min, max, floor, M } from './math.js'

// Keep positions and atlas coordinates at float32 precision. The two
// continuous UV components need sub-texel resolution on a large sign atlas.
// Pigments start as 8-bit colours, normals use signed 16-bit components,
// and irradiance is HDR half-float. A vertex now occupies 44 instead of 64 B.
const {toHalfFloat,fromHalfFloat}=DataUtils
export function packGroups(groups){
  const batches=new Map()
  for(const g of groups){
    const size=g.lod<0?80:g.lod<2?20:10
    const x=(floor(g.x/size)+.5)*size,z=(floor(g.z/size)+.5)*size
    const key=g.lod+','+x+','+z
    let result=batches.get(key)
    if(!result){
      result={x,z,lod:g.lod,radius:size*.708+.43,minY:g.minY,maxY:g.maxY,n:0,parts:[]}
      batches.set(key,result)
    }
    result.n+=g.n
    result.minY=min(g.minY,result.minY)
    result.maxY=max(g.maxY,result.maxY)
    result.parts.push(g)
  }
  return Array.from(batches.values(),({parts,...g})=>{
    const n=g.n/stride
    const xyzuv=new Float32Array(n*6)
    const normals=new Int16Array(n*4)
    const colors=new Uint8Array(n*4)
    const light=new Uint16Array(n*4)
    let m=0,k=0
    for(const {buffer:src,channels} of parts)for(let a=0;a<src.length;a+=stride,m+=6,k+=4){
      xyzuv[m]=src[a];xyzuv[m+1]=src[a+1];xyzuv[m+2]=src[a+2]
      xyzuv[m+3]=src[a+6];xyzuv[m+4]=src[a+7];// Float32 preserves a six-bit switch number exactly in the unused
      // fractional part of the material attribute (max offset < 0.062).
      xyzuv[m+5]=src[a+8]+(channels?.[a/stride]??0)/1024
      normals[k]=Math.round(src[a+3]*32767)
      normals[k+1]=Math.round(src[a+4]*32767)
      normals[k+2]=Math.round(src[a+5]*32767)
      colors[k]=Math.round(src[a+9]*255)
      colors[k+1]=Math.round(src[a+10]*255)
      colors[k+2]=Math.round(src[a+11]*255)
      colors[k+3]=255
      light[k]=toHalfFloat(src[a+12])
      light[k+1]=toHalfFloat(src[a+13])
      light[k+2]=toHalfFloat(src[a+14])
      light[k+3]=toHalfFloat(src[a+15])
    }
    return {...g,packed:{xyzuv,normals,colors,light}}
  })
}

// The last-resort software rasterizer reconstructs visible cells lazily.
export function unpack(g) {
  if(g.buffer)return g.buffer
  const {xyzuv,normals,colors,light}=g.packed
  const result=new Float32Array(g.n)
  for(let i=0,k=0,j=0;i<g.n;i+=stride,k+=4,j+=6){
    for(let a=0;a<3;a++){
      result[i+a]=xyzuv[j+a]
      result[i+3+a]=normals[k+a]/32767
      result[i+6+a]=xyzuv[j+3+a]
      result[i+9+a]=colors[k+a]/255
    }
    for(let a=0;a<4;a++)result[i+12+a]=fromHalfFloat(light[k+a])
  }
  return g.buffer=result
}

// Subsequent solar updates have no use for the other per-vertex fields.
// Retain the cutout UVs of leaves but drop all pigments, normals and lights.
export function shadowGroups(groups){
  const out=[]
  for(const g of groups){
    if(g.lod<0)continue
    const src=g.buffer,b=new Float32Array(6*g.n/stride)
    let k=0
    for(let i=0;i<src.length;i+=stride*4){
      const m=src[i+8]
      if(m===M.light||m===M.sticker||m===M.skyline||(m>=M.wallFlake&&m<=M.wallSkirt))continue
      for(let j=i;j<i+stride*4;j+=stride){
        b[k++]=src[j];b[k++]=src[j+1];b[k++]=src[j+2]
        b[k++]=src[j+6];b[k++]=src[j+7];b[k++]=src[j+8]
      }
    }
    if(k)out.push({x:g.x,z:g.z,lod:g.lod,compact:true,buffer:b.subarray(0,k)})
  }
  return out
}
